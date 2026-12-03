'use strict';

/**
 * =========================================================
 * AMBIGUITY ENGINE
 * =========================================================
 *
 * Responsabilidade:
 * Determinar se uma mensagem possui informação suficiente
 * para continuar o fluxo conversacional.
 *
 * IMPORTANTE:
 *
 * - Não consulta Supabase.
 * - Não resolve produtos.
 * - Não conhece companyId.
 * - Não envia mensagens.
 * - Não duplica getProductCandidates().
 *
 * productService:
 *   encontra e pontua candidatos.
 *
 * knowledgeEngine:
 *   interpreta a mensagem e produz entities/actions.
 *
 * ambiguityEngine:
 *   decide se o resultado está suficientemente
 *   determinado para continuar.
 * =========================================================
 */


/**
 * =========================================================
 * TIPOS DE RESULTADO
 * =========================================================
 */

const AMBIGUITY_TYPES = Object.freeze({

    CLEAR:
        'clear',

    AMBIGUOUS_PRODUCT:
        'ambiguous_product',

    MISSING_PRODUCT_TARGET:
        'missing_product_target',

    AMBIGUOUS_CART_TARGET:
        'ambiguous_cart_target'

});


/**
 * =========================================================
 * NORMALIZAR CANDIDATOS
 * =========================================================
 *
 * Recebe candidatos já produzidos pelo productService.
 *
 * Não recalcula score.
 */

function normalizeCandidates(
    candidates
) {

    if (
        !Array.isArray(candidates)
    ) {

        return [];
    }


    return candidates
        .filter(
            candidate =>
                candidate &&
                candidate.product
        )
        .map(
            candidate => ({

                ...candidate,

                score:
                    Number(
                        candidate.score
                    ) || 0,

                confidence:
                    Number(
                        candidate.confidence
                    ) || 0

            })
        )
        .sort(
            (a, b) =>
                b.score -
                a.score
        );
}


/**
 * =========================================================
 * AMBIGUIDADE DE PRODUTO
 * =========================================================
 *
 * Regra definida no projeto:
 *
 * best < 95
 * E
 * delta < 5
 *
 * Nesse caso não escolhemos arbitrariamente.
 */

function detectProductAmbiguity(
    candidates
) {

    const normalized =
        normalizeCandidates(
            candidates
        );


    if (
        normalized.length === 0
    ) {

        return null;
    }


    if (
        normalized.length === 1
    ) {

        return {

            type:
                AMBIGUITY_TYPES.CLEAR,

            candidate:
                normalized[0],

            candidates:
                normalized

        };
    }


    const best =
        normalized[0];

    const second =
        normalized[1];


    const delta =
        best.score -
        second.score;


    /**
     * Regra do projeto:
     *
     * best < 95
     * E
     * delta < 5
     */

    if (
        best.score < 95 &&
        delta < 5
    ) {

        return {

            type:
                AMBIGUITY_TYPES.AMBIGUOUS_PRODUCT,

            candidate:
                null,

            candidates:
                normalized,

            bestScore:
                best.score,

            secondScore:
                second.score,

            delta

        };
    }


    /**
     * Melhor candidato suficientemente
     * diferenciado.
     */

    return {

        type:
            AMBIGUITY_TYPES.CLEAR,

        candidate:
            best,

        candidates:
            normalized,

        bestScore:
            best.score,

        secondScore:
            second.score,

        delta

    };
}


/**
 * =========================================================
 * ALVO DE PRODUTO AUSENTE
 * =========================================================
 *
 * Reservado para casos como:
 *
 * "quero 2"
 *
 * quando a intenção exigir um produto mas nenhum
 * alvo puder ser determinado.
 *
 * Nesta primeira versão a função apenas fornece
 * o ponto central para essa decisão.
 */

function detectMissingProductTarget(
    entities = {},
    actions = []
) {

    const hasProductCandidate =
        !!entities.productCandidate;


    const hasProductCandidates =
        Array.isArray(
            entities.productCandidates
        ) &&
        entities.productCandidates.length > 0;


        const hasAddProductAction =
        Array.isArray(actions) &&
        actions.some(
            action =>
                action &&
                action.type === 'add_product'
        );


    const rawQuantity =
    entities.quantity;

const hasQuantity =
    rawQuantity !== null &&
    rawQuantity !== undefined &&
    rawQuantity !== '' &&
    Number.isFinite(
        Number(rawQuantity)
    );


    if (
        !hasAddProductAction &&
        !hasQuantity
    ) {

        return null;
    }

    if (
        hasProductCandidate ||
        hasProductCandidates
    ) {

        return null;
    }


    return {

        type:
            AMBIGUITY_TYPES.MISSING_PRODUCT_TARGET,

        candidate:
            null,

        candidates:
            []

    };
}


/**
 * =========================================================
 * ALVO AMBÍGUO NO CARRINHO
 * =========================================================
 *
 * Reservado para situações como:
 *
 * "muda para 2"
 * "remove esse"
 * "troca aquele"
 *
 * quando houver mais de um item possível.
 */

function detectCartTargetAmbiguity(
    cartCandidates
) {

    if (
        !Array.isArray(
            cartCandidates
        )
    ) {

        return null;
    }


    if (
        cartCandidates.length <= 1
    ) {

        return null;
    }


    return {

        type:
            AMBIGUITY_TYPES.AMBIGUOUS_CART_TARGET,

        candidate:
            null,

        candidates:
            cartCandidates

    };
}


/**
 * =========================================================
 * ANALISAR AMBIGUIDADE
 * =========================================================
 */

function analyzeAmbiguity(
    {
        entities = {},
        actions = [],
        cartCandidates = []
    } = {}
) {

    /**
     * -----------------------------------------------------
     * 1. CANDIDATOS DE PRODUTO
     * -----------------------------------------------------
     */

    const productResult =
        detectProductAmbiguity(
            entities.productCandidates
        );


    if (
        productResult &&
        productResult.type ===
            AMBIGUITY_TYPES.AMBIGUOUS_PRODUCT
    ) {

        return productResult;
    }


        /**
     * -----------------------------------------------------
     * 2. PRODUTO NÃO DETERMINADO
     * -----------------------------------------------------
     */

    const missingProductResult =
        detectMissingProductTarget(
            entities,
            actions
        );


    if (
        missingProductResult
    ) {

        return missingProductResult;
    }


    /**
     * -----------------------------------------------------
     * 2. ALVO DO CARRINHO
     * -----------------------------------------------------
     */

    const cartResult =
        detectCartTargetAmbiguity(
            cartCandidates
        );


    if (
        cartResult
    ) {

        return cartResult;
    }


    /**
     * -----------------------------------------------------
     * 3. RESULTADO CLARO
     * -----------------------------------------------------
     */

    if (
        productResult
    ) {

        return productResult;
    }


    /**
     * -----------------------------------------------------
     * 4. NENHUMA AMBIGUIDADE DETERMINADA
     * -----------------------------------------------------
     */

    return {

        type:
            AMBIGUITY_TYPES.CLEAR,

        candidate:
            entities.productCandidate ||
            null,

        candidates:
            Array.isArray(
                entities.productCandidates
            )
                ? entities.productCandidates
                : []

    };
}


/**
 * =========================================================
 * EXPORTS
 * =========================================================
 */

module.exports = {

    AMBIGUITY_TYPES,

    analyzeAmbiguity,

    detectProductAmbiguity,

    detectMissingProductTarget,

    detectCartTargetAmbiguity

};