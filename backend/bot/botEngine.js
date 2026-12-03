const supabase = require('../lib/supabase');
const { getConversationState, clearConversationState, touchConversationActivity, updateConversationState } = require('../services/conversationStateService');

const {
    getBotSettings
} = require('../services/botSettingsService');

const {
    getProductByName,
    getProductCandidates,
    getProductVariants,
    getVariantAttributes,
    findVariantsByAttribute,
    getProductAttributeValues,
    findProductVariant
} = require('../services/productService');

const {
    getServices,
    getServiceByName
} = require('../services/serviceService');

const {
    createOrder,
    addOrderItem,
    updateOrderTotal
} = require('../services/orderService');

const {
    createCustomerRequest
} = require('../services/requestService');

const {
    analyzeMessage
} = require('./intelligence/knowledgeEngine');

const {
    analyzeAmbiguity,
    AMBIGUITY_TYPES
} = require('./intelligence/ambiguityEngine');


/**
 * =========================================================
 * EMPRESA
 * =========================================================
 */

async function getCompany(companyId) {

    if (!companyId) {
        return null;
    }

    const {
        data,
        error
    } = await supabase
        .from('companies')
        .select('*')
        .eq('id', companyId)
        .single();

    if (error) {

        console.error(
            '❌ Erro ao buscar empresa:',
            error
        );

        return null;
    }

    return data;
}


/**
 * =========================================================
 * PRODUTOS
 * =========================================================
 */

async function getProducts(companyId) {

    if (!companyId) {
        return [];
    }

    const {
        data,
        error
    } = await supabase
        .from('products')
        .select('*')
        .eq('company_id', companyId)
        .eq('available', true)
        .order('name');

    if (error) {

        console.error(
            '❌ Erro ao buscar produtos:',
            error
        );

        return [];
    }

    return data || [];
}


/**
 * =========================================================
 * AÇÕES DO MENU PRINCIPAL
 * =========================================================
 */

function getMainMenuActions(
    company,
    settings
) {

    const businessType =
        company.business_type || 'other';

    const actions = [];


    /*
     * =====================================================
     * EMPRESAS DE SERVIÇOS
     * =====================================================
     */

    if (
        businessType === 'services'
    ) {

        if (
            settings.menu_enabled
        ) {

            actions.push({
                intent: 'services',
                label: 'Ver os nossos serviços'
            });
        }


        actions.push({
            intent: 'service_request',
            label: 'Solicitar um serviço / orçamento'
        });

    }


    /*
     * =====================================================
     * EMPRESAS COM PRODUTOS / PEDIDOS
     * =====================================================
     */

    else {

        if (
            settings.menu_enabled
        ) {

            actions.push({
                intent: 'menu',
                label: 'Ver o menu'
            });
        }


        if (
            settings.orders_enabled
        ) {

            actions.push({
                intent: 'order',
                label: 'Fazer um pedido'
            });
        }
    }


    /*
     * =====================================================
     * LOCALIZAÇÃO
     * =====================================================
     */

    actions.push({
        intent: 'location',
        label: 'Ver localização'
    });


    /*
     * =====================================================
     * ATENDIMENTO HUMANO
     * =====================================================
     */

    if (
        settings.human_support_enabled
    ) {

        actions.push({
            intent: 'attendant',
            label: 'Falar com um atendente'
        });
    }


    return actions.map(
        (action, index) => ({
            ...action,
            number: String(index + 1)
        })
    );
}

/**
 * =========================================================
 * MENU PRINCIPAL
 * =========================================================
 */

function getMainMenu(
    company,
    settings
) {

    const welcomeMessage =
        company.welcome_message ||
        `👋 Olá! Bem-vindo à ${company.name}!`;

    const actions =
        getMainMenuActions(
            company,
            settings
        );

    let menu =
        `${welcomeMessage}\n\n` +
        'Como podemos ajudar?\n\n';


    for (
        const action of actions
    ) {

        menu +=
            `${action.number}️⃣ ${action.label}\n`;
    }


    menu +=
        '\nDigite o número da opção desejada.';


    return menu;
}


/**
 * =========================================================
 * MENU DE OPÇÕES
 * =========================================================
 */

function getMenuOptions(
    company,
    settings
) {

    const actions =
        getMainMenuActions(
            company,
            settings
        );

    let menu =
        'O que deseja fazer agora?\n\n';


    for (
        const action of actions
    ) {

        menu +=
            `${action.number}️⃣ ${action.label}\n`;
    }


    return menu;
}


/**
 * =========================================================
 * MENU DE PRODUTOS
 * =========================================================
 */

async function showProductsMenu(
    companyId,
    companyName
) {

    const products =
        await getProducts(
            companyId
        );


    if (
        products.length === 0
    ) {

        return (
            '😕 Neste momento não existem ' +
            'produtos disponíveis.'
        );
    }


    let resposta =
        `🍔 *MENU ${companyName.toUpperCase()}*\n\n`;


    products.forEach(
        (
            product,
            index
        ) => {

            resposta +=
                `${index + 1}. ${product.name} — ${product.price} MT\n`;
        }
    );


    resposta +=
        '\nDigite o número ou nome do produto.';


    return resposta;
}


/**
 * =========================================================
 * MENU DE SERVIÇOS
 * =========================================================
 */

async function showServicesMenu(
    companyId,
    companyName
) {

    const services =
        await getServices(
            companyId
        );


    if (
        services.length === 0
    ) {

        return (
            '😕 Neste momento não existem ' +
            'serviços disponíveis.'
        );
    }


    let resposta =
        `🌿 *SERVIÇOS ${companyName.toUpperCase()}*\n\n`;


    services.forEach(
        (
            service,
            index
        ) => {

            let price =
                'Sob orçamento';


            if (
                service.price_type === 'fixed' &&
                service.price !== null
            ) {

                price =
                    `${service.price} MT`;
            }


            if (
                service.price_type === 'from' &&
                service.price !== null
            ) {

                price =
                    `A partir de ${service.price} MT`;
            }


            resposta +=
                `${index + 1}. ${service.name} — ${price}\n`;


            if (
                service.description
            ) {

                resposta +=
                    `   ${service.description}\n`;
            }
        }
    );


    resposta +=
        '\nDigite o número ou nome do serviço.';


    return resposta;
}


/**
 * =========================================================
 * CARRINHO
 * =========================================================
 */

function calculateCartTotal(
    cart
) {

    if (
        !Array.isArray(cart) ||
        cart.length === 0
    ) {

        return 0;
    }


    return cart.reduce(
        (
            total,
            item
        ) => {

            return (
                total +
                Number(item.unit_price) *
                Number(item.quantity)
            );

        },
        0
    );
}


function formatCart(
    cart
) {

    if (
        !Array.isArray(cart) ||
        cart.length === 0
    ) {

        return '🛒 O seu carrinho está vazio.';
    }


    let resposta =
        '🛒 *Resumo do pedido*\n\n';


    cart.forEach(
        (
            item,
            index
        ) => {

            const subtotal =
                Number(item.unit_price) *
                Number(item.quantity);


            resposta +=
                `${index + 1}. ${item.quantity}x ${item.product_name} — ${subtotal} MT\n`;
        }
    );


    const total =
        calculateCartTotal(
            cart
        );


    resposta +=
        `\n💵 *Total: ${total} MT*`;


    return resposta;
}


function addProductToCart(    cart,    product,    quantity) {    const existingItem =        cart.find(            item =>                item.product_id ===                    product.product_id &&                (item.variant_id || null) ===                    (product.variant_id || null)        );    if (        existingItem    ) {        existingItem.quantity +=            quantity;        existingItem.subtotal =            Number(                existingItem.unit_price            ) *            Number(                existingItem.quantity            );        return cart;    }    cart.push({        product_id:            product.product_id,        product_name:            product.product_name,        variant_id:            product.variant_id || null,        variant_sku:            product.variant_sku || null,        variant_attributes:            Array.isArray(                product.variant_attributes            )                ? product.variant_attributes                : [],        unit_price:            Number(                product.unit_price            ),        quantity,        subtotal:            Number(                product.unit_price            ) *            quantity    });    return cart;}function removeProductFromCart(
    cart,
    index
) {

    if (
        !Array.isArray(cart) ||
        index < 0 ||
        index >= cart.length
    ) {

        return false;
    }


    cart.splice(
        index,
        1
    );


    return true;
}


function updateProductQuantity(
    cart,
    index,
    quantity
) {

    if (
        !Array.isArray(cart) ||
        index < 0 ||
        index >= cart.length
    ) {

        return false;
    }


    if (
        quantity <= 0
    ) {

        return removeProductFromCart(
            cart,
            index
        );
    }


    cart[index].quantity =
        quantity;


    cart[index].subtotal =
        Number(
            cart[index].unit_price
        ) *
        quantity;


    return true;
}


function formatCartForEditing(
    cart
) {

    if (
        !Array.isArray(cart) ||
        cart.length === 0
    ) {

        return (
            '🛒 O carrinho está vazio.\n\n' +
            'Adicione um produto primeiro.'
        );
    }


    let resposta =
        '✏️ *Alterar carrinho*\n\n';


    cart.forEach(
        (
            item,
            index
        ) => {

            resposta +=
                `${index + 1}. ${item.quantity}x ${item.product_name}\n`;
        }
    );


    resposta +=
        '\nDigite o número do produto que deseja alterar.\n' +
        '0️⃣ Voltar';


    return resposta;
}


/**
 * =========================================================
 * HORÁRIOS
 * =========================================================
 */

function formatBusinessHours(
    businessHours
) {

    if (
        !businessHours ||
        typeof businessHours !== 'object'
    ) {

        return (
            '🕒 O horário de funcionamento ' +
            'ainda não foi configurado para esta empresa.'
        );
    }


    const days = [
        {
            key: 'monday',
            name: 'Segunda-feira'
        },
        {
            key: 'tuesday',
            name: 'Terça-feira'
        },
        {
            key: 'wednesday',
            name: 'Quarta-feira'
        },
        {
            key: 'thursday',
            name: 'Quinta-feira'
        },
        {
            key: 'friday',
            name: 'Sexta-feira'
        },
        {
            key: 'saturday',
            name: 'Sábado'
        },
        {
            key: 'sunday',
            name: 'Domingo'
        }
    ];


    let resposta = '';


    days.forEach(day => {

        const schedule =
            businessHours[day.key];


        if (
            !schedule
        ) {

            resposta +=
                `📅 ${day.name}: Não configurado\n`;

            return;
        }


        if (
            schedule.closed
        ) {

            resposta +=
                `🚫 ${day.name}: Fechado\n`;

            return;
        }


        const open =
            schedule.open || '--:--';

        const close =
            schedule.close || '--:--';


        resposta +=
            `📅 ${day.name}: ${open} - ${close}\n`;
    });


    return resposta.trim();
}


function getCurrentBusinessStatus(
    businessHours
) {

    if (
        !businessHours ||
        typeof businessHours !== 'object'
    ) {

        return {
            configured: false,
            isOpen: false
        };
    }


    const dayNames = [
        'sunday',
        'monday',
        'tuesday',
        'wednesday',
        'thursday',
        'friday',
        'saturday'
    ];


    const now =
        new Date();


    const currentDay =
        dayNames[now.getDay()];


    const today =
        businessHours[currentDay];


    if (
        !today
    ) {

        return {
            configured: false,
            isOpen: false
        };
    }


    if (
        today.closed
    ) {

        return {
            configured: true,
            isOpen: false,
            day: currentDay,
            schedule: today
        };
    }


    if (
        !today.open ||
        !today.close
    ) {

        return {
            configured: false,
            isOpen: false,
            day: currentDay,
            schedule: today
        };
    }


    const currentMinutes =
        now.getHours() * 60 +
        now.getMinutes();


    const [openHour, openMinute] =
        today.open
            .split(':')
            .map(Number);


    const [closeHour, closeMinute] =
        today.close
            .split(':')
            .map(Number);


    const openMinutes =
        openHour * 60 +
        openMinute;


    const closeMinutes =
        closeHour * 60 +
        closeMinute;


    return {
        configured: true,

        isOpen:
            currentMinutes >= openMinutes &&
            currentMinutes < closeMinutes,

        day: currentDay,

        schedule: today
    };
}


function getNextOpening(
    businessHours
) {

    if (
        !businessHours ||
        typeof businessHours !== 'object'
    ) {

        return null;
    }


    const dayNames = [
        'sunday',
        'monday',
        'tuesday',
        'wednesday',
        'thursday',
        'friday',
        'saturday'
    ];


    const dayLabels = {
        sunday: 'Domingo',
        monday: 'Segunda-feira',
        tuesday: 'Terça-feira',
        wednesday: 'Quarta-feira',
        thursday: 'Quinta-feira',
        friday: 'Sexta-feira',
        saturday: 'Sábado'
    };


    const now =
        new Date();


    const currentDayIndex =
        now.getDay();


    for (
        let offset = 1;
        offset <= 7;
        offset++
    ) {

        const dayIndex =
            (
                currentDayIndex +
                offset
            ) % 7;


        const day =
            dayNames[dayIndex];


        const schedule =
            businessHours[day];


        if (
            !schedule ||
            schedule.closed ||
            !schedule.open
        ) {

            continue;
        }


        return {
            day: dayLabels[day],
            open: schedule.open,
            close: schedule.close
        };
    }


    return null;
}


/**
 * =========================================================
 * EXPIRAÇÃO
 * =========================================================
 */

const CONVERSATION_TIMEOUT_MINUTES = 60;


function hasConversationExpired(
    updatedAt
) {

    if (!updatedAt) {
        return true;
    }


    const lastActivity =
        new Date(updatedAt);


    const now =
        new Date();


    const differenceMinutes =
        (
            now.getTime() -
            lastActivity.getTime()
        ) /
        (1000 * 60);


    return (
        differenceMinutes >=
        CONVERSATION_TIMEOUT_MINUTES
    );
}


/**
 * =========================================================
 * INTERRUPÇÕES
 * =========================================================
 */

function shouldInterruptConversation(
    intent
) {

    const interruptingIntents = [

        'greeting',
        'cancel',
        'help',
        'goodbye',
        'menu',
        'order',
        'services',
        'service_request',
        'location',
        'hours',
        'price',
        'attendant'
    ];


    return interruptingIntents.includes(
        intent
    );
}


/**
 * =========================================================
 * RESOLUÇÃO INTELIGENTE DE PRODUTO
 * =========================================================
 */

async function resolveProductCandidate(
    companyId,
    productCandidate
) {

    if (
        !companyId ||
        !productCandidate
    ) {

        return null;
    }


    const candidate =
        String(
            productCandidate
        )
            .trim();


    if (!candidate) {
        return null;
    }


    try {

        const product =
            await getProductByName(
                companyId,
                candidate
            );


        return product || null;

    } catch (error) {

        console.error(
            '❌ Erro ao resolver produto:',
            error
        );

        return null;
    }
}


function extractQuantityProductCandidate(text) {

    if (!text) {
        return null;
    }

    let candidate =
        String(text)
            .trim()
            .toLowerCase();

    candidate =
        candidate
            .replace(
                /^(fica|ficar|deixa|deixar|passa|passar|muda|mudar|altera|alterar)\s+/i,
                ''
            );

    candidate =
        candidate
            .replace(
                /^s[o�]\s+/i,
                ''
            );

    candidate =
        candidate
            .replace(
                /^\d+\s+/i,
                ''
            );

    candidate =
        candidate
            .replace(
                /^(para|pra|com)\s+/i,
                ''
            );

    candidate =
        candidate
            .trim();

    return candidate || null;
}



/**
 * =========================================================
 * RESOLUÇÃO INTELIGENTE DE SERVIÇO
 * =========================================================
 *
 * O serviceService é responsável por procurar:
 *
 * 1. nome real do serviço
 * 2. alias da empresa
 *
 * Sempre utilizando companyId.
 * =========================================================
 */

async function resolveServiceCandidate(
    companyId,
    serviceCandidate
) {

    if (
        !companyId ||
        !serviceCandidate
    ) {

        return null;
    }


    const candidate =
        String(
            serviceCandidate
        )
            .trim();


    if (!candidate) {
        return null;
    }


    try {

        const service =
            await getServiceByName(
                companyId,
                candidate
            );


        return service || null;

    } catch (error) {

        console.error(
            '❌ Erro ao resolver serviço:',
            error
        );

        return null;
    }
}


function getIntelligenceQuantity(
    intelligence
) {

    const entityQuantity =
        intelligence?.entities?.quantity;

    const productAttributeQuery =
        intelligence?.entities?.productAttributeQuery;

    /*
     * Um valor num�rico capturado simultaneamente como
     * quantity e como valor de atributo pertence ao
     * atributo, n�o � quantidade do produto.
     *
     * Exemplo:
     *
     * "esse sapato tem tamanho 35?"
     *
     * intelligence.entities:
     *   quantity = 35
     *   productAttributeQuery.value = "35"
     *
     * Nesse caso, 35 n�o pode virar quantidade.
     */
    const quantityBelongsToAttribute =
        productAttributeQuery?.hasValue === true &&
        entityQuantity !== null &&
        entityQuantity !== undefined &&
        String(entityQuantity) ===
            String(productAttributeQuery.value);

    let quantity =
        quantityBelongsToAttribute
            ? null
            : entityQuantity;

    /*
     * Algumas a��es estruturadas, como
     * change_quantity, carregam a quantidade
     * diretamente dentro da pr�pria action.
     *
     * Exemplo:
     *
     * {
     *   type: "change_quantity",
     *   quantity: 1,
     *   target: {
     *      type: "candidate",
     *      value: "chicken"
     *   }
     * }
     *
     * Se entities.quantity n�o existir,
     * usamos a quantidade da a��o estruturada.
     */
    if (
        quantity === null ||
        quantity === undefined
    ) {

        const changeQuantityAction =
            Array.isArray(
                intelligence?.actions
            )
                ? intelligence.actions.find(
                    action =>
                        action?.type ===
                        'change_quantity'
                )
                : null;

        quantity =
            changeQuantityAction?.quantity;
    }


    if (
        quantity === null ||
        quantity === undefined
    ) {

        return null;
    }


    const parsed =
        parseInt(
            quantity,
            10
        );


    if (
        isNaN(parsed) ||
        parsed <= 0
    ) {

        return null;
    }


    return parsed;
}


/**
 * =========================================================
 * MEMÓRIA CONTEXTUAL DE PRODUTO
 * =========================================================
 */

function createProductContext(product, variant = null) {    if (!product) {        return null;    }    const variantId =        variant?.id || null;    const variantAttributes =        Array.isArray(variant?.attributes)            ? variant.attributes            : [];    const unitPrice =        variant            ? Number(                variant.price ??                variant.unit_price ??                product.unit_price ??                product.price ??                0            )            : Number(                product.unit_price ??                product.price ??                0            );    return {        product_id:            product.product_id || product.id,        product_name:            product.product_name || product.name,        variant_id:            variantId,        variant_sku:            variant?.sku || null,        variant_attributes:            variantAttributes,        unit_price:            unitPrice    };}function getLastProduct(context) {

    if (
        context?.lastProduct
    ) {
        return context.lastProduct;
    }

    if (
        context?.currentProduct
    ) {
        return context.currentProduct;
    }

    if (
        context?.product_id &&
        context?.product_name
    ) {
        return {
            product_id:
                context.product_id,

            product_name:
                context.product_name,

            unit_price:
                Number(
                    context.unit_price || 0
                )
        };
    }

    return null;
}


/**
 * =========================================================
 * RESOLUÇÃO DE REFERÊNCIAS CONTEXTUAIS
 * =========================================================
 */

function isContextualProductReference(text) {

    if (!text) {
        return false;
    }

    const value =
        String(text)
            .toLowerCase()
            .trim();

    return (

        // Refer�ncias diretas
        /^(esse|essa|aquele|aquela)$/i.test(value) ||

        // Refer�ncias com produto/item
        /^(esse|essa|aquele|aquela)\s+(produto|item)$/i.test(value) ||

        // Refer�ncias com "mesmo"
        /^(esse|essa|aquele|aquela)\s+(mesmo|mesma)$/i.test(value) ||

        /^(o|a)\s+mesm[oa]$/i.test(value) ||

        // A��es + refer�ncia
        /^(quero|manda|adiciona|adicionar|coloca|pega|vou querer)\s+(esse|essa|aquele|aquela)$/i.test(value) ||

        /^(quero|manda|adiciona|adicionar|coloca|pega|vou querer)\s+(esse|essa|aquele|aquela)\s+(produto|item)$/i.test(value) ||

        // "mais desse", "mais daquele", etc.
        /^(mais|adiciona mais|quero mais|manda mais)\s+(desse|dessa|daquele|daquela)$/i.test(value) ||

        /^(mais|adiciona mais|quero mais|manda mais)\s+(desse|dessa|daquele|daquela)\s+(produto|item)$/i.test(value) ||

        // Refer�ncia ao �ltimo produto
        /^(o|a)?\s*�ltim[oa]$/i.test(value) ||

        /^(o|a)?\s*�ltim[oa]\s+(produto|item)$/i.test(value) ||

        // "aquele de antes", etc.
        /^(esse|essa|aquele|aquela)\s+(de\s+antes|anterior)$/i.test(value) ||

        /^(remove|remover|tira|tirar|retira|retirar|exclui|excluir)\s+(esse|essa|aquele|aquela)$/i.test(value) ||

        /^(remove|remover|tira|tirar|retira|retirar|exclui|excluir)\s+(esse|essa|aquele|aquela)\s+(produto|item)$/i.test(value)

    );
}


function resolveContextualProduct(
    context,
    text
) {

    if (
        !isContextualProductReference(text)
    ) {
        return null;
    }

    const lastProduct =
        getLastProduct(context);

    if (!lastProduct) {
        return null;
    }

    return lastProduct;
}


/**
 * =========================================================
 * DETEC��O DE A��O COMPOSTA NO CARRINHO
 * =========================================================
 */

function isCompositeCartAction(text) {

    if (!text) {
        return false;
    }

    const value =
        String(text)
            .toLowerCase()
            .trim();

    return (
        /^(remove|remover|tira|tirar|retira|retirar|exclui|excluir)\b/i.test(value) &&
        /\b(e|depois)\b/i.test(value)
    );
}


/**
 * =========================================================
 * EXTRAIR A��ES COMPOSTAS DO CARRINHO
 * =========================================================
 */

function parseCompositeCartAction(text) {

    if (!text) {
        return null;
    }

    const value =
        String(text)
            .toLowerCase()
            .trim();

    const match =
        value.match(
            /^(remove|remover|tira|tirar|retira|retirar|exclui|excluir)\s+(.+?)\s+(e|depois)\s+(adiciona|adicionar|coloca|colocar|manda|mandar)\s+(.+)$/i
        );

    if (!match) {
        return null;
    }

    return {
        removeTarget:
            match[2].trim(),

        addTarget:
            match[5].trim()
    };
}


/**
 * =========================================================
 * DETECÇÃO DE CONFIRMAÇÃO
 * =========================================================
 */

function isPositiveConfirmation(text) {

    if (!text) return false;

    return /^(sim|s|yes|pode|podes|quero|quero sim|pode ser|claro|ok|okay|adiciona|adicionar|manda|manda vir)$/i
        .test(String(text).trim());
}


function isNegativeConfirmation(text) {

    if (!text) return false;

    return /^(não|nao|n|no|não quero|nao quero|deixa|deixa estar|cancelar|cancela)$/i
        .test(String(text).trim());
}


/**
 * =========================================================
 * QUANTIDADE + REFERÊNCIA CONTEXTUAL
 * =========================================================
 */

function extractContextualQuantity(text) {

    if (!text) return null;

    const value = String(text)
        .toLowerCase()
        .trim();

    const match = value.match(
        /\b(\d+|um|uma|dois|duas|tres|três|quatro|cinco|seis|sete|oito|nove|dez)\b/
    );

    if (!match) return null;

    const numbers = {
        um: 1,
        uma: 1,
        dois: 2,
        duas: 2,
        tres: 3,
        três: 3,
        quatro: 4,
        cinco: 5,
        seis: 6,
        sete: 7,
        oito: 8,
        nove: 9,
        dez: 10
    };

    const valueFound = match[1];

    return numbers[valueFound] || parseInt(valueFound, 10);
}


function rememberProduct(
    context,
    product
) {

    const productContext =
        createProductContext(product);


    if (!productContext) {
        return context;
    }


    return {
        ...context,

        lastProduct:
            productContext,

        currentProduct:
            productContext
    };
}


function getCartProductIndex(
    cart,
    productId
) {

    if (
        !Array.isArray(cart) ||
        !productId
    ) {
        return -1;
    }


    return cart.findIndex(
        item =>
            String(item.product_id) ===
            String(productId)
    );
}


async function processAddProductActions(
    actions,
    companyId,
    conversationId,
    context
) {
    if (
        !Array.isArray(actions) ||
        actions.length === 0 ||
        !companyId
    ) {
        return null;
    }

    const addActions = actions.filter(
        action =>
            action &&
            action.type === 'add_product' &&
            action.candidate
    );

    if (!addActions.length) {
        return null;
    }

    let cart = Array.isArray(context?.cart)
        ? context.cart
        : [];

    const resolvedProducts = [];

    // Primeiro resolve TODOS os produtos.
    // S� depois altera o carrinho.
    for (const action of addActions) {

    const contextualQuantity =
        extractContextualQuantity(
            action.candidate
        );

    const isContextualAdd =
        /^mais\b/i.test(
            String(action.candidate || '').trim()
        ) &&
        context?.lastProduct?.product_id;

    const product = isContextualAdd
        ? context.lastProduct
        : await resolveProductCandidate(
            companyId,
            action.candidate
        );

    if (!product) {
            console.warn(
                '?? A��o add_product n�o p�de ser resolvida:',
                {
                    companyId,
                    candidate: action.candidate
                }
            );

            return {
                handled: true,
                response: null
            };
        }

        const productContext =
            createProductContext(product);

        if (!productContext?.product_id) {
            console.warn(
                '?? Produto resolvido sem product_id:',
                product
            );

            return {
                handled: true,
                response: null
            };
        }

        const actionQuantity =
    Number(action.quantity);

const quantity =
    contextualQuantity ||
    (
        Number.isFinite(actionQuantity) &&
        actionQuantity > 0
            ? actionQuantity
            : 1
    );

        resolvedProducts.push({
            productContext,
            quantity
        });
    }

    // Agora adiciona todos os produtos ao carrinho.
    for (const item of resolvedProducts) {
        cart = addProductToCart(
            cart,
            item.productContext,
            item.quantity
        );
    }

    const lastAdded =
        resolvedProducts[
            resolvedProducts.length - 1
        ].productContext;

    const newContext =
        rememberProduct(
            {
                ...context,
                cart,
                awaitingConfirmation: false
            },
            lastAdded
        );

    const total = calculateCartTotal(cart);

    await updateConversationState(
        companyId,
        conversationId,
        'cart_menu',
        {
            ...newContext,
            total
        }
    );

    const addedSummary =
        resolvedProducts
            .map(
                item =>
                    `� ${item.quantity}x ${item.productContext.product_name}`
            )
            .join('\n');

    return {
        handled: true,
        response:
            `? Adicionei ao pedido:\n\n` +
            `${addedSummary}\n\n` +
            `${formatCart(cart)}\n\n` +
            `?? *Total: ${total} MT*\n\n` +
            'Deseja adicionar mais alguma coisa ou finalizar o pedido?'
    };
}



/**
 * =========================================================
 * PROCESSAMENTO PRINCIPAL
 * =========================================================
 */

async function processMessage(
    messageText,
    companyId,
    conversationId
) {

    const rawMessage =
        String(messageText || '').trim();


    if (!rawMessage) {
        return null;
    }


    /**
     * =====================================================
     * ESTADO DA CONVERSA
     * =====================================================
     */

    let conversationState =
        await getConversationState(
            companyId,
            conversationId
        );


    let state =
        conversationState?.state ||
        'idle';


    let context =
        conversationState?.context ||
        {};


    /**
     * =====================================================
     * EXPIRAÇÃO
     * =====================================================
     */

    if (
    conversationState &&
    hasConversationExpired(
        conversationState.updated_at
    )
) {

    const cart =
        Array.isArray(context?.cart)
            ? context.cart
            : [];


    const checkoutStartedAt =
        context?.checkoutStartedAt;


    const isActiveCheckout =
        state === 'confirming_order' &&
        cart.length > 0 &&
        checkoutStartedAt;


    let checkoutExpired =
        false;


    if (isActiveCheckout) {

        const checkoutStart =
            new Date(checkoutStartedAt);


        const now =
            new Date();


        const checkoutAgeHours =
            (
                now.getTime() -
                checkoutStart.getTime()
            ) /
            (1000 * 60 * 60);


        checkoutExpired =
            !Number.isFinite(checkoutAgeHours) ||
            checkoutAgeHours >= 6;
    }


    if (
        !isActiveCheckout ||
        checkoutExpired
    ) {

        await clearConversationState(
            companyId,
            conversationId
        );


        conversationState =
            null;


        state =
            'idle';


        context =
            {};
    }
}



    /**
     * Atualiza atividade da conversa.
     */

    if (
        conversationState
    ) {

        await touchConversationActivity(
            companyId,
            conversationId
        );
    }


    /**
     * =====================================================
     * EMPRESA
     * =====================================================
     */

    const company =
        await getCompany(
            companyId
        );


    if (
        !company
    ) {

        console.error(
            '❌ Empresa não encontrada:',
            companyId
        );

        return null;
    }


    /**
     * =====================================================
     * CONFIGURAÇÕES DO BOT
     * =====================================================
     */

    const settings =
        await getBotSettings(
            companyId
        );


    if (
        !settings
    ) {

        console.error(
            '❌ Configurações do bot não encontradas.'
        );

        return null;
    }


    /**
     * =====================================================
     * BOT DESATIVADO
     * =====================================================
     */

    if (
        !settings.bot_enabled ||
        settings.admin_bot_enabled === false
    ) {

        return null;
    }


    const businessType =
        company.business_type || 'other';

    /**
     * =====================================================
     * INFORMA��ES DISPON�VEIS DA EMPRESA
     * =====================================================
     *
     * O Knowledge Engine apenas interpreta a pergunta.
     * A origem dos dados continua no botEngine e sempre
     * isolada pelo companyId do tenant ativo.
     * =====================================================
     */

    const companyInformationResult =
        await supabase
            .from('company_information')
            .select('name, value, available')
            .eq('company_id', companyId)
            .eq('available', true);

    if (
        companyInformationResult.error
    ) {

        console.error(
            '? Erro ao carregar company_information:',
            companyInformationResult.error
        );

        return null;
    }

    const availableCompanyInformation =
        companyInformationResult.data || [];


    /**
     * =====================================================
     * CENTRO DE INTELIGÊNCIA CONVERSACIONAL
     * =====================================================
     */

    const intelligence =
        analyzeMessage({

            message:
                rawMessage,

            state,

            context,

            availableCompanyInformation
        });


    /**
     * =====================================================
     * ENTIDADES EXTRAÍDAS PELO CÉREBRO
     * =====================================================
     */

    const entities =
        intelligence.entities || {};





    let productCandidate =
        entities.productCandidate ||
        null;


  /*
 * Algumas frases naturais de altera��o de quantidade,
 * como "fica s� 1 chicken", podem ser classificadas
 * corretamente como change_quantity, mas o c�rebro
 * n�o preencher entities.productCandidate.
 *
 * Nesse caso, extra�mos o produto da pr�pria mensagem.
 */
if (
    !productCandidate &&
    intelligence.behavior === 'change_quantity'
) {

    const quantityProductMatch =
        rawMessage.match(
            /(?:fica|ficar|deixa|deixar|mantem|mant�m|passa|passar)\s+(?:so|s�)\s*\d+\s+(.+)$/i
        ) ||
        rawMessage.match(
            /(?:fica|ficar|deixa|deixar|mantem|mant�m|passa|passar)\s+\d+\s+(.+)$/i
        ) ||
        rawMessage.match(
            /^(?:so|s�)\s*\d+\s+(.+)$/i
        );

    if (
        quantityProductMatch?.[1]
    ) {

        productCandidate =
            quantityProductMatch[1]
                .trim()
                .replace(/[.!?,]+$/, '')
                .trim();
    }
}

    const serviceCandidate =
        entities.serviceCandidate ||
        null;


    const intelligenceQuantity =
        getIntelligenceQuantity(
            intelligence
        );

    const compositeCartAction =
    parseCompositeCartAction(
        rawMessage
    );    


    const intelligenceActions =
    Array.isArray(intelligence.actions)
        ? intelligence.actions
        : [];

const changeQuantityAction =
    intelligenceActions.find(
        action =>
            action?.type === 'change_quantity'
    );


const hasAddProductActions =
    intelligenceActions.some(
        action =>
            action?.type === 'add_product'
    );


    const hasMixedCartActions =
    intelligenceActions.some(
        action =>
            action?.type === 'remove_product' ||
            action?.type === 'edit_product' ||
            action?.type === 'replace_product'
    );




console.log(
    '?? INTELLIGENCE ACTIONS:',
    JSON.stringify(
        intelligenceActions,
        null,
        2
    )
);


    console.log(
    "DEBUG COMPOSITE CART ACTION:",
    JSON.stringify(compositeCartAction, null, 2)
);


    let texto =
        intelligence.normalizedText;


    let intent =
        String(
            intelligence.intent || 'unknown'
        ).toLowerCase();


    /**
     * =====================================================
     * REFERÊNCIA CONTEXTUAL DE PRODUTO
     * =====================================================
     */

    let contextualProduct =
        resolveContextualProduct(
            context,
            texto
        );


    let resolvedProductCandidate =
    productCandidate;


/*
 * Algumas altera��es de quantidade s�o detectadas
 * corretamente em intelligence.actions, mesmo quando
 * entities.productCandidate permanece vazio.
 *
 * Exemplo:
 * "fica s� 1 chicken"
 *
 * Nesse caso, usamos o produto indicado pela pr�pria
 * a��o change_quantity.
 */
if (
    !resolvedProductCandidate
) {
    const changeQuantityAction =
        intelligenceActions.find(
            action =>
                action?.type === 'change_quantity'
        );

    if (
        changeQuantityAction?.target?.value
    ) {
        resolvedProductCandidate =
            changeQuantityAction.target.value;
    }
}


if (
    !resolvedProductCandidate &&
    contextualProduct
) {

    resolvedProductCandidate =
        contextualProduct.product_name;
}


    /**
     * Compatibilidade com nomes antigos.
     */

    if (
        intent === 'service'
    ) {

        intent = 'services';
    }


    if (
        intent === 'human'
    ) {

        intent = 'attendant';
    }


    /**
     * Log temporário do cérebro.
     */

    console.log(
        '🧠 INTELIGÊNCIA CONVERSACIONAL:',
        {
            message: rawMessage,
            state,
            context,
            intent,
            situation:
                intelligence.situation,
            behavior:
                intelligence.behavior,
            confidence:
                intelligence.confidence,
            entities
        }
    );


    /**
     * =====================================================
     * PROTEGER FLUXOS DESATIVADOS
     * =====================================================
     */

    const menuStates = [
        'viewing_menu',
        'viewing_services',
        'viewing_service'
    ];


    const orderStates = [
        'waiting_product',
        'waiting_quantity',
        'cart_menu',
        'editing_cart',
        'editing_cart_item',
        'confirming_order',
        'service_request'
    ];


    if (
        !settings.menu_enabled &&
        menuStates.includes(state)
    ) {

        await clearConversationState(
            companyId,
            conversationId
        );


        return (
            'ℹ️ O menu e a consulta de produtos ou serviços ' +
            'não estão disponíveis neste momento.'
        );
    }


    if (
        !settings.orders_enabled &&
        orderStates.includes(state)
    ) {

        await clearConversationState(
            companyId,
            conversationId
        );


        return (
            'ℹ️ Os pedidos e solicitações estão ' +
            'temporariamente desativados.\n\n' +
            'Pode continuar a consultar as informações da empresa.'
        );
    }


     /**
 * =====================================================
 * COMPANY INFORMATION
 * =====================================================
 */

const companyInformationQuery =
    entities.companyInformationQuery ||
    null;

if (
    companyInformationQuery &&
    Number(companyInformationQuery.confidence || 0) >= 0.70 &&
    companyInformationQuery.topic
) {

    const companyInformationTopic =
        String(companyInformationQuery.topic)
            .trim()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase();


    const companyInformation =
    (availableCompanyInformation || []).find((info) => {

            const normalizedName =
                String(info?.name || '')
                    .trim()
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .toLowerCase();

            return (
                normalizedName ===
                companyInformationTopic
            );
        });

    if (!companyInformation) {
        return null;
    }

    return companyInformation.value || null;
}

/**
 * =====================================================
 * SAUDAÇÃO
 * =====================================================
 */

if (
    intent === 'greeting'
) {

    await clearConversationState(
        companyId,
        conversationId
    );


    state = 'idle';
    context = {};


    const welcomeMessage =
        company.welcome_message ||
        `?? Ol�! Bem-vindo � ${company.name}!`;


    return (
        `${welcomeMessage}\n\n` +
        'Como posso ajudar?'
    );
}


    /**
     * =====================================================
     * CANCELAMENTO
     * =====================================================
     */

    if (
        intent === 'cancel'
    ) {

        await clearConversationState(
            companyId,
            conversationId
        );


        return (
            '❌ A opera��o atual foi cancelada.\n\n' +
            getMainMenu(
                company,
                settings
            )
        );
    }


    /**
     * =====================================================
     * AJUDA
     * =====================================================
     */

    if (
        intent === 'help'
    ) {

        await clearConversationState(
            companyId,
            conversationId
        );


        return getMainMenu(
            company,
            settings
        );
    }


    /**
     * =====================================================
     * INTERRUPÇÃO DE FLUXO
     * =====================================================
     */

    if (
    state !== 'idle' &&
    intelligence.topicChange === true &&
    shouldInterruptConversation(intent) &&
    !(
        state === 'cart_menu' &&
        compositeCartAction
    )
) {
        console.log(
            `🔄 Interrompendo fluxo "${state}" ` +
            `para tratar "${intent}".`
        );




        state = 'idle';
        context = {};
    }



    /**
 * =====================================================
 * PRODUTO NÃO DETERMINADO
 * =====================================================
 *
 * Exemplo:
 *
 * "quero 2"
 *
 * Existe uma ação add_product, mas nenhum produto
 * foi determinado.
 *
 * A decisão pertence ao ambiguityEngine.
 */

const missingProductAmbiguity =
    analyzeAmbiguity({
        entities: {
            productCandidate:
                resolvedProductCandidate ||
                productCandidate ||
                null,

            productCandidates:
                Array.isArray(
                    entities.productCandidates
                )
                    ? entities.productCandidates
                    : [],

            quantity:
                intelligenceQuantity
        },

        actions:
            intelligenceActions
    });
    


if (
    missingProductAmbiguity &&
    missingProductAmbiguity.type ===
        AMBIGUITY_TYPES.MISSING_PRODUCT_TARGET &&
    intelligence?.intent !== 'finalize_order'
) {

    console.log(
        '⚠️ MISSING_PRODUCT_TARGET:',
        JSON.stringify(
            missingProductAmbiguity,
            null,
            2
        )
    );

    return null;
}
    
    /**
 * =====================================================
 * PROCESSAMENTO DE M�LTIPLAS A��ES DE PRODUTO
 * =====================================================
 *
 * Exemplo:
 *
 * "Quero chicken e batata"
 *
 * intelligence.actions:
 * [
 *   {
 *     type: 'add_product',
 *     candidate: 'chicken',
 *     quantity: null
 *   },
 *   {
 *     type: 'add_product',
 *     candidate: 'batata',
 *     quantity: null
 *   }
 * ]
 *
 * Cada produto � resolvido separadamente usando
 * companyId para preservar o isolamento multiempresa.
 */

if (
    hasAddProductActions &&
    !hasMixedCartActions &&
    businessType !== 'services' &&
    settings.orders_enabled
) {

    const addProductResult =
        await processAddProductActions(
            intelligenceActions,
            companyId,
            conversationId,
            context
        );

    if (
        addProductResult?.handled
    ) {

        /**
         * Se alguma a��o n�o puder ser resolvida,
         * permanecemos em sil�ncio.
         */
        if (
            !addProductResult.response
        ) {
            return null;
        }

        return addProductResult.response;
    }
}


/**
 * =====================================================
 * CONSULTA DE ATRIBUTO DE PRODUTO
 * =====================================================
 *
 * Exemplos:
 *
 * "esse sapato tem tamanho 35?"
 * "tem em preto?"
 * "quais tamanhos tem?"
 * "quais cores tem?"
 *
 * O Knowledge Engine apenas identifica:
 *
 * entities.productAttributeQuery
 *
 * A resolu��o real vem do cat�logo da empresa.
 * Tudo � filtrado por companyId.
 * =====================================================
 */

const productAttributeQuery =
    entities.productAttributeQuery || null;


if (
    productAttributeQuery &&
    productAttributeQuery.confidence >= 0.90
) {

    const attribute =
        productAttributeQuery.attribute;

    const value =
        productAttributeQuery.value;

    const hasValue =
        productAttributeQuery.hasValue === true;


    /**
     * -------------------------------------------------
     * 1. IDENTIFICAR O PRODUTO
     * -------------------------------------------------
     *
     * Primeiro usamos a refer�ncia contextual.
     * Ex:
     *
     * Cliente:
     * "mostra-me o Nike Air"
     *
     * Depois:
     * "tem em preto?"
     *
     * O produto vem de contextualProduct.
     *
     * Se n�o houver contexto, usamos productCandidate.
     * -------------------------------------------------
     */

    let attributeProduct =
        contextualProduct || null;


    if (
        !attributeProduct &&
        productCandidate
    ) {

        attributeProduct =
            await resolveProductCandidate(
                companyId,
                productCandidate
            );
    }


    /**
     * Sem produto identificado,
     * n�o devemos inventar uma resposta.
     *
     * Regra do SaaS:
     * quando n�o h� confian�a suficiente,
     * sil�ncio.
     */
    if (
        !attributeProduct
    ) {
        return null;
    }


    const productId =
        attributeProduct.product_id ||
        attributeProduct.id;


    if (
        !productId
    ) {
        return null;
    }


    /**
     * -------------------------------------------------
     * 2. PERGUNTA COM VALOR
     * -------------------------------------------------
     *
     * Ex:
     *
     * "tem tamanho 35?"
     * "tem em preto?"
     * -------------------------------------------------
     */

    if (
        hasValue &&
        value
    ) {

        const variant =
            await findProductVariant(
                companyId,
                productId,
                {
                    [attribute]:
                        value
                }
            );


        /**
         * Encontrou exatamente a combina��o.
         */
        if (
            variant
        ) {

            const productName =
                attributeProduct.product_name ||
                attributeProduct.name ||
                'este produto';


            return (
                `? Sim, *${productName}* ` +
                `tem ${attribute} *${value}*.`
            );
        }


        /**
         * -------------------------------------------------
         * O produto possui valores configurados para
         * esse atributo?
         * -------------------------------------------------
         *
         * S� podemos responder "n�o" quando realmente
         * existe informa��o desse atributo no cat�logo.
         */

        const availableValues =
            await getProductAttributeValues(
                companyId,
                productId,
                attribute
            );


        if (
            !Array.isArray(availableValues) ||
            availableValues.length === 0
        ) {

            /**
             * O cat�logo n�o possui informa��o suficiente.
             *
             * N�o inventar.
             * N�o dizer "n�o".
             * Sil�ncio.
             */
            return null;
        }


        const productName =
            attributeProduct.product_name ||
            attributeProduct.name ||
            'este produto';


        return (
            `? N�o, *${productName}* ` +
            `n�o tem ${attribute} *${value}*.\n\n` +
            `Dispon�vel: ${availableValues.join(', ')}`
        );
    }


    /**
     * -------------------------------------------------
     * 3. PERGUNTA SEM VALOR
     * -------------------------------------------------
     *
     * Ex:
     *
     * "quais tamanhos tem?"
     * "quais cores tem?"
     * -------------------------------------------------
     */

    const availableValues =
        await getProductAttributeValues(
            companyId,
            productId,
            attribute
        );


    /**
     * Se o cat�logo n�o tiver esse atributo
     * configurado, n�o inventar.
     */
    if (
        !Array.isArray(availableValues) ||
        availableValues.length === 0
    ) {
        return null;
    }


    const productName =
        attributeProduct.product_name ||
        attributeProduct.name ||
        'este produto';


    return (
        `?? *${productName}*\n\n` +
        `Op��es de ${attribute}:\n` +
        availableValues
            .map(value => `� ${value}`)
            .join('\n')
    );
}



    /**
     * =====================================================
     * CONSULTA DE PREÇO DE PRODUTO
     * =====================================================
     */

    if (
        productCandidate &&
        (
            intent === 'price' ||
            /quanto custa|qual o preco|qual o valor|quanto e/i
                .test(texto)
        )
    ) {

        const product =
            await resolveProductCandidate(
                companyId,
                productCandidate
            );


        if (!product) {

            return (
                `🤔 Não encontrei *${productCandidate}* no nosso menu.`
            );

        }


        return (
            `🍔 *${product.name}*\n\n` +
            `💰 Preço: *${product.price} MT*`
        );
    }


    /**
     /**
 * =====================================================
 * CONSULTA DE DISPONIBILIDADE
 * =====================================================
 */

if (
    productCandidate &&
    (
        /^(tem|tens)\s+/i.test(texto) ||
        /voces tem/i.test(texto) ||
        /voce tem/i.test(texto)
    )
) {

        const product =
        await resolveProductCandidate(
            companyId,
            productCandidate
        );


    if (product) {

        return (
            `? Sim, temos *${product.name}*.\n\n` +
            `?? Pre�o: *${product.price} MT*\n\n` +
            'Deseja adicionar ao pedido?'
        );

    }


    const candidates =
        await getProductCandidates(
            companyId,
            productCandidate,
            {
                minScore: 60,
                limit: 5
            }
        );


    if (
        !candidates ||
        candidates.length === 0
    ) {

        return (
            `? N�o temos *${productCandidate}* dispon�vel no menu.`
        );

    }


       const ambiguityResult =
        analyzeAmbiguity({
            entities: {
                productCandidates:
                    candidates
            }
        });


    /**
     * =====================================================
     * PRODUTO CLARAMENTE DETERMINADO
     * =====================================================
     */
    if (
        ambiguityResult &&
        ambiguityResult.type ===
            AMBIGUITY_TYPES.CLEAR &&
        ambiguityResult.candidate?.product
    ) {

        const candidate =
            ambiguityResult.candidate.product;


        return (
            `?? Talvez esteja a procurar *${candidate.name}*.\n\n` +
            `?? Preço: *${candidate.price} MT*\n\n` +
            'É esse produto que deseja?'
        );

    }


    /**
     * =====================================================
     * PRODUTO AMBÍGUO
     * =====================================================
     */
    if (
        ambiguityResult &&
        ambiguityResult.type ===
            AMBIGUITY_TYPES.AMBIGUOUS_PRODUCT
    ) {

        const options =
            ambiguityResult.candidates
                .filter(
                    candidate =>
                        candidate?.product
                )
                .map(
                    (candidate, index) => {

                        const product =
                            candidate.product;

                        return (
                            `${index + 1}️⃣ *${product.name}* — ${product.price} MT`
                        );
                    }
                )
                .join('\n');


        return (
            `❓ Encontrei mais de uma opção para *${productCandidate}*:\n\n` +
            `${options}\n\n` +
            `Qual deseja?`
        );

    }


    /**
     * =====================================================
     * NENHUM CANDIDATO UTILIZÁVEL
     * =====================================================
     */
    return (
        `❓ Não foi possível identificar o produto *${productCandidate}*.`
    );

}

    /**
     * =====================================================
     * RESOLUÇÃO DE PRODUTO POR CONTEXTO
     * =====================================================
     */

    if (
        contextualProduct &&
        !productCandidate &&
        businessType !== 'services' &&
        settings.orders_enabled
    ) {

        const product =
            await resolveProductCandidate(
                companyId,
                contextualProduct.product_name
            );


        if (product) {

            const productContext =
                createProductContext({
                    id:
                        product.id,

                    name:
                        product.name,

                    price:
                        product.price
                });


            if (intelligenceQuantity) {

                const currentCart =
                    Array.isArray(context.cart)
                        ? context.cart
                        : [];


                const cart =
                    addProductToCart(
                        currentCart,
                        productContext,
                        intelligenceQuantity
                    );


                const newContext =
                    rememberProduct(
                        {
                            ...context,
                            cart
                        },
                        productContext
                    );


                const total =
                    calculateCartTotal(
                        cart
                    );


                await updateConversationState(
                    companyId,
                    conversationId,
                    'cart_menu',
                    {
                        ...newContext,
                        total
                    }
                );


                return (
                    `✅ Adicionei *${product.name}* ` +
                    `(${intelligenceQuantity}x) ao seu pedido.\n\n` +
                    `${formatCart(cart)}\n\n` +
                    `💵 Total: *${total} MT*`
                );
            }


            await updateConversationState(
                companyId,
                conversationId,
                'waiting_quantity',
                {
                    ...context,

                    lastProduct:
                        productContext,

                    currentProduct:
                        productContext,

                    cart:
                        Array.isArray(context.cart)
                            ? context.cart
                            : []
                }
            );


            return (
                `🍔 *${product.name}*\n\n` +
                `💰 Preço: *${product.price} MT*\n\n` +
                `Quantas unidades deseja?`
            );
        }
    }


    /**
     * =====================================================
     * CONFIRMAÇÃO CONTEXTUAL
     * =====================================================
     */

    if (
        context.awaitingConfirmation === true &&
        isPositiveConfirmation(texto)
    ) {

        const confirmedProduct =
            getLastProduct(context);


        if (confirmedProduct) {

            const currentCart =
                Array.isArray(context.cart)
                    ? context.cart
                    : [];


            const cart =
                addProductToCart(
                    currentCart,
                    confirmedProduct,
                    1
                );


            const newContext =
                rememberProduct(
                    {
                        ...context,
                        cart,
                        awaitingConfirmation: false
                    },
                    confirmedProduct
                );


            const total =
                calculateCartTotal(
                    cart
                );


            await updateConversationState(
                companyId,
                conversationId,
                'cart_menu',
                {
                    ...newContext,
                    total
                }
            );


            return (
                `✅ Adicionei *${confirmedProduct.product_name}* ao seu pedido.\n\n` +
                `${formatCart(cart)}\n\n` +
                `💵 Total: *${total} MT*\n\n` +
                `Deseja adicionar mais alguma coisa ou finalizar o pedido?`
            );
        }
    }


    /**
     * =====================================================
     * RECUSA DE CONFIRMAÇÃO
     * =====================================================
     */

    if (
        context.awaitingConfirmation === true &&
        isNegativeConfirmation(texto)
    ) {

        await updateConversationState(
            companyId,
            conversationId,
            'viewing_product',
            {
                ...context,
                awaitingConfirmation: false
            }
        );


        return (
            `Tudo bem 👍 Não adicionei esse produto.\n\n` +
            `Posso ajudar com mais alguma coisa?`
        );
    }


    /**
     * =====================================================
     * REFERÊNCIA CONTEXTUAL + QUANTIDADE
     * =====================================================
     */

    const contextualQuantity =
        extractContextualQuantity(
            texto
        );


    if (
        contextualProduct &&
        contextualQuantity &&
        businessType !== 'services' &&
        settings.orders_enabled
    ) {

        const product =
            await resolveProductCandidate(
                companyId,
                contextualProduct.product_name
            );


        if (product) {

            const productContext =
                createProductContext({
                    id:
                        product.id,

                    name:
                        product.name,

                    price:
                        product.price
                });


            const currentCart =
                Array.isArray(context.cart)
                    ? context.cart
                    : [];


            const cart =
                addProductToCart(
                    currentCart,
                    productContext,
                    contextualQuantity
                );


            const newContext =
                rememberProduct(
                    {
                        ...context,
                        cart,
                        awaitingConfirmation: false
                    },
                    productContext
                );


            const total =
                calculateCartTotal(
                    cart
                );


            await updateConversationState(
                companyId,
                conversationId,
                'cart_menu',
                {
                    ...newContext,
                    total
                }
            );


            return (
                `✅ Adicionei *${contextualQuantity}x ${product.name}* ao seu pedido.\n\n` +
                `${formatCart(cart)}\n\n` +
                `💵 Total: *${total} MT*\n\n` +
                `Deseja adicionar mais alguma coisa ou finalizar o pedido?`
            );
        }
    }


    /**
     * =====================================================
     * RESOLUÇÃO INTELIGENTE DE PRODUTO
     * =====================================================
     */

    if (
    productCandidate &&
    !compositeCartAction &&
    intelligence.behavior !== 'remove_product' &&
    intelligence.behavior !== 'change_quantity' &&
    !entities.removeAction &&
    businessType !== 'services' &&
    settings.orders_enabled
) {

        const product =
            await resolveProductCandidate(
                companyId,
                productCandidate
            );


        if (product) {

            const productContext =
                createProductContext({
                    id:
                        product.id,

                    name:
                        product.name,

                    price:
                        product.price
                });


            if (
                intelligenceQuantity
            ) {

                const currentCart =
                    Array.isArray(context.cart)
                        ? context.cart
                        : [];


                const cart =
                    addProductToCart(
                        currentCart,
                        productContext,
                        intelligenceQuantity
                    );


                const newContext =
                    rememberProduct(
                        {
                            ...context,
                            cart
                        },
                        productContext
                    );


                const total =
                    calculateCartTotal(
                        cart
                    );


                await updateConversationState(
                    companyId,
                    conversationId,

                    'cart_menu',

                    {
                        ...newContext,
                        total
                    }
                );


                return (
                    `✅ *${intelligenceQuantity}x ${product.name}* ` +
                    'adicionado ao pedido.\n\n' +

                    `${formatCart(cart)}\n\n` +

                    'O que deseja fazer?\n\n' +

                    '1️⃣ Adicionar outro produto\n' +
                    '2️⃣ Finalizar pedido\n' +
                    '3️⃣ Alterar carrinho\n' +
                    '4️⃣ Cancelar pedido'
                );
            }


            const newContext =
                rememberProduct(
                    {
                        ...context
                    },
                    productContext
                );


            await updateConversationState(
                companyId,
                conversationId,

                'waiting_quantity',

                {
                    ...newContext,

                    cart:
                        Array.isArray(context.cart)
                            ? context.cart
                            : []
                }
            );


            return (
                `🍔 *${product.name}*\n\n` +
                `💰 Preço: ${product.price} MT\n\n` +
                'Quantas unidades deseja?'
            );
        }
    }


    /**
     * =====================================================
     * NÚMERO DO MENU PRINCIPAL
     * =====================================================
     */

    if (
        state === 'idle'
    ) {

        const menuActions =
            getMainMenuActions(
                company,
                settings
            );


        const selectedAction =
            menuActions.find(
                action =>
                    action.number === texto
            );


        if (
            selectedAction
        ) {

            intent =
                selectedAction.intent;
        }
    }


    /**
     * =====================================================
     * SERVIÇOS — LISTA
     * =====================================================
     */

    if (
        state === 'viewing_services'
    ) {

        const services =
            await getServices(
                companyId
            );


        if (
            services.length === 0
        ) {

            return (
                '😕 Neste momento não existem ' +
                'serviços disponíveis.'
            );
        }


        const serviceNumber =
            parseInt(
                texto,
                10
            );


        let service = null;


        /**
         * 1. Seleção por número.
         */

        if (
            !isNaN(serviceNumber) &&
            serviceNumber >= 1 &&
            serviceNumber <= services.length
        ) {

            service =
                services[
                    serviceNumber - 1
                ];
        }


        /**
         * 2. Seleção inteligente:
         *
         * Knowledge Engine
         *       ↓
         * serviceCandidate
         *       ↓
         * resolveServiceCandidate()
         *       ↓
         * serviceService
         *       ↓
         * nome ou alias da empresa
         */

        if (
            !service &&
            serviceCandidate
        ) {

            service =
                await resolveServiceCandidate(
                    companyId,
                    serviceCandidate
                );
        }


        /**
         * 3. Fallback para o texto original.
         *
         * Isto preserva compatibilidade com mensagens
         * simples que o Knowledge Engine não tenha
         * convertido em candidato.
         */

        if (
            !service
        ) {

            service =
                await resolveServiceCandidate(
                    companyId,
                    messageText.trim()
                );
        }


        if (
            service
        ) {

            await updateConversationState(
                companyId,
                conversationId,

                'viewing_service',

                {
                    service_id:
                        service.id,

                    service_name:
                        service.name,

                    description:
                        service.description,

                    price:
                        service.price,

                    price_type:
                        service.price_type
                }
            );


            let price =
                'Sob orçamento';


            if (
                service.price_type === 'fixed' &&
                service.price !== null
            ) {

                price =
                    `${service.price} MT`;
            }


            if (
                service.price_type === 'from' &&
                service.price !== null
            ) {

                price =
                    `A partir de ${service.price} MT`;
            }


            return (
                `🌿 *${service.name}*\n\n` +

                (
                    service.description
                        ? `${service.description}\n\n`
                        : ''
                ) +

                `💰 Preço: ${price}\n\n` +

                'Deseja solicitar este serviço?\n\n' +

                '1️⃣ Sim\n' +
                '2️⃣ Voltar aos serviços'
            );
        }


        return (
            '❌ Não encontrei esse serviço.\n\n' +
            'Digite o número ou nome do serviço.'
        );
    }


    /**
     * =====================================================
     * PREÇO DO SERVIÇO
     * =====================================================
     */

    if (
        state === 'viewing_service' &&
        intent === 'price'
    ) {

        let price =
            'Sob orçamento';


        if (
            context.price_type === 'fixed' &&
            context.price !== null &&
            context.price !== undefined
        ) {

            price =
                `${context.price} MT`;
        }


        if (
            context.price_type === 'from' &&
            context.price !== null &&
            context.price !== undefined
        ) {

            price =
                `A partir de ${context.price} MT`;
        }


        return (
            `💰 *Preço: ${price}*\n\n` +

            `🌿 Serviço: ${context.service_name}\n\n` +

            'Deseja solicitar este serviço?\n\n' +

            '1️⃣ Sim\n' +
            '2️⃣ Voltar aos serviços'
        );
    }


    /**
     * =====================================================
     * SERVIÇO SELECIONADO
     * =====================================================
     */

    if (
        state === 'viewing_service'
    ) {

        if (
            texto === '1' ||
            intent === 'confirm'
        ) {

            await updateConversationState(
                companyId,
                conversationId,

                'service_request',

                {
                    ...context
                }
            );


            return (
                `📋 *Solicitação de ${context.service_name}*\n\n` +

                'Explique brevemente o que precisa.\n\n' +

                'Exemplo:\n' +

                '“Preciso cortar a relva do meu jardim ' +
                'de aproximadamente 200 m².”'
            );
        }


        if (
            texto === '2' ||
            intent === 'deny' ||
            texto === 'voltar'
        ) {

            await updateConversationState(
                companyId,
                conversationId,

                'viewing_services',

                {}
            );


            return await showServicesMenu(
                companyId,
                company.name
            );
        }


        return (
            '🤔 Escolha uma opção:\n\n' +

            '1️⃣ Sim\n' +
            '2️⃣ Voltar aos serviços'
        );
    }


    /**
     * =====================================================
     * SOLICITAÇÃO DE SERVIÇO
     * =====================================================
     */

    if (
        state === 'service_request'
    ) {

        const requestText =
            messageText.trim();


        if (
            !requestText
        ) {

            return (
                'Por favor, explique brevemente ' +
                'o que precisa.'
            );
        }


        const customerId =
            conversationState?.customer_id;


        if (
            !customerId
        ) {

            console.error(
                '❌ Não foi possível identificar o cliente.'
            );


            return (
                '❌ Não foi possível identificar o seu cadastro.\n\n' +
                'Por favor, tente novamente.'
            );
        }


        const serviceId =
            context.service_id || null;


        const request =
            await createCustomerRequest(
                companyId,
                customerId,
                conversationId,
                serviceId,
                requestText
            );


        if (
            !request
        ) {

            console.error(
                '❌ Falha ao registrar solicitação.'
            );


            return (
                '❌ Não foi possível registrar a sua solicitação.\n\n' +
                'Por favor, tente novamente.'
            );
        }


        await clearConversationState(
            companyId,
            conversationId
        );


        const serviceName =
            context.service_name ||
            request.services?.name ||
            'Serviço solicitado';


        return (
            '✅ *Solicitação registrada com sucesso!*\n\n' +

            `🌿 Serviço: ${serviceName}\n` +

            `📋 Pedido: ${requestText}\n\n` +

            `A ${company.name} recebeu a sua solicitação e poderá ` +
            'entrar em contacto consigo para confirmar os detalhes.\n\n' +

            'Obrigado! 🙌'
        );
    }


    /**
     * =====================================================
     * MENU DE PRODUTOS
     * =====================================================
     */

    if (
        state === 'viewing_menu'
    ) {

        const products =
            await getProducts(
                companyId
            );


        if (
            products.length === 0
        ) {

            return (
                '😕 Neste momento não existem ' +
                'produtos disponíveis.'
            );
        }


        const productNumber =
            parseInt(
                texto,
                10
            );


        if (
            !isNaN(productNumber) &&
            productNumber >= 1 &&
            productNumber <= products.length
        ) {

            const product =
                products[
                    productNumber - 1
                ];


            const productContext =
                createProductContext({
                    id:
                        product.id,

                    name:
                        product.name,

                    price:
                        product.price
                });


            await updateConversationState(
                companyId,
                conversationId,

                'viewing_product',

                {
                    ...rememberProduct(
                        context,
                        productContext
                    )
                }
            );


            return (
                `🍔 *${product.name}*\n\n` +

                `💰 Preço: ${product.price} MT\n\n` +

                'Deseja fazer um pedido?\n\n' +

                '1️⃣ Sim, fazer pedido\n' +
                '2️⃣ Voltar ao menu'
            );
        }


        const product =
            await getProductByName(
                companyId,
                messageText.trim()
            );


        if (
            product
        ) {

            const productContext =
                createProductContext({
                    id:
                        product.id,

                    name:
                        product.name,

                    price:
                        product.price
                });


            await updateConversationState(
                companyId,
                conversationId,

                'viewing_product',

                {
                    ...rememberProduct(
                        context,
                        productContext
                    )
                }
            );


            return (
                `🍔 *${product.name}*\n\n` +

                `💰 Preço: ${product.price} MT\n\n` +

                'Deseja fazer um pedido?\n\n' +

                '1️⃣ Sim, fazer pedido\n' +
                '2️⃣ Voltar ao menu'
            );
        }


        return (
            '❌ Não encontrei esse produto.\n\n' +
            'Digite o número do produto ou o nome do produto.'
        );
    }


    /**
     * =====================================================
     * PRODUTO SELECIONADO
     * =====================================================
     */

    if (
        state === 'viewing_product'
    ) {

        if (
            texto === '1' ||
            intent === 'confirm' ||
            texto === 'pedido'
        ) {

            const product =
                context;


            const currentCart =
                context.cart || [];


            await updateConversationState(
                companyId,
                conversationId,

                'waiting_quantity',

                {
                    product_id:
                        product.product_id,

                    product_name:
                        product.product_name,

                    unit_price:
                        product.unit_price,

                    lastProduct:
                        product.lastProduct,

                    currentProduct:
                        product.currentProduct,

                    cart:
                        currentCart
                }
            );


            return (
                `🍔 *${product.product_name}*\n\n` +

                `💰 Preço: ${product.unit_price} MT\n\n` +

                'Quantas unidades deseja?'
            );
        }


        if (
            texto === '2' ||
            intent === 'deny' ||
            texto === 'voltar'
        ) {

            await updateConversationState(
                companyId,
                conversationId,

                'viewing_menu',

                {}
            );


            return await showProductsMenu(
                companyId,
                company.name
            );
        }


        return (
            '🤔 Escolha uma opção:\n\n' +

            '1️⃣ Sim, fazer pedido\n' +
            '2️⃣ Voltar ao menu'
        );
    }


    /**
     * =====================================================
     * ESPERANDO PRODUTO
     * =====================================================
     */

    if (
        state === 'waiting_product'
    ) {

        const productNumber =
            parseInt(
                texto,
                10
            );


        let product = null;


        if (
            !isNaN(productNumber) &&
            productNumber > 0
        ) {

            const products =
                await getProducts(
                    companyId
                );


            if (
                productNumber <=
                products.length
            ) {

                product =
                    products[
                        productNumber - 1
                    ];
            }
        }


        if (
            !product &&
            productCandidate
        ) {

            product =
                await resolveProductCandidate(
                    companyId,
                    productCandidate
                );
        }


        if (
            !product
        ) {

            product =
                await getProductByName(
                    companyId,
                    messageText.trim()
                );
        }


        if (
            !product
        ) {

            return (
                '❌ Não encontrei esse produto.\n\n' +
                'Digite o nome ou número do produto.'
            );
        }


        const currentCart =
            context.cart || [];


        const productContext =
            createProductContext({
                id:
                    product.id,

                name:
                    product.name,

                price:
                    product.price
            });


        await updateConversationState(
            companyId,
            conversationId,

            'waiting_quantity',

            {
                ...rememberProduct(
                    context,
                    productContext
                ),

                cart:
                    currentCart
            }
        );


        return (
            `🍔 *${product.name}*\n\n` +

            `💰 Preço: ${product.price} MT\n\n` +

            'Quantas unidades deseja?'
        );
    }


    /**
     * =====================================================
     * ESPERANDO QUANTIDADE
     * =====================================================
     */

    if (
        state === 'waiting_quantity'
    ) {

        let quantity =
            intelligenceQuantity;


        if (
            !quantity
        ) {

            const parsed =
                parseInt(
                    texto,
                    10
                );


            if (
                !isNaN(parsed) &&
                parsed > 0
            ) {

                quantity =
                    parsed;
            }
        }


        if (
            !quantity ||
            quantity <= 0
        ) {

            return (
                '❌ Não consegui identificar a quantidade.\n\n' +

                'Por favor, diga quantas unidades deseja.\n\n' +

                'Exemplo: *2*, *dois* ou *quero três*.'
            );
        }


        const product =
            context.currentProduct ||
            getLastProduct(context) ||
            context;


        if (
            !product?.product_id
        ) {

            await updateConversationState(
                companyId,
                conversationId,

                'waiting_product',

                {
                    cart:
                        context.cart || []
                }
            );


            return (
                '🤔 Não consegui identificar o produto.\n\n' +
                'Qual produto deseja adicionar?'
            );
        }


        let cart =
            Array.isArray(context.cart)
                ? context.cart
                : [];


        const cartProduct =
            createProductContext(
                product
            );


        cart =
            addProductToCart(
                cart,
                cartProduct,
                quantity
            );


        const newContext =
            rememberProduct(
                {
                    ...context,
                    cart
                },
                cartProduct
            );


        const total =
            calculateCartTotal(
                cart
            );


        await updateConversationState(
            companyId,
            conversationId,

            'cart_menu',

            {
                ...newContext,
                total
            }
        );


        return (
            `✅ *${quantity}x ${cartProduct.product_name}* ` +
            'adicionado ao pedido.\n\n' +

            `${formatCart(cart)}\n\n` +

            'O que deseja fazer?\n\n' +

            '1️⃣ Adicionar outro produto\n' +
            '2️⃣ Finalizar pedido\n' +
            '3️⃣ Alterar carrinho\n' +
            '4️⃣ Cancelar pedido'
        );
    }


    /**
     * =====================================================
     * CARRINHO
     * =====================================================
     */

    console.log(
        '🧪 DEBUG CARRINHO:',
        {
            rawMessage,
            state,
            compositeCartAction,
            cart: context?.cart
        }
    );

    if (
        state === 'cart_menu'
    ) {

        let cart =
            Array.isArray(context.cart)
                ? context.cart
                : [];


        const lastProduct =
            getLastProduct(context);

                /**
         * =================================================
         * A��O COMPOSTA DO CARRINHO
         *
         * Exemplos:
         * "remove o segundo e adiciona Chicken Burger"
         * "tira o �ltimo e coloca Double Cheese"
         * "remove esse e adiciona aquele produto"
         * =================================================
         */

        if (
            compositeCartAction
        ) {

            console.log(
    "DEBUG COMPOSITE CART - ENTROU NO FLUXO COMPOSTO"
);

            if (
                !cart.length
            ) {

                return (
                    '?? O carrinho est� vazio.\n\n' +
                    'Adicione um produto primeiro.'
                );
            }


            const removeTarget =
                compositeCartAction.removeTarget;

            const addTarget =
                compositeCartAction.addTarget;


            let removeIndex = -1;


            /**
             * -------------------------------------------------
             * 1. RESOLVER O PRODUTO A REMOVER
             * -------------------------------------------------
             */

            const removePositionMatch =
                String(removeTarget)
                    .toLowerCase()
                    .trim()
                    .match(
                        /^(?:o\s+|a\s+)?(primeiro|segundo|terceiro|quarto|quinto|sexto|s�timo|setimo|oitavo|nono|d�cimo|decimo|�ltimo|ultimo)$/i
                    );


            if (
                removePositionMatch
            ) {

                const position =
                    removePositionMatch[1]
                        .toLowerCase()
                        .trim();


                const positions = {
                    primeiro: 1,
                    segundo: 2,
                    terceiro: 3,
                    quarto: 4,
                    quinto: 5,
                    sexto: 6,
                    's�timo': 7,
                    setimo: 7,
                    oitavo: 8,
                    nono: 9,
                    'd�cimo': 10,
                    decimo: 10
                };


                if (
                    position === '�ltimo' ||
                    position === 'ultimo'
                ) {

                    removeIndex =
                        cart.length - 1;

                } else {

                    const positionNumber =
                        positions[position];

                    if (
                        positionNumber
                    ) {

                        removeIndex =
                            positionNumber - 1;
                    }
                }
            }


            /**
             * -------------------------------------------------
             * 2. REFER�NCIA CONTEXTUAL
             *
             * "esse"
             * "essa"
             * "aquele"
             * "aquele produto"
             * -------------------------------------------------
             */

            if (
                removeIndex < 0
            ) {

                const removeContextualProduct =
                    resolveContextualProduct(
                        context,
                        removeTarget
                    );


                if (
                    removeContextualProduct
                ) {

                    removeIndex =
                        getCartProductIndex(
                            cart,
                            removeContextualProduct.product_id
                        );
                }
            }


            /**
             * -------------------------------------------------
             * 3. TENTAR LOCALIZAR PELO NOME / ALIAS
             * -------------------------------------------------
             */

            if (
                removeIndex < 0
            ) {

                const removeProduct =
                    await resolveProductCandidate(
                        companyId,
                        removeTarget
                    );


                if (
                    removeProduct
                ) {

                    removeIndex =
                        getCartProductIndex(
                            cart,
                            removeProduct.id
                        );
                }
            }


            /**
             * -------------------------------------------------
             * 4. VALIDAR PRODUTO A REMOVER
             * -------------------------------------------------
             */

            if (
                removeIndex < 0 ||
                removeIndex >= cart.length
            ) {

                return (
                    `? N�o encontrei *${removeTarget}* ` +
                    'no seu carrinho.\n\n' +
                    `${formatCart(cart)}`
                );
            }


            const removedProduct =
                cart[removeIndex];


            /**
             * -------------------------------------------------
             * 5. RESOLVER PRODUTO A ADICIONAR
             * -------------------------------------------------
             */

            let addProduct =
                await resolveProductCandidate(
                    companyId,
                    addTarget
                );


            /**
             * Se "adiciona esse/aquele produto"
             * estiver usando refer�ncia contextual,
             * tentamos resolver pelo contexto.
             */

            if (
                !addProduct
            ) {

                const addContextualProduct =
                    resolveContextualProduct(
                        context,
                        addTarget
                    );


                if (
                    addContextualProduct
                ) {

                    addProduct =
                        await resolveProductCandidate(
                            companyId,
                            addContextualProduct.product_name
                        );
                }
            }


            /**
             * -------------------------------------------------
             * 6. VALIDAR PRODUTO A ADICIONAR
             *
             * Ainda n�o alteramos o carrinho.
             * Assim evitamos uma opera��o parcial.
             * -------------------------------------------------
             */

            if (
                !addProduct
            ) {

                return (
                    `? N�o encontrei o produto ` +
                    `*${addTarget}*` +
                    ' para adicionar.\n\n' +
                    `${formatCart(cart)}`
                );
            }


            /**
             * -------------------------------------------------
             * 7. REMOVER PRIMEIRO PRODUTO
             * -------------------------------------------------
             */

            const updatedCart =
                cart.filter(
                    (_, index) =>
                        index !== removeIndex
                );


            /**
             * -------------------------------------------------
             * 8. ADICIONAR NOVO PRODUTO
             *
             * Se o cliente informou quantidade,
             * usamos essa quantidade.
             *
             * Caso contr�rio:
             * 1 unidade.
             * -------------------------------------------------
             */

            const addProductContext =
                createProductContext(
                    addProduct
                );


            const addQuantity =
                intelligenceQuantity &&
                Number(intelligenceQuantity) > 0
                    ? Number(intelligenceQuantity)
                    : 1;


            console.log(
    "DEBUG COMPOSITE CART - updatedCart:",
    JSON.stringify(updatedCart, null, 2)
);

console.log(
    "DEBUG COMPOSITE CART - addProductContext:",
    JSON.stringify(addProductContext, null, 2)
);

console.log(
    "DEBUG COMPOSITE CART - addQuantity:",
    addQuantity
);        


            const finalCart =
                addProductToCart(
                    updatedCart,
                    addProductContext,
                    addQuantity
                );

                console.log(
    "DEBUG COMPOSITE CART - finalCart:",
    JSON.stringify(finalCart, null, 2)
);

            /**
             * -------------------------------------------------
             * 9. RECALCULAR TOTAL
             * -------------------------------------------------
             */

            const total =
                calculateCartTotal(
                    finalCart
                );


            /**
             * -------------------------------------------------
             * 10. ATUALIZAR CONTEXTO
             * -------------------------------------------------
             */

            const newContext =
                rememberProduct(
                    {
                        ...context,

                        cart:
                            finalCart,

                        awaitingConfirmation:
                            false,

                        editingCartIndex:
                            null,

                        editingCartProduct:
                            null,

                        editingCartMode:
                            null
                    },
                    addProductContext
                );


            /**
             * -------------------------------------------------
             * 11. SALVAR ESTADO
             *
             * companyId permanece obrigat�rio.
             * -------------------------------------------------
             */

            await updateConversationState(
                companyId,
                conversationId,
                'cart_menu',
                {
                    ...newContext,

                    total
                }
            );


            /**
             * -------------------------------------------------
             * 12. RESPOSTA
             * -------------------------------------------------
             */

            return (
                `? *${removedProduct.product_name}* ` +
                'foi removido e ' +
                `*${addQuantity}x ${addProduct.name}* ` +
                'foi adicionado ao pedido.\n\n' +

                `${formatCart(finalCart)}\n\n` +

                `?? Total: *${total} MT*\n\n` +

                'Deseja adicionar mais alguma coisa ou finalizar o pedido?'
            );
        }    


        /**
 * =================================================
 * ADICIONAR MAIS DE UM PRODUTO POR POSI��O
 * =================================================
 */

if (
    intelligenceQuantity &&
    entities.addAction &&
    (
        entities.productPosition !== null &&
        entities.productPosition !== undefined
    )
) {

    let itemIndex = -1;

    if (
        entities.productPosition === 'last'
    ) {

        itemIndex =
            cart.length - 1;

    } else {

        itemIndex =
            Number(
                entities.productPosition
            ) - 1;
    }

    if (
        itemIndex >= 0 &&
        itemIndex < cart.length
    ) {

        const selectedItem =
            cart[itemIndex];

        const product =
            await resolveProductCandidate(
                companyId,
                selectedItem.product_name
            );

        if (
            product
        ) {

            const productContext =
                createProductContext(
                    product
                );

            const updatedCart =
                addProductToCart(
                    cart,
                    productContext,
                    intelligenceQuantity
                );

            const newContext =
                rememberProduct(
                    {
                        ...context,
                        cart: updatedCart
                    },
                    productContext
                );

            const total =
                calculateCartTotal(
                    updatedCart
                );

            await updateConversationState(
                companyId,
                conversationId,
                'cart_menu',
                {
                    ...newContext,
                    total
                }
            );

            return (
                `? Adicionei mais *${intelligenceQuantity}x ${product.name}*.\\n\\n` +
                `${formatCart(updatedCart)}\\n\\n` +
                `?? Total: *${total} MT*\\n\\n` +
                'Deseja adicionar mais alguma coisa ou finalizar o pedido?'
            );
        }
    }
}




        /**
         * =================================================
         * ADICIONAR MAIS DO ÚLTIMO PRODUTO
         * =================================================
         */

        if (
            lastProduct &&
            intelligenceQuantity &&
            (
                entities.addAction ||
                /mais|adiciona|adicionar|quero|manda/i.test(
                    texto
                )
            )
        ) {

            const quantity =
                intelligenceQuantity;


            const updatedCart =
                addProductToCart(
                    cart,
                    lastProduct,
                    quantity
                );


            const newContext =
                rememberProduct(
                    {
                        ...context,
                        cart: updatedCart
                    },
                    lastProduct
                );


            const total =
                calculateCartTotal(
                    updatedCart
                );


            await updateConversationState(
                companyId,
                conversationId,

                'cart_menu',

                {
                    ...newContext,
                    total
                }
            );


            return (
                `✅ Adicionei mais *${quantity}x ${lastProduct.product_name}*.\n\n` +

                `${formatCart(updatedCart)}\n\n` +

                'O que deseja fazer?\n\n' +

                '1️⃣ Adicionar outro produto\n' +
                '2️⃣ Finalizar pedido\n' +
                '3️⃣ Alterar carrinho\n' +
                '4️⃣ Cancelar pedido'
            );
        }


        /**
         * =================================================
         * "O MESMO"
         * =================================================
         */

        if (
            lastProduct &&
            /^(o mesmo|a mesma|igual|esse mesmo|essa mesma)$/i.test(
                texto
            )
        ) {

            await updateConversationState(
                companyId,
                conversationId,

                'waiting_quantity',

                {
                    ...rememberProduct(
                        context,
                        lastProduct
                    ),

                    cart
                }
            );


            return (
                `🍔 *${lastProduct.product_name}*\n\n` +

                'Quantas unidades deseja adicionar?'
            );
        }


        /**
         * =================================================
         * "MAIS UM"
         * =================================================
         */

        if (
            lastProduct &&
            intelligenceQuantity === 1 &&
            /mais|adiciona|adicionar|quero|manda/i.test(texto)
        ) {

            const updatedCart =
                addProductToCart(
                    cart,
                    lastProduct,
                    1
                );


            const newContext =
                rememberProduct(
                    {
                        ...context,
                        cart: updatedCart
                    },
                    lastProduct
                );


            const total =
                calculateCartTotal(
                    updatedCart
                );


            await updateConversationState(
                companyId,
                conversationId,

                'cart_menu',

                {
                    ...newContext,
                    total
                }
            );


            return (
                `✅ Adicionei mais *1x ${lastProduct.product_name}*.\n\n` +

                `${formatCart(updatedCart)}\n\n` +

                'O que deseja fazer?\n\n' +

                '1️⃣ Adicionar outro produto\n' +
                '2️⃣ Finalizar pedido\n' +
                '3️⃣ Alterar carrinho\n' +
                '4️⃣ Cancelar pedido'
            );
        }

        const changeQuantityAction =
    intelligenceActions.find(
        action =>
            action?.type === 'change_quantity'
    );

const hasChangeQuantityAction =
    Boolean(changeQuantityAction);



        /**
         * =================================================
         * TOTAL DO CARRINHO
         * =================================================
         */

        if (
            /quanto|total|deu|pagar|valor/i.test(texto) &&
            !productCandidate &&
            !hasChangeQuantityAction
        ) {

            const total =
                calculateCartTotal(
                    cart
                );


            return (
                `${formatCart(cart)}\n\n` +

                `💵 O total atual é *${total} MT*.\n\n` +

                'Deseja adicionar mais alguma coisa ou finalizar o pedido?'
            );
        }


        /**
         * =================================================
         * REMOVER PRODUTO
         * =================================================
         */

        if (
            state !== 'editing_cart' &&
            state !== 'editing_cart_item' &&
            (entities.removeAction || intelligence.behavior === 'remove_product') &&
            (
                productCandidate ||
                entities.productPosition ||
                entities.reference
            )
        ) {
            let itemIndex = -1;
            let resolvedProduct = null;


            if (
                entities.productPosition
            ) {

                itemIndex =
                    Number(
                        entities.productPosition
                    ) - 1;
            }


            if (
    itemIndex < 0 &&
    productCandidate
) {

    resolvedProduct =
        await resolveProductCandidate(
            companyId,
            productCandidate
        );


    if (resolvedProduct) {

        itemIndex =
            getCartProductIndex(
                cart,
                resolvedProduct.id
            );
    }
}


            if (
                itemIndex < 0 &&
                entities.reference === 'last'
            ) {

                itemIndex =
                    cart.length - 1;
            }


            if (
    itemIndex < 0 &&
    resolvedProduct
) {

    return (
        `?? *${resolvedProduct.name}* n�o est� no seu pedido.\n\n`
        
    );
}



            if (
                itemIndex >= 0 &&
                itemIndex < cart.length
            ) {

                const removed =
                    cart[itemIndex];


                cart =
                    cart.filter(
                        (_, index) =>
                            index !== itemIndex
                    );


                const total =
                    calculateCartTotal(
                        cart
                    );


                await updateConversationState(
                    companyId,
                    conversationId,
                    'cart_menu',
                    {
                        ...context,

                        cart,

                        total,

                        lastProduct:
                            null,

                        currentProduct:
                            null
                    }
                );


                if (
                    !cart.length
                ) {

                    return (
                        `🗑️ *${removed.product_name}* ` +
                        'foi removido do pedido.\n\n' +
                        'O carrinho está vazio.\n\n' +
                        'Deseja adicionar algum produto?'
                    );
                }


                return (
                    `🗑️ *${removed.product_name}* ` +
                    'foi removido do pedido.\n\n' +
                    `${formatCart(cart)}\n\n` +
                    `💵 Total: *${total} MT*\n\n` +
                    'O que deseja fazer?\n\n' +
                    '1️⃣ Adicionar outro produto\n' +
                    '2️⃣ Finalizar pedido\n' +
                    '3️⃣ Alterar carrinho\n' +
                    '4️⃣ Cancelar pedido'
                );
            }


            return (
                '🤔 N�o consegui identificar qual produto deseja remover.\n\n' +
                `${formatCart(cart)}`
            );
        }


        


       /**
 * =================================================
 * ALTERAR QUANTIDADE
 * =================================================
 */


/*
 * ALTERAR QUANTIDADE POR POSI��O
 *
 * Exemplo:
 * "quero o segundo com 3"
 *
 * Usa diretamente a posi��o existente no carrinho.
 * N�o depende de resolvedProductCandidate.
 */



const quantityProductCandidate =
    extractQuantityProductCandidate(
        typeof segment === 'string'
            ? segment
            : rawMessage
    ) ||
    changeQuantityAction?.target?.value ||
    productCandidate ||
    null;


      console.log('\n?? DEBUG CHANGE QUANTITY');
console.log({
    state,
    cart,
    cartLength: Array.isArray(cart) ? cart.length : 'INVALID',
    behavior: intelligence?.behavior,
    hasChangeQuantityAction,
    changeQuantityAction,
    intelligenceQuantity,
    quantityProductCandidate,
    contextualProduct,
    productCandidate,
    productPosition: entities?.productPosition,
    reference: entities?.reference
});

if (
    (
        intelligence.behavior === 'change_quantity' ||
        hasChangeQuantityAction
    ) &&
    intelligenceQuantity &&
    (
        (
            entities.productPosition !== null &&
            entities.productPosition !== undefined
        ) ||
        contextualProduct ||
        quantityProductCandidate ||
        changeQuantityAction?.target?.type === 'current'
    )
) {
            let itemIndex = -1;


/*
 * POSI��O NO CARRINHO
 */
if (
    entities.productPosition !== null &&
    entities.productPosition !== undefined
) {

    if (
        entities.productPosition === 'last'
    ) {

        itemIndex =
            cart.length - 1;

    } else {

        itemIndex =
            Number(
                entities.productPosition
            ) - 1;
    }
}


/*
 * REFER�NCIA CONTEXTUAL
 */
if (
    itemIndex < 0 &&
    contextualProduct
) {

    itemIndex =
        getCartProductIndex(
            cart,
            contextualProduct.product_id
        );
}


/*
 * PRODUTO IDENTIFICADO NA PR�PRIA MENSAGEM
 */
if (
    itemIndex < 0 &&
    quantityProductCandidate
) {

    const product =
        await resolveProductCandidate(
            companyId,
            quantityProductCandidate
        );

    if (product) {

        itemIndex =
            getCartProductIndex(
                cart,
                product.id
            );
    }
}


/*
 * �LTIMO PRODUTO
 */
if (
    itemIndex < 0 &&
    entities.reference === 'last'
) {

    itemIndex =
        cart.length - 1;
}

            if (
                itemIndex >= 0 &&
                itemIndex < cart.length
            ) {
                const selectedProduct =
                    cart[itemIndex]

                updateProductQuantity(
                    cart,
                    itemIndex,
                    intelligenceQuantity
                )

                const total =
                    calculateCartTotal(
                        cart
                    )

                await updateConversationState(
                    companyId,
                    conversationId,
                    'cart_menu',
                    {
                        ...context,
                        cart,
                        total
                    }
                )

                return (
                    `Atualizei *${selectedProduct.product_name}* ` +
                    `para *${intelligenceQuantity} unidades*.\n\n` +
                    `${formatCart(cart)}\n\n` +
                    `Total: *${total} MT*\n\n` +
                    'Deseja adicionar mais alguma coisa ou finalizar o pedido?'
                )
            }
        }


        if (
            (
                entities.editAction ||
                intelligence.behavior === 'change_quantity'
            ) &&
            resolvedProductCandidate &&
            intelligenceQuantity
        ) {

            const product =
                await resolveProductCandidate(
                    companyId,
                    resolvedProductCandidate
                );


            if (product) {

                const index =
                    getCartProductIndex(
                        cart,
                        product.id
                    );


                if (
                    index >= 0
                ) {

                    cart[index] =
                        {
                            ...cart[index],

                            quantity:
                                intelligenceQuantity,

                            subtotal:
                                Number(
                                    cart[index].unit_price
                                ) *
                                intelligenceQuantity
                        };


                    const total =
                        calculateCartTotal(
                            cart
                        );


                    const productContext =
                        createProductContext(
                            product
                        );


                    await updateConversationState(
                        companyId,
                        conversationId,
                        'cart_menu',
                        {
                            ...context,

                            cart,

                            total,

                            lastProduct:
                                productContext,

                            currentProduct:
                                productContext
                        }
                    );


                    return (
                        `✏️ Atualizei *${product.name}* ` +
                        `para *${intelligenceQuantity} unidades*.\n\n` +

                        `${formatCart(cart)}\n\n` +

                        `💵 Total: *${total} MT*\n\n` +

                        'Deseja adicionar mais alguma coisa ou finalizar o pedido?'
                    );
                }
            }
        }


        /**
         * =================================================
         * SELECIONAR ITEM PARA SUBSTITUIÇÃO
         * =================================================
         */

        if (
            state === 'editing_cart_item' &&
            context.editingCartMode === 'replace' &&
            context.editingCartIndex !== null &&
            context.editingCartIndex !== undefined
        ) {

            let itemIndex = -1;


/*
 * 1. POSI��O EXPL�CITA
 *
 * Exemplos:
 * "segundo"
 * "terceiro"
 * "�ltimo"
 */
if (
    entities.productPosition !== null &&
    entities.productPosition !== undefined
) {

    if (
        entities.productPosition === 'last'
    ) {

        itemIndex =
            cart.length - 1;

    } else {

        itemIndex =
            Number(
                entities.productPosition
            ) - 1;
    }
}


/*
 * 2. REFER�NCIA CONTEXTUAL
 *
 * Exemplos:
 * "esse"
 * "esse produto"
 * "aquele"
 * "aquele produto"
 */
if (
    itemIndex < 0 &&
    contextualProduct
) {

    itemIndex =
        getCartProductIndex(
            cart,
            contextualProduct.product_id
        );
}


/*
 * 3. REFER�NCIA "LAST"
 *
 * Seguran�a adicional para:
 * "o �ltimo"
 */
if (
    itemIndex < 0 &&
    entities.reference === 'last'
) {

    itemIndex =
        cart.length - 1;
}


            if (
                itemIndex >= 0 &&
                itemIndex < cart.length
            ) {

                const selectedProduct =
                    cart[itemIndex];


                await updateConversationState(
    companyId,
    conversationId,
    'editing_cart_item',
    {
        ...context,

        cart,

        item_index:
            itemIndex,

        editingCartIndex:
            itemIndex,

        editingCartProduct:
            selectedProduct,

        editingCartMode:
            'replace'
    }
);


                return (
                    `🔄 O produto selecionado é *${selectedProduct.product_name}*.\n\n` +

                    'Qual produto deseja colocar no lugar?'
                );
            }


            return (
                '🤔 Não encontrei esse produto no seu carrinho.\n\n' +
                `${formatCart(cart)}`
            );
        }


        /**
         * =================================================
         * OPÇÕES DO CARRINHO
         * =================================================
         */

        if (
            texto === '1' ||
            texto === 'adicionar' ||
            texto === 'outro'
        ) {

            await updateConversationState(
                companyId,
                conversationId,

                'waiting_product',

                {
                    cart
                }
            );


            return (
                '➕ *Adicionar outro produto*\n\n' +
                'Qual produto deseja adicionar?'
            );
        }


                console.log(
            '🧪 DEBUG FINALIZACAO:',
            {
                rawMessage,
                texto,
                state,
                intent,
                behavior: intelligence?.behavior,
                interpretedBehavior: intelligence?.interpretedBehavior,
                productCandidate,
                serviceCandidate,
                compositeCartAction,
                cartLength: Array.isArray(cart)
                    ? cart.length
                    : 'INVALID'
            }
        );


        if (
            texto === '2' ||
            intelligence?.behavior === 'FINALIZE_ORDER' ||
            texto === 'finalizar' ||
            texto === 'terminar' ||
            texto === 'pode confirmar' ||
            texto === 'podes confirmar' ||
            texto === 'pode finalizar' ||
            texto === 'podes finalizar' ||
            texto === 'quero finalizar' ||
            texto === 'quero confirmar' ||
            texto === 'pode fazer o pedido' ||
            texto === 'pode mandar' ||
            texto === 'pode fechar'
        ) {

            if (
                cart.length === 0
            ) {

                return '🛒 O seu carrinho está vazio.';
            }


            const total =
                calculateCartTotal(
                    cart
                );


            await updateConversationState(
    companyId,
    conversationId,

    'confirming_order',

    {
        cart,
        total,
        checkoutStartedAt:
            new Date().toISOString()
    }
);

            return (
                `${formatCart(cart)}\n\n` +

                'Deseja confirmar o pedido?\n\n' +

                '1️⃣ Confirmar pedido\n' +
                '2️⃣ Cancelar pedido'
            );
        }


        if (
            texto === '3' ||
            texto === 'alterar' ||
            texto === 'editar' ||
            texto === 'carrinho'
        ) {

            if (
                cart.length === 0
            ) {

                return '🛒 O seu carrinho está vazio.';
            }


            await updateConversationState(
                companyId,
                conversationId,

                'editing_cart',

                {
                    cart
                    
                }
            );


            return formatCartForEditing(
                cart
            );
        }


        if (
            texto === '4' ||
            intent === 'cancel'
        ) {

            await clearConversationState(
                companyId,
                conversationId
            );


            return (
                '❌ *Pedido cancelado.*'
            );
        }


        return (
            `${formatCart(cart)}\n\n` +

            '🤔 Escolha uma opção:\n\n' +

            '1️⃣ Adicionar outro produto\n' +
            '2️⃣ Finalizar pedido\n' +
            '3️⃣ Alterar carrinho\n' +
            '4️⃣ Cancelar pedido'
        );
    }


    /**
     * =====================================================
     * REMOVER PRODUTO DO CARRINHO
     * =====================================================
     */

    if (
    state !== 'cart_menu' &&
    (entities.removeAction || intelligence.behavior === 'remove_product') &&
    (
        productCandidate ||
        contextualProduct ||
        entities.productPosition ||
        entities.reference
    )
) {

        const cart =
            Array.isArray(context.cart)
                ? context.cart
                : [];


        let itemIndex = -1;


        if (
            entities.productPosition
        ) {

            itemIndex =
                Number(
                    entities.productPosition
                ) - 1;
        }


        if (
            itemIndex < 0 &&
            productCandidate
        ) {

            const product =
                await resolveProductCandidate(
                    companyId,
                    productCandidate
                );


            if (product) {

                itemIndex =
                    getCartProductIndex(
                        cart,
                        product.id
                    );
            }
        }

        if (
    itemIndex < 0 &&
    contextualProduct
) {

    itemIndex =
        getCartProductIndex(
            cart,
            contextualProduct.product_id
        );
}


        if (
            itemIndex < 0 &&
            entities.reference === 'last'
        ) {

            itemIndex =
                cart.length - 1;
        }


        if (
            itemIndex >= 0 &&
            itemIndex < cart.length
        ) {

            const removed =
                cart[itemIndex];


            const updatedCart =
                cart.filter(
                    (_, index) =>
                        index !== itemIndex
                );


            const total =
                calculateCartTotal(
                    updatedCart
                );


            await updateConversationState(
                companyId,
                conversationId,
                'cart_menu',
                {
                    ...context,

                    cart:
                        updatedCart,

                    total,

                    lastProduct:
                        null,

                    currentProduct:
                        null
                }
            );


            if (
                !updatedCart.length
            ) {

                return (
                    `🗑️ *${removed.product_name}* ` +
                    'foi removido do pedido.\n\n' +
                    'O carrinho está vazio.\n\n' +
                    'Deseja adicionar algum produto?'
                );
            }


            return (
                `🗑️ *${removed.product_name}* ` +
                'foi removido do pedido.\n\n' +

                `${formatCart(updatedCart)}\n\n` +

                `💵 Total: *${total} MT*\n\n` +

                'O que deseja fazer?\n\n' +

                '1️⃣ Adicionar outro produto\n' +
                '2️⃣ Finalizar pedido\n' +
                '3️⃣ Alterar carrinho\n' +
                '4️⃣ Cancelar pedido'
            );
        }
    }


    /**
 * =====================================================
 * SUBSTITUI��O DIRETA NO CARRINHO
 * =====================================================
 *
 * Exemplos:
 *
 * "troca o segundo por Chicken Burger"
 * "substitui o terceiro por Double Cheese"
 * "troca esse por Chicken Burger"
 * "troca aquele por Double Cheese"
 * "troca o �ltimo por Classic Burger"
 */

if (
    entities.editAction &&
    (
        entities.productPosition !== null &&
        entities.productPosition !== undefined
        ||
        contextualProduct
        ||
        entities.reference === 'last'
    ) &&
    productCandidate
) {

    const cart =
        Array.isArray(context.cart)
            ? context.cart
            : [];


    let itemIndex = -1;


    /*
     * 1. POSI��O EXPL�CITA
     *
     * Exemplos:
     * "segundo"
     * "terceiro"
     * "�ltimo"
     */
    if (
        entities.productPosition !== null &&
        entities.productPosition !== undefined
    ) {

        if (
            entities.productPosition === 'last'
        ) {

            itemIndex =
                cart.length - 1;

        } else {

            itemIndex =
                Number(
                    entities.productPosition
                ) - 1;
        }
    }


    /*
     * 2. REFER�NCIA CONTEXTUAL
     *
     * Exemplos:
     * "esse"
     * "essa"
     * "aquele"
     * "aquele produto"
     */
    if (
        itemIndex < 0 &&
        contextualProduct
    ) {

        itemIndex =
            getCartProductIndex(
                cart,
                contextualProduct.product_id
            );
    }


    /*
     * 3. REFER�NCIA "LAST"
     */
    if (
        itemIndex < 0 &&
        entities.reference === 'last'
    ) {

        itemIndex =
            cart.length - 1;
    }


    /*
     * 4. VALIDAR ITEM DO CARRINHO
     */
    if (
        itemIndex >= 0 &&
        itemIndex < cart.length
    ) {

        const oldProduct =
            cart[itemIndex];


        /*
         * 5. LOCALIZAR NOVO PRODUTO
         *
         * Sempre usando companyId
         * para manter isolamento multiempresa.
         */
        const replacementProduct =
            await resolveProductCandidate(
                companyId,
                productCandidate
            );


        if (
            replacementProduct
        ) {

            /*
             * 6. PRESERVAR A QUANTIDADE
             * DO PRODUTO ANTIGO
             */
             /*
 * Se o cliente informou uma nova quantidade,
 * usamos essa quantidade.
 *
 * Caso contr�rio, preservamos a quantidade
 * que j� estava no carrinho.
 */
const quantity =
    intelligenceQuantity &&
    Number(intelligenceQuantity) > 0
        ? Number(intelligenceQuantity)
        : Number(
            oldProduct.quantity || 1
        );


            /*
             * 7. CRIAR NOVO ITEM
             */
            const replacement = {

                product_id:
                    replacementProduct.id,

                product_name:
                    replacementProduct.name,

                unit_price:
                    Number(
                        replacementProduct.price || 0
                    ),

                quantity,

                subtotal:
                    Number(
                        replacementProduct.price || 0
                    ) * quantity
            };


            /*
             * 8. SUBSTITUIR NO MESMO �NDICE
             */
            cart[itemIndex] =
                replacement;


            /*
             * 9. RECALCULAR TOTAL
             */
            const total =
                calculateCartTotal(
                    cart
                );


            /*
             * 10. ATUALIZAR CONTEXTO DO PRODUTO
             */
            const productContext =
                createProductContext(
                    replacementProduct
                );


            /*
             * 11. GUARDAR NOVO ESTADO
             */
            await updateConversationState(
                companyId,
                conversationId,
                'cart_menu',
                {
                    ...context,

                    cart,

                    total,

                    editingCartIndex:
                        null,

                    editingCartProduct:
                        null,

                    editingCartMode:
                        null,

                    lastProduct:
                        productContext,

                    currentProduct:
                        productContext,

                    awaitingConfirmation:
                        false
                }
            );


            /*
             * 12. RESPOSTA
             */
            return (
                `? *${oldProduct.product_name}* foi substitu�do por ` +
                `*${replacementProduct.name}* (${quantity} un.).\n\n`+

                `${formatCart(cart)}\n\n` +

                `?? Total: *${total} MT*\n\n` +

                'Deseja adicionar mais alguma coisa ou finalizar o pedido?'
            );
        }
    }
}



    /**
     * =====================================================
     * EDITANDO CARRINHO
     * =====================================================
     */

    if (
        state === 'editing_cart'
    ) {

        const cart =
            context.cart || [];


        const selectedNumber =
            parseInt(
                texto,
                10
            );


        if (
            texto === '0' ||
            texto === 'voltar'
        ) {

            await updateConversationState(
                companyId,
                conversationId,

                'cart_menu',

                {
                    cart,

                    total:
                        calculateCartTotal(
                            cart
                        )
                }
            );


            return (
                `${formatCart(cart)}\n\n` +

                'O que deseja fazer?\n\n' +

                '1️⃣ Adicionar outro produto\n' +
                '2️⃣ Finalizar pedido\n' +
                '3️⃣ Alterar carrinho\n' +
                '4️⃣ Cancelar pedido'
            );
        }


        if (
            isNaN(selectedNumber) ||
            selectedNumber < 1 ||
            selectedNumber > cart.length
        ) {

            return formatCartForEditing(
                cart
            );
        }


        const item =
            cart[
                selectedNumber - 1
            ];


        await updateConversationState(
    companyId,
    conversationId,

    'editing_cart_item',

    {
        cart,

        item_index:
            selectedNumber - 1,

        editingCartIndex:
            selectedNumber - 1,

        editingCartProduct:
            item,

        editingCartMode:
            'quantity'
    }
);


        return (
            `✏️ *${item.product_name}*\n\n` +

            `Quantidade atual: ${item.quantity}\n` +

            `Preço unitário: ${item.unit_price} MT\n\n` +

            'Digite a nova quantidade.\n\n' +

            'Digite *0* para remover este produto.\n' +

            'Digite *voltar* para voltar.'
        );
    }


    /**
     * =====================================================
     * SUBSTITUIÇÃO CONTEXTUAL DE PRODUTO
     * =====================================================
     */

    if (
        state === 'editing_cart_item' &&
        context.editingCartMode === 'replace' &&
        context.editingCartIndex !== null &&
        context.editingCartIndex !== undefined
    ) {

        const cart =
            Array.isArray(context.cart)
                ? context.cart
                : [];


        const editingIndex =
            Number(
                context.editingCartIndex
            );


        if (
            editingIndex < 0 ||
            editingIndex >= cart.length
        ) {

            await updateConversationState(
                companyId,
                conversationId,
                'cart_menu',
                {
                    ...context,
                    cart,
                    editingCartIndex: null,
                    editingCartProduct: null,
                    editingCartMode: null,


                }
            );


            return (
                '?? N�o consegui identificar o item que deseja substituir.'
            );
        }


        let replacementProduct = null;


        const contextualReplacement =
            resolveContextualProduct(
                context,
                texto
            );


        if (
            contextualReplacement
        ) {

            replacementProduct =
                await resolveProductCandidate(
                    companyId,
                    contextualReplacement.product_name
                );
        }


        if (
            !replacementProduct &&
            productCandidate
        ) {

            replacementProduct =
                await resolveProductCandidate(
                    companyId,
                    productCandidate
                );
        }


        if (
            !replacementProduct
        ) {

            const cleanedCandidate =
                texto
                    .replace(
                        /^(quero|quero um|quero uma|manda|adiciona|coloca|troca por|substitui por)\s+/i,
                        ''
                    )
                    .trim();


            if (
                cleanedCandidate
            ) {

                replacementProduct =
                    await resolveProductCandidate(
                        companyId,
                        cleanedCandidate
                    );
            }
        }


        if (
            !replacementProduct
        ) {

            return (
                `🤔 Não encontrei *${texto}* no nosso menu.\n\n` +
                `Qual produto deseja colocar no lugar?`
            );
        }


        const oldProduct =
            cart[editingIndex];


        const quantity =
            Number(
                oldProduct.quantity || 1
            );


        const replacement = {

            product_id:
                replacementProduct.id,

            product_name:
                replacementProduct.name,

            unit_price:
                Number(
                    replacementProduct.price || 0
                ),

            quantity,

            subtotal:
                Number(
                    replacementProduct.price || 0
                ) * quantity
        };


        cart[editingIndex] =
            replacement;


        const total =
            calculateCartTotal(
                cart
            );


        const productContext =
            createProductContext(
                replacementProduct
            );


        await updateConversationState(
            companyId,
            conversationId,
            'cart_menu',
            {
                ...context,

                cart,

                total,

                editingCartIndex:
                    null,

                editingCartProduct:
                    null,

                lastProduct:
                    productContext,

                currentProduct:
                    productContext,

                awaitingConfirmation:
                    false
            }
        );


        return (
            `✅ *${oldProduct.product_name}* foi substituído por ` +
            `*${replacementProduct.name}*.\n\n` +

            `${formatCart(cart)}\n\n` +

            `💵 Total: *${total} MT*\n\n` +

            `Deseja adicionar mais alguma coisa ou finalizar o pedido?`
        );
    }


    /**
     * =====================================================
     * INTENÇÃO + REFERÊNCIA CONTEXTUAL
     * =====================================================
     */

    if (
        contextualProduct &&
        businessType !== 'services'
    ) {

        const contextualProductName =
            contextualProduct.product_name;


        /**
         * PREÇO
         */

        if (
            intent === 'price' ||
            /quanto custa|qual o preco|qual o preço|quanto e|quanto é/i
                .test(texto)
        ) {

            const product =
                await resolveProductCandidate(
                    companyId,
                    contextualProductName
                );


            if (product) {

                const productContext =
                    createProductContext(
                        product
                    );


                await updateConversationState(
                    companyId,
                    conversationId,
                    'viewing_product',
                    {
                        ...context,

                        lastProduct:
                            productContext,

                        currentProduct:
                            productContext,

                        awaitingConfirmation:
                            false
                    }
                );


                return (
                    `🍔 *${product.name}*\n\n` +
                    `💰 Preço: *${product.price} MT*`
                );
            }
        }


        /**
         * DISPONIBILIDADE
         */

        if (
            /tem\s+(mais\s+)?(desse|desse produto)/i.test(texto) ||
            /ainda tem/i.test(texto)
        ) {

            const product =
                await resolveProductCandidate(
                    companyId,
                    contextualProductName
                );


            if (product) {

                const productContext =
                    createProductContext(
                        product
                    );


                await updateConversationState(
                    companyId,
                    conversationId,
                    'viewing_product',
                    {
                        ...context,

                        lastProduct:
                            productContext,

                        currentProduct:
                            productContext,

                        awaitingConfirmation:
                            true
                    }
                );


                return (
                    `✅ Sim, temos *${product.name}*.\n\n` +
                    `💰 Preço: *${product.price} MT*\n\n` +
                    `Deseja adicionar ao pedido?`
                );
            }
        }


        /**
         * ADICIONAR PRODUTO CONTEXTUAL
         */

        if (
    /^(adiciona|adicionar|coloca|manda|quero|mete)(?:\s+mais)?/i
        .test(texto)
) {

    const contextualAddMatch =
        texto.match(
            /^(?:adiciona|adicionar|coloca|manda|quero|mete)(?:\s+mais)?\s+(?:um|uma|1)\s+(.+)$/i
        ) ||
        texto.match(
            /^(?:adiciona|adicionar|coloca|manda|quero|mete)(?:\s+mais)?\s+(\d+)\s+(.+)$/i
        ) ||
        texto.match(
            /^(?:adiciona|adicionar|coloca|manda|quero|mete)(?:\s+mais)?\s+(.+)$/i
        );

    let contextualCandidate =
        null;

    if (contextualAddMatch) {
        contextualCandidate =
            (
                contextualAddMatch[2] ||
                contextualAddMatch[1] ||
                ''
            )
                .trim()
                .replace(/[.!?,]+$/, '')
                .trim();
    }

    const productCandidateForAdd =
        contextualCandidate ||
        contextualProductName;

    const product =
        await resolveProductCandidate(
            companyId,
            productCandidateForAdd
        );


            if (product) {

                const productContext =
                    createProductContext(
                        product
                    );


                /**
                 * Se informou quantidade,
                 * adiciona imediatamente.
                 */

                if (
                    contextualQuantity
                ) {

                    const currentCart =
                        Array.isArray(context.cart)
                            ? context.cart
                            : [];


                    const cart =
                        addProductToCart(
                            currentCart,
                            productContext,
                            contextualQuantity
                        );


                    const newContext =
                        rememberProduct(
                            {
                                ...context,

                                cart,

                                awaitingConfirmation:
                                    false
                            },
                            productContext
                        );


                    const total =
                        calculateCartTotal(
                            cart
                        );


                    await updateConversationState(
                        companyId,
                        conversationId,
                        'cart_menu',
                        {
                            ...newContext,
                            total
                        }
                    );


                    return (
                        `✅ Adicionei *${contextualQuantity}x ${product.name}* ao seu pedido.\n\n` +
                        `${formatCart(cart)}\n\n` +
                        `💵 Total: *${total} MT*\n\n` +
                        `Deseja adicionar mais alguma coisa ou finalizar o pedido?`
                    );
                }


                /**
                 * Sem quantidade:
                 * NÃO assumir 1.
                 */

                const newContext =
                    rememberProduct(
                        {
                            ...context,

                            awaitingConfirmation:
                                false
                        },
                        productContext
                    );


                await updateConversationState(
                    companyId,
                    conversationId,
                    'waiting_quantity',
                    {
                        ...newContext,

                        cart:
                            Array.isArray(context.cart)
                                ? context.cart
                                : []
                    }
                );


                return (
                    `🍔 *${product.name}*\n\n` +
                    `💰 Preço: *${product.price} MT*\n\n` +
                    `Quantas unidades deseja?`
                );
            }
        }

        /**
         * REMOVER
         */

        if (
    !(entities.removeAction || intelligence.behavior === 'remove_product') &&
    /\b(remove|remover|tira|tirar|retira|retirar|exclui|excluir)\b/i
        .test(texto)
) {

            const cart =
                Array.isArray(context.cart)
                    ? context.cart
                    : [];


            /**
             * CORREÇÃO:
             *
             * contextualProduct é um objeto.
             *
             * getCartProductIndex() espera
             * o product_id.
             */

            const index =
                getCartProductIndex(
                    cart,
                    contextualProduct.product_id
                );


            if (
                index !== -1
            ) {

                const removedProduct =
                    cart[index];


                cart.splice(
                    index,
                    1
                );


                const total =
                    calculateCartTotal(
                        cart
                    );


                await updateConversationState(
                    companyId,
                    conversationId,
                    'cart_menu',
                    {
                        ...context,

                        cart,

                        total,

                        lastProduct:
                            null,

                        currentProduct:
                            null,

                        awaitingConfirmation:
                            false
                    }
                );


                if (
                    !cart.length
                ) {

                    return (
                        `🗑️ Removi *${removedProduct.product_name}* do pedido.\n\n` +
                        `O seu carrinho está vazio.`
                    );
                }


                return (
                    `🗑️ Removi *${removedProduct.product_name}* do pedido.\n\n` +
                    `${formatCart(cart)}\n\n` +
                    `💵 Total: *${total} MT*`
                );
            }
        }
    }


    /**
     * =====================================================
     * EDITANDO ITEM
     * =====================================================
     */

    if (
        state === 'editing_cart_item' &&
        context.editingCartMode !== 'replace'

    ) {

        const cart =
            context.cart || [];


        const itemIndex =
    context.editingCartIndex !== null &&
    context.editingCartIndex !== undefined
        ? Number(context.editingCartIndex)
        : Number(context.item_index);


        if (
            texto === 'voltar'
        ) {

            await updateConversationState(
                companyId,
                conversationId,

                'editing_cart',

                {
                    cart,
                    editingCartIndex: null,
                    editingCartProduct: null,
                    editingCartMode: null
                }
            );


            return formatCartForEditing(
                cart
            );
        }


        let quantity =
            intelligenceQuantity;


        if (
            !quantity
        ) {

            quantity =
                parseInt(
                    texto,
                    10
                );
        }


        if (
            isNaN(quantity) ||
            quantity < 0
        ) {

            return (
                '❌ Quantidade inválida.\n\n' +
                'Digite um número igual ou maior que zero.'
            );
        }


        if (
            itemIndex < 0 ||
            itemIndex >= cart.length
        ) {

            await updateConversationState(
                companyId,
                conversationId,

                'editing_cart',

                {
                    cart
                }
            );


            return formatCartForEditing(
                cart
            );
        }


        const productName =
            cart[itemIndex].product_name;


        updateProductQuantity(
            cart,
            itemIndex,
            quantity
        );


        if (
            cart.length === 0
        ) {

            await clearConversationState(
                companyId,
                conversationId
            );


            return (
                `🗑️ *${productName}* foi removido.\n\n` +
                '🛒 O carrinho está vazio.\n\n' +
                'Digite *Olá* para começar novamente.'
            );
        }


        const total =
            calculateCartTotal(
                cart
            );


        await updateConversationState(
    companyId,
    conversationId,

    'cart_menu',

    {
        cart,
        total,
        editingCartIndex: null,
        editingCartProduct: null,
        editingCartMode: null
    }
);


        const itemStillExists =
            cart.some(
                item =>
                    item.product_name ===
                    productName
            );


        if (
            !itemStillExists
        ) {

            return (
                `🗑️ *${productName}* foi removido do pedido.\n\n` +

                `${formatCart(cart)}\n\n` +

                'O que deseja fazer?\n\n' +

                '1️⃣ Adicionar outro produto\n' +
                '2️⃣ Finalizar pedido\n' +
                '3️⃣ Alterar carrinho\n' +
                '4️⃣ Cancelar pedido'
            );
        }


        return (
            `✅ Quantidade de *${productName}* atualizada.\n\n` +

            `${formatCart(cart)}\n\n` +

            'O que deseja fazer?\n\n' +

            '1️⃣ Adicionar outro produto\n' +
            '2️⃣ Finalizar pedido\n' +
            '3️⃣ Alterar carrinho\n' +
            '4️⃣ Cancelar pedido'
        );
    }


    /**
     * =====================================================
     * CONFIRMANDO PEDIDO
     * =====================================================
     */

    if (
        state === 'confirming_order'
    ) {

        if (
            texto === '1' ||
            intent === 'confirm' ||
            texto === 'confirmar'
        ) {

            const cart =
                context.cart || [];


            if (
                cart.length === 0
            ) {

                return (
                    '❌ O carrinho está vazio.\n\n' +
                    'Não foi possível finalizar o pedido.'
                );
            }


            const order =
                await createOrder(
                    companyId,
                    conversationState?.customer_id,
                    conversationId
                );


            if (
                !order
            ) {

                return (
                    '❌ Não foi possível criar o pedido.\n\n' +
                    'Por favor, tente novamente.'
                );
            }


            for (
                const item of cart
            ) {

                const orderItem =
                    await addOrderItem(
                        companyId,
                        order.id,
                        item.product_id,
                        item.quantity
                    );


                if (
                    !orderItem
                ) {

                    console.error(
                        '❌ Erro ao adicionar item ao pedido:',
                        item
                    );


                    return (
                        '❌ O pedido foi criado, mas ocorreu ' +
                        'um erro ao adicionar um dos produtos.\n\n' +
                        'Por favor, contacte um atendente.'
                    );
                }
            }


            const updatedOrder =
                await updateOrderTotal(
                    companyId,
                    order.id
                );


            if (
                !updatedOrder
            ) {

                return (
                    '❌ Não foi possível calcular ' +
                    'o total do pedido.'
                );
            }


            await clearConversationState(
                companyId,
                conversationId
            );


            let resumo = '';


            cart.forEach(
                item => {

                    const subtotal =
                        Number(item.unit_price) *
                        Number(item.quantity);


                    resumo +=
                        `🍔 ${item.quantity}x ${item.product_name} — ${subtotal} MT\n`;
                }
            );


            return (
    '✅ *Pedido confirmado com sucesso!*\n\n' +

    `${resumo}\n` +

    `💵 *Total: ${updatedOrder.total} MT*\n\n` +

    'Obrigado pelo seu pedido! 🙌'
);
        }


        if (
            texto === '2' ||
            intent === 'deny' ||
            intent === 'cancel'
        ) {

            await clearConversationState(
                companyId,
                conversationId
            );


            return (
                '❌ *Pedido cancelado.*'
            );
        }


        return (
            '🤔 Por favor, escolha uma opção:\n\n' +

            '1️⃣ Confirmar pedido\n' +
            '2️⃣ Cancelar pedido'
        );
    }


    /**
     * =====================================================
     * SERVIÇOS
     * =====================================================
     */

    if (
        intent === 'services'
    ) {

        if (
            businessType !== 'services'
        ) {

            return (
                'ℹ️ Esta empresa trabalha principalmente com produtos.'
            );
        }


        if (
            !settings.menu_enabled
        ) {

            return (
                'ℹ️ Os serviços não estão disponíveis neste momento.'
            );
        }


        await updateConversationState(
            companyId,
            conversationId,

            'viewing_services',

            {}
        );


        return await showServicesMenu(
            companyId,
            company.name
        );
    }


    /**
     * =====================================================
     * SOLICITAR SERVIÇO / ORÇAMENTO
     * =====================================================
     */

    if (
        intent === 'service_request'
    ) {

        await updateConversationState(
            companyId,
            conversationId,

            'viewing_services',

            {}
        );


        return await showServicesMenu(
            companyId,
            company.name
        );
    }


    /**
     * =====================================================
     * MENU
     * =====================================================
     */

    if (
        intent === 'menu'
    ) {

        if (
            !settings.menu_enabled
        ) {

            return (
                'ℹ️ O menu não está disponível neste momento.'
            );
        }


        if (
            businessType === 'services'
        ) {

            await updateConversationState(
                companyId,
                conversationId,

                'viewing_services',

                {}
            );


            return await showServicesMenu(
                companyId,
                company.name
            );
        }


        const products =
            await getProducts(
                companyId
            );


        if (
            products.length === 0
        ) {

            return (
                '😕 Neste momento não existem ' +
                'produtos disponíveis.'
            );
        }


        await updateConversationState(
            companyId,
            conversationId,

            'viewing_menu',

            {}
        );


        return await showProductsMenu(
            companyId,
            company.name
        );
    }


    /**
     * =====================================================
     * PEDIDO
     * =====================================================
     */

    if (
        intent === 'order'
    ) {

        if (
            !settings.orders_enabled
        ) {

            return (
                'ℹ️ Os pedidos não estão disponíveis neste momento.'
            );
        }


        if (
            businessType === 'services'
        ) {

            return (
                '🌿 Este negócio trabalha com serviços.\n\n' +
                'Digite *1* para ver os serviços ou *2* ' +
                'para solicitar um serviço/orçamento.'
            );
        }


        await updateConversationState(
            companyId,
            conversationId,

            'waiting_product',

            {
                cart: []
            }
        );


        return (
            '🛒 *Vamos fazer o seu pedido!*\n\n' +

            'Qual produto deseja?'
        );
    }


    /**
     * =====================================================
     * LOCALIZAÇÃO
     * =====================================================
     */

    if (
        intent === 'location'
    ) {

        return (
            `📍 *${company.name}*\n\n` +

            (
                company.location ||
                'Localização não configurada.'
            )
        );
    }


    /**
     * =====================================================
     * HORÁRIO
     * =====================================================
     */

    if (
        intent === 'hours'
    ) {

        const formattedHours =
            formatBusinessHours(
                company.business_hours
            );


        if (
            !company.business_hours
        ) {

            return formattedHours;
        }


        return (
            `🕒 *Horário de funcionamento ${company.name}*\n\n` +

            formattedHours
        );
    }


    /**
     * =====================================================
     * PREÇOS
     * =====================================================
     */

    if (
        intent === 'price'
    ) {

        if (
            businessType === 'services'
        ) {

            if (
                !settings.menu_enabled
            ) {

                return (
                    'ℹ️ Os serviços não estão disponíveis neste momento.'
                );
            }


            await updateConversationState(
                companyId,
                conversationId,

                'viewing_services',

                {}
            );


            return await showServicesMenu(
                companyId,
                company.name
            );
        }


        if (
            !settings.menu_enabled
        ) {

            return (
                'ℹ️ O menu não está disponível neste momento.'
            );
        }


        await updateConversationState(
            companyId,
            conversationId,

            'viewing_menu',

            {}
        );


        return await showProductsMenu(
            companyId,
            company.name
        );
    }


    /**
     * =====================================================
     * ATENDENTE
     * =====================================================
     */

    if (
        intent === 'attendant'
    ) {

        if (
            !settings.human_support_enabled
        ) {

            return (
                'ℹ️ O atendimento humano não está ' +
                'disponível neste momento.'
            );
        }


        return (
            '👤 Um atendente irá falar consigo em breve.\n\n' +

            `Obrigado por contactar a ${company.name}!`
        );
    }


    /**
     * =====================================================
     * AJUDA
     * =====================================================
     */

    if (
        intent === 'help'
    ) {

        return getMainMenu(
            company,
            settings
        );
    }


    /**
     * =====================================================
     * AGRADECIMENTO
     * =====================================================
     */

    if (
        intent === 'thanks'
    ) {

        return (
            '😊 De nada! Estamos sempre à disposição.\n\n' +

            getMenuOptions(
                company,
                settings
            )
        );
    }


    /**
     * =====================================================
     * DESPEDIDA
     * =====================================================
     */

    if (
        intent === 'goodbye'
    ) {

        await clearConversationState(
            companyId,
            conversationId
        );


        return (
            '👋 Até logo!\n\n' +

            `Obrigado por entrar em contacto com ${company.name}.`
        );
    }


    /**
     * =====================================================
     * CANCELAMENTO
     * =====================================================
     */

    if (
        intent === 'cancel'
    ) {

        await clearConversationState(
            companyId,
            conversationId
        );


        return (
            '❌ A operação atual foi cancelada.\n\n' +

            getMainMenu(
                company,
                settings
            )
        );
    }


    /**
     * =====================================================
     * NÃO RECONHECIDO
     * =====================================================
     */

    return null;
}


/**
 * =========================================================
 * EXPORTAR
 * =========================================================
 */

module.exports = {
    processMessage,
    getCompany
};







