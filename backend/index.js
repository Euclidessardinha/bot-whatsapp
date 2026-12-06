const express = require('express');
const cors = require('cors');
const { randomUUID } = require('crypto');

const { MessageMedia } = require('whatsapp-web.js');
const supabase = require('./lib/supabase');

// Serviços do bot
const { processMessage } = require('./bot/botEngine');

const {
    getOrCreateCustomer
} = require('./services/customerService');

const {
    getOrCreateConversation,
    saveMessage
} = require('./services/conversationService');

const {
    getConversationState
} = require('./services/conversationStateService');

// Serviços de sessões WhatsApp
const {
    getAllWhatsappSessions,
    getSessionsByCompany,
    createWhatsappSession,
    updateWhatsappSessionStatus,
    updateWhatsappSessionPhone,
    updateWhatsappSessionAutoConnect,
    deleteWhatsappSession
} = require('./services/whatsappService');

const {
    getDashboardSummary
} = require('./services/dashboardService');

const {
    startSession,
    requestSessionPairingCode,
    stopSession,
    deleteSession,
    getSession,
    getAllSessions
} = require('./services/whatsappSessionManager');

// Autenticação do dashboard
const authMiddleware = require('./middleware/authMiddleware');

const adminMiddleware = require('./middleware/adminMiddleware');

const {
    getAdminSummary,
    getAllCompanies,
    getCompanyDetails,
    getAllUsers,
    blockCompanyBot,
    unblockCompanyBot
} = require('./services/adminService');

const app = express();
const PORT = process.env.PORT || 3000;


// =====================================================
// MONITOR REAL DE MEMÓRIA DO CONTAINER — RENDER
// =====================================================

const fs = require('fs');

function readMemoryFile(path) {
    try {
        return Number(
            fs.readFileSync(path, 'utf8').trim()
        );
    } catch {
        return null;
    }
}

function formatMB(bytes) {
    return (bytes / 1024 / 1024).toFixed(1);
}

function logContainerMemory() {

    const memoryCurrent =
        readMemoryFile('/sys/fs/cgroup/memory.current');

    const memoryMaxRaw =
        (() => {
            try {
                return fs
                    .readFileSync(
                        '/sys/fs/cgroup/memory.max',
                        'utf8'
                    )
                    .trim();
            } catch {
                return null;
            }
        })();

    const nodeMemory = process.memoryUsage();

    if (
        memoryCurrent !== null &&
        memoryMaxRaw &&
        memoryMaxRaw !== 'max'
    ) {

        const memoryMax =
            Number(memoryMaxRaw);

        const percentage =
            ((memoryCurrent / memoryMax) * 100).toFixed(1);

        console.log(
            `🧠 CONTAINER MEMORY | ` +
            `Used: ${formatMB(memoryCurrent)} MB | ` +
            `Limit: ${formatMB(memoryMax)} MB | ` +
            `${percentage}% | ` +
            `Node RSS: ${formatMB(nodeMemory.rss)} MB`
        );

    } else {

        console.log(
            `🧠 CONTAINER MEMORY | ` +
            `cgroup memory unavailable | ` +
            `Node RSS: ${formatMB(nodeMemory.rss)} MB`
        );
    }
}

setInterval(logContainerMemory, 5000);


// =====================================================
// MIDDLEWARES GERAIS
// =====================================================

app.use(cors());
app.use(express.json());


// =====================================================
// IMAGENS DO BOT
// =====================================================

/**
 * Obtém a imagem associada ao conteúdo que o bot
 * está prestes a apresentar.
 *
 * IMPORTANTE:
 * Todas as consultas são filtradas por company_id.
 * Isto garante isolamento entre empresas.
 */
async function getCompanyMediaImage(
    companyId,
    imageType,
    recordId = null
) {
    try {

        if (!companyId) {
            return null;
        }


        // -------------------------------------------------
        // IMAGEM DE BOAS-VINDAS
        // -------------------------------------------------

        if (imageType === 'welcome') {

            const {
                data,
                error
            } = await supabase
                .from('companies')
                .select(
                    'welcome_image_url, welcome_message, name'
                )
                .eq('id', companyId)
                .single();

            if (error) {
                console.error(
                    '⚠️ Erro ao obter imagem de boas-vindas:',
                    error.message
                );

                return null;
            }

            return {
                imageUrl:
                    data?.welcome_image_url ||
                    null,

                welcomeMessage:
                    data?.welcome_message ||
                    null,

                companyName:
                    data?.name ||
                    null
            };
        }


        // -------------------------------------------------
        // IMAGEM DE PRODUTO
        // -------------------------------------------------

        if (
            imageType === 'product' &&
            recordId
        ) {

            const {
                data,
                error
            } = await supabase
                .from('products')
                .select('image_url')
                .eq('id', recordId)
                .eq('company_id', companyId)
                .maybeSingle();

            if (error) {
                console.error(
                    '⚠️ Erro ao obter imagem do produto:',
                    error.message
                );

                return null;
            }

            return {
                imageUrl:
                    data?.image_url ||
                    null
            };
        }


        // -------------------------------------------------
        // IMAGEM DE SERVIÇO
        // -------------------------------------------------

        if (
            imageType === 'service' &&
            recordId
        ) {

            const {
                data,
                error
            } = await supabase
                .from('services')
                .select('image_url')
                .eq('id', recordId)
                .eq('company_id', companyId)
                .maybeSingle();

            if (error) {
                console.error(
                    '⚠️ Erro ao obter imagem do serviço:',
                    error.message
                );

                return null;
            }

            return {
                imageUrl:
                    data?.image_url ||
                    null
            };
        }


        return null;

    } catch (error) {

        console.error(
            '⚠️ Erro inesperado ao obter imagem:',
            error.message
        );

        return null;
    }
}


/**
 * Descobre qual imagem deve acompanhar a resposta
 * atual do bot.
 *
 * A função usa o estado da conversa para descobrir
 * qual produto ou serviço está sendo apresentado.
 */
async function getImageForBotResponse(
    companyId,
    conversationId,
    isNewConversation,
    response
) {

    try {

        if (!companyId || !conversationId) {
            return null;
        }


        // =================================================
        // BOAS-VINDAS
        // =================================================

        if (
            isNewConversation &&
            response
        ) {

            const welcomeData =
                await getCompanyMediaImage(
                    companyId,
                    'welcome'
                );


            if (
                welcomeData?.imageUrl
            ) {

                const customWelcome =
                    welcomeData.welcomeMessage;


                const defaultWelcome =
                    welcomeData.companyName
                        ? `👋 Olá! Bem-vindo à ${welcomeData.companyName}!`
                        : null;


                const expectedWelcomePrefix =
                    customWelcome ||
                    defaultWelcome;


                if (
                    expectedWelcomePrefix &&
                    response.startsWith(
                        expectedWelcomePrefix
                    )
                ) {

                    return welcomeData.imageUrl;
                }
            }
        }


        // =================================================
        // ESTADO ATUAL DA CONVERSA
        // =================================================

        const conversationState =
            await getConversationState(
                companyId,
                conversationId
            );


            console.log('🔎 ESTADO ANTES DO PROCESSAMENTO');
console.log({
    conversationId: conversation?.id,
    state: previousConversationState?.state,
    context: previousConversationState?.context
});


        if (!conversationState) {
            return null;
        }


        const state =
            conversationState.state;


        const context =
            conversationState.context || {};


        // =================================================
        // PRODUTO
        // =================================================

        if (
            state === 'waiting_quantity' ||
            state === 'viewing_product'
        ) {

            const productId =
                context.currentProduct?.product_id ||
                context.lastProduct?.product_id ||
                context.product_id ||
                null;


            if (productId) {

                const productData =
                    await getCompanyMediaImage(
                        companyId,
                        'product',
                        productId
                    );


                return (
                    productData?.imageUrl ||
                    null
                );
            }
        }


        // =================================================
        // SERVIÇO
        // =================================================

        if (
            state === 'viewing_service'
        ) {

            const serviceId =
                context.service_id ||
                context.currentService?.service_id ||
                context.lastService?.service_id ||
                null;


            if (serviceId) {

                const serviceData =
                    await getCompanyMediaImage(
                        companyId,
                        'service',
                        serviceId
                    );


                return (
                    serviceData?.imageUrl ||
                    null
                );
            }
        }


        return null;

    } catch (error) {

        console.error(
            '⚠️ Erro ao determinar imagem da resposta:',
            error.message
        );

        return null;
    }
}


/**
 * Envia a imagem primeiro e depois o texto.
 *
 * Se a imagem falhar, o texto continua sendo enviado.
 */
async function sendBotResponse(
    message,
    response,
    imageUrl
) {

    if (!response) {
        return;
    }


    // =================================================
    // ENVIAR IMAGEM
    // =================================================

    if (imageUrl) {

        try {

            console.log(
                '🖼️ A enviar imagem do bot:',
                imageUrl
            );


            const media =
                await MessageMedia.fromUrl(
                    imageUrl
                );


            await message.reply(
                media
            );


            console.log(
                '✅ Imagem enviada com sucesso.'
            );

        } catch (error) {

            console.error(
                '⚠️ Não foi possível enviar a imagem:',
                error.message
            );

            console.log(
                '➡️ O texto será enviado normalmente.'
            );
        }
    }


    // =================================================
    // ENVIAR TEXTO
    // =================================================

    await message.reply(
        response
    );
}


// =====================================================
// 1. PROCESSAR MENSAGENS RECEBIDAS PELO WHATSAPP
// =====================================================

async function handleIncomingMessage(message, session) {

    try {

        // Ignorar mensagens enviadas pelo próprio bot
        if (message.fromMe) {
            return;
        }


        // Ignorar grupos e estados do WhatsApp
        if (
            message.from.endsWith('@g.us') ||
            message.from === 'status@broadcast'
        ) {
            return;
        }


        // Ignorar mensagens sem texto
        if (
            !message.body ||
            !message.body.trim()
        ) {
            return;
        }


        // Confirmar se a sessão tem uma empresa associada
        if (
            !session.company ||
            !session.company.company_id
        ) {

            console.log(
                '⚠️ Sessão sem empresa associada:',
                session.sessionName
            );

            return;
        }


        const companyId =
            session.company.company_id;


        // =================================================
        // OBTER INFORMAÇÕES DO CONTACTO
        // =================================================

        const contact =
            await message.getContact();


        const phone =
            contact.number ||
            message.from.split('@')[0];


        const customerName =
            contact.pushname ||
            contact.name ||
            message._data?.notifyName ||
            'Cliente';


        console.log(
            '\n📩 Nova mensagem recebida'
        );

        console.log(
            'Empresa:',
            session.company.companies?.name
        );

        console.log(
            'Cliente:',
            customerName
        );

        console.log(
            'Mensagem:',
            message.body
        );


        // =================================================
        // CRIAR OU LOCALIZAR CLIENTE
        // =================================================

        const customer =
            await getOrCreateCustomer(
                companyId,
                phone,
                customerName
            );


        // =================================================
        // CRIAR OU LOCALIZAR CONVERSA
        // =================================================

        const conversation =
            await getOrCreateConversation(
                companyId,
                customer.id
            );


    console.log('🔎 IDENTIDADE DA CONVERSA');
console.log({
    companyId,
    phone,
    customerId: customer?.id,
    conversationId: conversation?.id
});            



        // =================================================
        // VERIFICAR ESTADO ANTERIOR
        // =================================================

        const previousConversationState =
            await getConversationState(
                companyId,
                conversation.id
            );




        const isNewConversation =
            !previousConversationState;


        // =================================================
        // GUARDAR MENSAGEM DO CLIENTE
        // =================================================

        await saveMessage(
            companyId,
            conversation.id,
            'customer',
            message.body
        );


        // =================================================
        // PROCESSAR MENSAGEM NO MOTOR DO BOT
        // =================================================

        const response =
            await processMessage(
                message.body,
                companyId,
                conversation.id
            );


        // Se o bot não tiver resposta,
        // não enviar mensagem.
        if (!response) {
            return;
        }


        // =================================================
        // DESCOBRIR IMAGEM DA RESPOSTA
        // =================================================

        const imageUrl =
            await getImageForBotResponse(
                companyId,
                conversation.id,
                isNewConversation,
                response
            );


        // =================================================
        // ENVIAR RESPOSTA
        // =================================================

        await sendBotResponse(
            message,
            response,
            imageUrl
        );


        // =================================================
        // GUARDAR RESPOSTA TEXTUAL DO BOT
        // =================================================

        await saveMessage(
            companyId,
            conversation.id,
            'bot',
            response
        );


        if (imageUrl) {

            console.log(
                '🖼️ Imagem enviada juntamente com a resposta.'
            );
        }


        console.log(
            '🤖 Resposta enviada:',
            response
        );

    } catch (error) {

        console.error(
            '❌ Erro ao processar mensagem:',
            error
        );
    }
}


// =====================================================
// 2. ROTA PÚBLICA DE SAÚDE DO BACKEND
// =====================================================

app.get('/api/health', (req, res) => {

    res.json({

        success: true,

        message:
            'Backend do WhatsApp Bot SaaS está funcionando.',

        activeSessions:
            getAllSessions().length
    });
});


// =====================================================
// 3. AUTENTICAÇÃO DAS ROTAS DE WHATSAPP
// =====================================================

// Todas as rotas abaixo exigem utilizador autenticado
app.use(
    '/api/whatsapp',
    authMiddleware
);

app.use(
    '/api/dashboard',
    authMiddleware
);


// =====================================================
// ROTAS ADMINISTRATIVAS
// =====================================================

// Todas as rotas administrativas exigem autenticação
// e utilizador com role = admin.
app.use(
    '/api/admin',
    authMiddleware,
    adminMiddleware
);


// =====================================================
// RESUMO GERAL DA PLATAFORMA
// =====================================================

app.get(
    '/api/admin/summary',
    async (req, res) => {

        try {

            const summary =
                await getAdminSummary();


            return res.json({

                success: true,

                summary
            });

        } catch (error) {

            console.error(
                'Erro ao carregar resumo administrativo:',
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    'Não foi possível carregar o resumo administrativo.'
            });
        }
    }
);


// =====================================================
// TODAS AS EMPRESAS
// =====================================================

app.get(
    '/api/admin/companies',
    async (req, res) => {

        try {

            const companies =
                await getAllCompanies();


            return res.json({

                success: true,

                companies
            });

        } catch (error) {

            console.error(
                'Erro ao carregar empresas administrativas:',
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    'Não foi possível carregar as empresas.'
            });
        }
    }
);


// =====================================================
// DETALHES DE UMA EMPRESA
// =====================================================

app.get(
    '/api/admin/companies/:companyId',
    async (req, res) => {

        try {

            const {
                companyId
            } = req.params;


            const company =
                await getCompanyDetails(
                    companyId
                );


            if (!company) {

                return res.status(404).json({

                    success: false,

                    message:
                        'Empresa não encontrada.'
                });
            }


            return res.json({

                success: true,

                company
            });

        } catch (error) {

            console.error(
                'Erro ao carregar detalhes da empresa:',
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    'Não foi possível carregar os detalhes da empresa.'
            });
        }
    }
);


// =====================================================
// TODOS OS UTILIZADORES
// =====================================================

app.get(
    '/api/admin/users',
    async (req, res) => {

        try {

            const users =
                await getAllUsers();


            return res.json({

                success: true,

                users
            });

        } catch (error) {

            console.error(
                'Erro ao carregar utilizadores administrativos:',
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    'Não foi possível carregar os utilizadores.'
            });
        }
    }
);


// =====================================================
// BLOQUEAR BOT DE UMA EMPRESA
// =====================================================

app.patch(
    '/api/admin/companies/:companyId/bot/block',
    async (req, res) => {

        try {

            const {
                companyId
            } = req.params;


            const result =
                await blockCompanyBot(
                    companyId
                );


            return res.json({

                success: true,

                message:
                    'Bot da empresa bloqueado administrativamente.',

                bot:
                    result
            });

        } catch (error) {

            console.error(
                'Erro ao bloquear bot da empresa:',
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    error.message ||
                    'Não foi possível bloquear o bot da empresa.'
            });
        }
    }
);


// =====================================================
// DESBLOQUEAR BOT DE UMA EMPRESA
// =====================================================

app.patch(
    '/api/admin/companies/:companyId/bot/unblock',
    async (req, res) => {

        try {

            const {
                companyId
            } = req.params;


            const result =
                await unblockCompanyBot(
                    companyId
                );


            return res.json({

                success: true,

                message:
                    'Bot da empresa desbloqueado administrativamente.',

                bot:
                    result
            });

        } catch (error) {

            console.error(
                'Erro ao desbloquear bot da empresa:',
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    error.message ||
                    'Não foi possível desbloquear o bot da empresa.'
            });
        }
    }
);


// =====================================================
// DASHBOARD
// =====================================================

app.get(
    '/api/dashboard/summary',
    async (req, res) => {

        try {

            const summary =
                await getDashboardSummary(
                    req.companyId
                );


            return res.json({

                success: true,

                summary
            });

        } catch (error) {

            console.error(
                '❌ Erro ao carregar resumo do Dashboard:',
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    'Não foi possível carregar o resumo do Dashboard.'
            });
        }
    }
);


// =====================================================
// 4. FUNÇÃO AUXILIAR: VALIDAR DONO DA SESSÃO
// =====================================================

async function getOwnedSession(
    companyId,
    sessionName
) {

    if (
        !companyId ||
        !sessionName
    ) {
        return null;
    }


    const companySessions =
        await getSessionsByCompany(
            companyId
        );


    return companySessions.find(
        session =>
            session.session_name ===
            sessionName
    ) || null;
}


// =====================================================
// 5. LISTAR SESSÕES DA EMPRESA
// =====================================================

app.get(
    '/api/whatsapp/sessions',
    async (req, res) => {

        try {

            const companySessions =
                await getSessionsByCompany(
                    req.companyId
                );


            const sessions =
                companySessions.map(
                    dbSession => {

                        const runtimeSession =
                            getSession(
                                dbSession.session_name
                            );


                        return {

                            id:
                                dbSession.id,


                            // Número utilizado na associação
                            phone:
                                runtimeSession?.phoneNumber ||
                                dbSession.phone ||
                                null,


                            session_name:
                                dbSession.session_name,


                            // Nome amigável da conexão
                            display_name:
                                dbSession.display_name ||
                                null,


                            // Estado atual da conexão
                            status:
                                runtimeSession?.status ||
                                dbSession.status,


                            // QR Code
                            has_qr:
                                Boolean(
                                    runtimeSession?.qrImage
                                ),


                            // Código de associação por número
                            pairing_code:

                                runtimeSession?.pairingCode &&
                                runtimeSession?.pairingCodeGeneratedAt &&
                                Date.now() -
                                runtimeSession.pairingCodeGeneratedAt <
                                3 * 60 * 1000

                                    ? runtimeSession.pairingCode

                                    : null,


                            created_at:
                                dbSession.created_at
                        };
                    }
                );


            return res.json({

                success: true,

                sessions
            });

        } catch (error) {

            console.error(
                '❌ Erro ao listar sessões:',
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    'Não foi possível listar as sessões.'
            });
        }
    }
);


// =====================================================
// 6. CRIAR NOVA SESSÃO WHATSAPP
// =====================================================

app.post(
    '/api/whatsapp/sessions',
    async (req, res) => {

        try {

            const {
                phone,
                displayName
            } = req.body;


            if (
                phone !== undefined &&
                phone !== null &&
                typeof phone !== 'string'
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        'O número de telefone deve ser um texto.'
                });
            }


            if (
                displayName !== undefined &&
                displayName !== null &&
                typeof displayName !== 'string'
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        'O nome da conexão deve ser um texto.'
                });
            }


            const cleanDisplayName =
                displayName?.trim() ||
                null;


            // Gerar um nome único para a sessão
            const sessionName =
                `c_${req.companyId.replace(/-/g, '')}_` +
                randomUUID().replace(/-/g, '');


            // Registar a sessão na base de dados
            const newSession =
                await createWhatsappSession(
                    req.companyId,
                    sessionName,
                    phone || null,
                    cleanDisplayName
                );


            // Iniciar a ligação WhatsApp
            try {

                await startSession(
                    sessionName,
                    handleIncomingMessage
                );

            } catch (startError) {

                console.error(
                    '❌ Sessão registada, mas não foi possível iniciar:',
                    startError
                );


                return res.status(201).json({

                    success: true,

                    message:
                        'Sessão registada, mas a ligação não iniciou. Tente iniciar novamente.',

                    session: {

                        id:
                            newSession.id,

                        session_name:
                            sessionName,

                        display_name:
                            newSession.display_name,

                        status:
                            'disconnected',

                        has_qr:
                            false
                    }
                });
            }


            const runtimeSession =
                getSession(
                    sessionName
                );


            return res.status(201).json({

                success: true,

                message:
                    'Sessão criada e inicializada.',

                session: {

                    id:
                        newSession.id,

                    session_name:
                        sessionName,

                    display_name:
                        newSession.display_name,

                    status:
                        runtimeSession?.status ||
                        'loading',

                    has_qr:
                        Boolean(
                            runtimeSession?.qrImage
                        )
                }
            });

        } catch (error) {

            console.error(
                '❌ Erro ao criar sessão:',
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    'Não foi possível criar a sessão.'
            });
        }
    }
);


// =====================================================
// GERAR CÓDIGO DE ASSOCIAÇÃO POR NÚMERO DE TELEFONE
// =====================================================

app.post(
    '/api/whatsapp/sessions/:sessionName/pairing-code',
    async (req, res) => {

        try {

            const {
                sessionName
            } = req.params;


            const {
                phoneNumber
            } = req.body;


            // Verificar se a sessão pertence
            // à empresa autenticada
            const companySessions =
                await getSessionsByCompany(
                    req.companyId
                );


            const ownsSession =
                companySessions.some(
                    session =>
                        session.session_name ===
                        sessionName
                );


            if (!ownsSession) {

                return res.status(404).json({

                    success: false,

                    message:
                        'Sessão não encontrada.'
                });
            }


            // Verificar se a sessão está carregada
            const session =
                getSession(
                    sessionName
                );


            if (
                !session ||
                !session.client
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        'A sessão ainda não está iniciada. Tente novamente.'
                });
            }


            // Solicitar o código ao WhatsApp
            const result =
                await requestSessionPairingCode(
                    sessionName,
                    phoneNumber
                );


            // Guardar o número associado à sessão
            // no Supabase
            await updateWhatsappSessionPhone(
                req.companyId,
                sessionName,
                session.phoneNumber
            );


            return res.json({

                success: true,

                message:
                    'Código de associação gerado com sucesso.',

                code:
                    result.code
            });

        } catch (error) {

            console.error(
                '❌ Erro ao gerar código de associação:',
                error
            );


            return res.status(400).json({

                success: false,

                message:
                    error.message ||
                    'Não foi possível gerar o código.'
            });
        }
    }
);


// =====================================================
// 7. INICIAR OU REINICIAR UMA SESSÃO
// =====================================================

app.post(
    '/api/whatsapp/sessions/:sessionName/start',
    async (req, res) => {

        console.log(
    `🟣 START ROUTE RECEBIDA | session=${req.params.sessionName} | company=${req.companyId} | TIME=${Date.now()}`
);

        try {

            const {
                sessionName
            } = req.params;


            // Confirmar que a sessão pertence
            // à empresa autenticada
            const ownedSession =
                await getOwnedSession(
                    req.companyId,
                    sessionName
                );


            if (!ownedSession) {

                return res.status(404).json({

                    success: false,

                    message:
                        'Sessão não encontrada.'
                });
            }


            await updateWhatsappSessionAutoConnect(
                req.companyId,
                sessionName,
                true
            );


            const session =
                await startSession(
                    sessionName,
                    handleIncomingMessage
                );


            return res.json({

                success: true,

                message:
                    'Inicialização da sessão solicitada.',

                session: {

                    session_name:
                        sessionName,

                    status:
                        session.status,

                    has_qr:
                        Boolean(
                            session.qrImage
                        )
                }
            });

        } catch (error) {

            console.error(
                '❌ Erro ao iniciar sessão:',
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    'Não foi possível iniciar a sessão.'
            });
        }
    }
);


// =====================================================
// 8. CONSULTAR QR CODE DE UMA SESSÃO
// =====================================================

app.get(
    '/api/whatsapp/sessions/:sessionName/qr',
    async (req, res) => {

        try {

            const {
                sessionName
            } = req.params;


            const ownedSession =
                await getOwnedSession(
                    req.companyId,
                    sessionName
                );


            if (!ownedSession) {

                return res.status(404).json({

                    success: false,

                    message:
                        'Sessão não encontrada.'
                });
            }


            const session =
                getSession(
                    sessionName
                );


            if (!session) {

                return res.status(404).json({

                    success: false,

                    message:
                        'A sessão ainda não foi inicializada.'
                });
            }


            return res.json({

                success: true,

                session_name:
                    sessionName,

                status:
                    session.status,

                qr:
                    session.qrImage ||
                    null
            });

        } catch (error) {

            console.error(
                '❌ Erro ao consultar QR Code:',
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    'Não foi possível consultar o QR Code.'
            });
        }
    }
);


// =====================================================
// 9. DESLIGAR UMA SESSÃO
// =====================================================

app.post(
    '/api/whatsapp/sessions/:sessionName/stop',
    async (req, res) => {

        try {

            const {
                sessionName
            } = req.params;


            const ownedSession =
                await getOwnedSession(
                    req.companyId,
                    sessionName
                );


            if (!ownedSession) {

                return res.status(404).json({

                    success: false,

                    message:
                        'Sessão não encontrada.'
                });
            }


            await updateWhatsappSessionAutoConnect(
                req.companyId,
                sessionName,
                false
            );


            const stopped =
                await stopSession(
                    sessionName
                );


            // Atualizar a base de dados mesmo
            // se não existir na memória
            if (!stopped) {

                await updateWhatsappSessionStatus(
                    req.companyId,
                    sessionName,
                    'disconnected'
                );
            }


            return res.json({

                success: true,

                message:
                    'Sessão desligada.',

                session_name:
                    sessionName,

                status:
                    'disconnected'
            });

        } catch (error) {

            console.error(
                '❌ Erro ao desligar sessão:',
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    'Não foi possível desligar a sessão.'
            });
        }
    }
);


app.delete(
    '/api/whatsapp/sessions/:sessionName',
    async (req, res) => {
        try {
            const {
                sessionName
            } = req.params;

            const ownedSession =
                await getOwnedSession(
                    req.companyId,
                    sessionName
                );

            if (!ownedSession) {
                return res.status(404).json({
                    success: false,
                    message:
                        'Sessão não encontrada.'
                });
            }

            // 1. Destruir cliente WhatsApp
            //    e apagar credenciais LocalAuth
            await deleteSession(
                sessionName
            );

            // 2. Apagar SOMENTE o registro
            //    dessa sessão da empresa
            await deleteWhatsappSession(
                req.companyId,
                sessionName
            );

            return res.json({
                success: true,
                message:
                    'Sessão apagada com sucesso.',
                session_name:
                    sessionName
            });

        } catch (error) {
            console.error(
                '❌ Erro ao apagar sessão:',
                error
            );

            return res.status(500).json({
                success: false,
                message:
                    'Não foi possível apagar a sessão.'
            });
        }
    }
);


// =====================================================
// 10. CONSULTAR ESTADO DE UMA SESSÃO
// =====================================================

app.get(
    '/api/whatsapp/sessions/:sessionName/status',
    async (req, res) => {

        try {

            const {
                sessionName
            } = req.params;


            const ownedSession =
                await getOwnedSession(
                    req.companyId,
                    sessionName
                );


            if (!ownedSession) {

                return res.status(404).json({

                    success: false,

                    message:
                        'Sessão não encontrada.'
                });
            }


            const runtimeSession =
                getSession(
                    sessionName
                );


            return res.json({

                success: true,

                session_name:
                    sessionName,

                status:
                    runtimeSession?.status ||
                    ownedSession.status,

                has_qr:
                    Boolean(
                        runtimeSession?.qrImage
                    ),

                last_disconnect_reason:
                    runtimeSession?.lastDisconnectReason ||
                    null,

                auth_failure:
                    runtimeSession?.authFailure ||
                    null
            });

        } catch (error) {

            console.error(
                '❌ Erro ao consultar estado:',
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    'Não foi possível consultar o estado da sessão.'
            });
        }
    }
);


// =====================================================
// INICIALIZAR SESSÕES WHATSAPP
// =====================================================

async function initializeWhatsappSessions() {

    try {

        console.log(
            '\n🔄 A carregar sessões WhatsApp registadas...'
        );


        const dbSessions =
            await getAllWhatsappSessions();


        if (
            !dbSessions ||
            dbSessions.length === 0
        ) {

            console.log(
                'ℹ️ Nenhuma sessão WhatsApp registada.'
            );

            return;
        }


        const sessionsToConnect =
            dbSessions.filter(
                session =>
                    session.auto_connect === true
            );


        const sessionsToKeepDisconnected =
            dbSessions.length -
            sessionsToConnect.length;


        console.log(
            `📱 Total de sessões: ${dbSessions.length}`
        );


        console.log(
            `🟢 Sessões autorizadas para reconectar: ${sessionsToConnect.length}`
        );


        console.log(
            `🔴 Sessões que permanecerão desligadas: ${sessionsToKeepDisconnected}`
        );


        for (
            const dbSession
            of sessionsToConnect
        ) {

            try {

                console.log(
                    `🔄 A iniciar sessão: ${dbSession.session_name}`
                );


                await startSession(
                    dbSession.session_name,
                    handleIncomingMessage
                );

            } catch (error) {

                console.error(
                    `❌ Não foi possível iniciar ${dbSession.session_name}:`,
                    error.message
                );
            }
        }


        console.log(
            '✅ Processo de inicialização das sessões concluído.'
        );

    } catch (error) {

        console.error(
            '❌ Erro ao carregar sessões WhatsApp:',
            error
        );
    }
}


// =====================================================
// 12. INICIAR SERVIDOR
// =====================================================

app.listen(
    PORT,
    async () => {

        console.log(
            '\n======================================'
        );

        console.log(
            '🚀 WHATSAPP BOT SAAS'
        );

        console.log(
            `🌐 Backend disponível na porta ${PORT}`
        );

        console.log(
            '======================================\n'
        );


        //await initializeWhatsappSessions();
    }
);



// =====================================================
// 13. TRATAMENTO DE ERROS GLOBAIS
// =====================================================

process.on(
    'unhandledRejection',
    (reason) => {

        console.error(
            '❌ Erro não tratado (Promise):',
            reason
        );
    }
);


process.on(
    'uncaughtException',
    (error) => {

        console.error(
            '❌ Erro não tratado:',
            error
        );
    }
);