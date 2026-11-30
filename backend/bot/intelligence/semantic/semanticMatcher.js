const { TOPIC_SIGNALS } = require('./topicSignals');


/**
 * =========================================================
 * NORMALIZAÇÃO
 * =========================================================
 */

function normalizeText(text = '') {

    return String(text)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^\w\s-]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

}


/**
 * =========================================================
 * TOKENIZAÇÃO
 * =========================================================
 */

function tokenize(text = '') {

    return normalizeText(text)
        .split(/\s+/)
        .filter(Boolean);

}


/**
 * =========================================================
 * SEQUÊNCIA
 * =========================================================
 */

function containsSequence(tokens, sequence) {

    if (
        !sequence.length ||
        sequence.length > tokens.length
    ) {
        return false;
    }


    for (
        let i = 0;
        i <= tokens.length - sequence.length;
        i++
    ) {

        let match = true;


        for (
            let j = 0;
            j < sequence.length;
            j++
        ) {

            if (
                tokens[i + j] !==
                sequence[j]
            ) {

                match = false;

                break;
            }
        }


        if (match) {
            return true;
        }
    }


    return false;
}


/**
 * =========================================================
 * RESOLVER TÓPICO CANÔNICO
 * =========================================================
 *
 * A empresa cadastra nomes humanos:
 *
 *   Pagamento
 *   Forma de pagamento
 *   Pagamento na entrega
 *   Taxa de entrega
 *   Tempo de entrega
 *
 * O motor semântico trabalha com chaves globais:
 *
 *   pagamento
 *   pagamento_entrega
 *   taxa_entrega
 *   tempo_entrega
 *
 * Esta função faz essa ponte.
 *
 * IMPORTANTE:
 *
 * Isto NÃO conhece nenhuma empresa.
 *
 * É apenas uma resolução linguística global.
 * =========================================================
 */

function resolveTopicSignalKey(topic = '') {

    const normalizedTopic =
        normalizeText(topic);

    if (!normalizedTopic) {
        return null;
    }


    /**
     * -----------------------------------------------------
     * 1. CORRESPONDÊNCIA DIRETA
     * -----------------------------------------------------
     *
     * Ex:
     *
     * "Taxa de entrega"
     *
     * =>
     *
     * "taxa_de_entrega"
     *
     * Se existir exatamente a chave correspondente,
     * usamos a própria chave.
     */

    const directKey =
        normalizedTopic
            .replace(/\s+/g, '_');


    if (
        Object.prototype.hasOwnProperty.call(
            TOPIC_SIGNALS,
            directKey
        )
    ) {

        return directKey;
    }


    /**
     * -----------------------------------------------------
     * 2. CORRESPONDÊNCIA POR TOKENS
     * -----------------------------------------------------
     *
     * Ex:
     *
     * "Pagamento na entrega"
     *
     * tokens:
     *
     * pagamento
     * entrega
     *
     * chave:
     *
     * pagamento_entrega
     *
     * O token "na" não importa.
     *
     * Outro exemplo:
     *
     * "Forma de pagamento"
     *
     * =>
     *
     * pagamento
     *
     * -----------------------------------------------------
     */

    const topicTokens =
        normalizedTopic
            .split(/\s+/)
            .filter(Boolean);


    if (!topicTokens.length) {
        return null;
    }


    let bestMatch = null;


    for (
        const key
        of Object.keys(TOPIC_SIGNALS)
    ) {

        const keyTokens =
            key
                .split('_')
                .filter(Boolean);


        if (!keyTokens.length) {
            continue;
        }


        /**
         * Todos os tokens da chave precisam aparecer
         * no nome cadastrado.
         */

        const allTokensPresent =
            keyTokens.every(
                keyToken =>
                    topicTokens.includes(
                        keyToken
                    )
            );


        if (!allTokensPresent) {
            continue;
        }


        /**
         * Quanto mais tokens da chave forem cobertos,
         * mais específico é o tópico.
         */

        const coverage =
            keyTokens.length /
            topicTokens.length;


        const score =
            (keyTokens.length * 100) +
            coverage;


        if (
            !bestMatch ||
            score > bestMatch.score
        ) {

            bestMatch = {
                key,
                score
            };
        }
    }


    return bestMatch
        ? bestMatch.key
        : null;
}


/**
 * =========================================================
 * MATCH SEMÂNTICO
 * =========================================================
 */

function matchSemanticTopic({
    topic,
    text = '',
    textTokens = [],
    normalizedTopic = ''
}) {

    /**
     * -----------------------------------------------------
     * RESOLVER CHAVE SEMÂNTICA
     * -----------------------------------------------------
     */

    const topicKey =
        resolveTopicSignalKey(topic);


    const signals =
        topicKey
            ? TOPIC_SIGNALS[topicKey]
            : null;


    /**
     * Se o nome da empresa não corresponde a nenhum
     * tópico semântico conhecido, não forçamos semântica.
     *
     * O knowledgeEngine ainda possui a comparação
     * dinâmica por tokens.
     */

    if (!signals) {

        return {
            matched: false,
            confidence: 0,
            reason: null,
            evidence: [],
            topicKey: null
        };
    }


    const normalizedText =
        normalizeText(text);


    const tokens =
        Array.isArray(textTokens) &&
        textTokens.length

            ? textTokens.map(
                  token =>
                      normalizeText(token)
              )

            : tokenize(
                  normalizedText
              );


    const directSignals =
        (signals.directSignals || [])
            .map(normalizeText);


    const actionSignals =
        (signals.actionSignals || [])
            .map(normalizeText);


    const objectSignals =
        (signals.objectSignals || [])
            .map(normalizeText);


    const evidence = [];

    let score = 0;


    /**
     * -----------------------------------------------------
     * SINAIS DIRETOS
     * -----------------------------------------------------
     */

    for (
        const signal
        of directSignals
    ) {

        if (
            tokens.includes(signal)
        ) {

            score += 0.55;


            evidence.push({

                type: 'direct',

                signal,

                weight: 0.55

            });
        }
    }


    /**
     * -----------------------------------------------------
     * SINAIS DE AÇÃO
     * -----------------------------------------------------
     */

    for (
        const signal
        of actionSignals
    ) {

        if (
            tokens.includes(signal)
        ) {

            score += 0.18;


            evidence.push({

                type: 'action',

                signal,

                weight: 0.18

            });
        }
    }


    /**
     * -----------------------------------------------------
     * SINAIS DE OBJETO
     * -----------------------------------------------------
     */

    for (
        const signal
        of objectSignals
    ) {

        if (
            tokens.includes(signal)
        ) {

            score += 0.12;


            evidence.push({

                type: 'object',

                signal,

                weight: 0.12

            });
        }
    }


    /**
     * -----------------------------------------------------
     * PADRÕES DE PERGUNTA
     * -----------------------------------------------------
     */

    for (
        const pattern
        of signals.questionPatterns || []
    ) {

        const normalizedPattern =
            pattern.map(
                normalizeText
            );


        if (
            containsSequence(
                tokens,
                normalizedPattern
            )
        ) {

            score += 0.35;


            evidence.push({

                type:
                    'question_pattern',

                signal:
                    normalizedPattern.join(
                        ' '
                    ),

                weight: 0.35

            });
        }
    }


    /**
     * -----------------------------------------------------
     * CONTEXTO AÇÃO + OBJETO
     * -----------------------------------------------------
     */

    const hasAction =
        actionSignals.some(
            signal =>
                tokens.includes(signal)
        );


    const hasObject =
        objectSignals.some(
            signal =>
                tokens.includes(signal)
        );


    if (
        hasAction &&
        hasObject
    ) {

        score += 0.10;


        evidence.push({

            type: 'context',

            signal:
                'action+object',

            weight: 0.10

        });
    }


    const confidence =
        Math.min(
            score,
            1
        );


    /**
     * -----------------------------------------------------
     * EVIDÊNCIA FORTE
     * -----------------------------------------------------
     */

    const hasStrongEvidence =
        evidence.some(
            item =>
                item.type === 'direct'
        ) ||

        evidence.some(
            item =>
                item.type ===
                'question_pattern'
        ) ||

        (
            hasAction &&
            hasObject
        );


    if (
        !hasStrongEvidence ||
        confidence < 0.45
    ) {

        return {

            matched: false,

            confidence: 0,

            reason: null,

            evidence: [],

            topicKey

        };
    }


    /**
     * -----------------------------------------------------
     * RETORNO
     * -----------------------------------------------------
     */

    return {

        matched: true,

        confidence:
            Number(
                confidence.toFixed(3)
            ),

        reason:
            'semantic_topic',

        /**
         * Nome original da informação permanece
         * preservado pelo knowledgeEngine.
         */

        topic:
            normalizedTopic ||
            topic,

        /**
         * Chave global utilizada pelo matcher.
         */

        topicKey,

        evidence

    };
}


/**
 * =========================================================
 * EXPORTAÇÕES
 * =========================================================
 */

module.exports = {

    matchSemanticTopic,

    resolveTopicSignalKey,

    normalizeText,

    tokenize

};