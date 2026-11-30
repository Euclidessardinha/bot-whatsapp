'use strict';

/**
 * =========================================================
 * LINGUISTIC VARIATIONS
 * =========================================================
 *
 * Responsabilidade:
 * Detectar diferentes formas linguísticas usadas pelo
 * cliente para se referir ao mesmo tópico.
 *
 * Este módulo trabalha apenas com linguagem.
 *
 * NÃO conhece:
 * - empresas
 * - companyId
 * - endereços reais
 * - telefones reais
 * - horários reais
 * - dados de nenhum tenant
 *
 * Fluxo:
 *
 * mensagem do cliente
 *        ↓
 * variação linguística
 *        ↓
 * tópico normalizado
 *
 * Exemplo:
 *
 * "que horas vocês funcionam?"
 *        ↓
 * horario
 *
 * "onde vocês estão?"
 *        ↓
 * localizacao
 * =========================================================
 */


/**
 * =========================================================
 * VARIAÇÕES POR TÓPICO
 * =========================================================
 *
 * Cada chave representa um tópico normalizado.
 *
 * Os padrões representam diferentes maneiras pelas quais
 * um cliente pode perguntar pelo mesmo assunto.
 *
 * O tópico só será considerado se estiver presente em
 * availableTopics da empresa ativa.
 * =========================================================
 */

const LINGUISTIC_VARIATIONS = {

    horario: [

        /\bqual\s+(?:e|é)\s+o\s+hor[aá]rio\b/i,

        /\bque\s+horas?\s+(?:voc[eê]s\s+)?funcionam\b/i,

        /\bque\s+horas?\s+(?:voc[eê]s\s+)?abrem\b/i,

        /\bque\s+horas?\s+(?:voc[eê]s\s+)?fecham\b/i,

        /\bat[eé]\s+que\s+horas?\s+(?:voc[eê]s\s+)?(?:funcionam|ficam\s+abertos?)\b/i,

        /\bhor[aá]rio\s+de\s+funcionamento\b/i

    ],


    localizacao: [

        /\bonde\s+(?:voc[eê]s\s+)?ficam\b/i,

        /\bonde\s+(?:voc[eê]s\s+)?est[aã]o\b/i,

        /\bqual\s+(?:e|é)\s+a\s+localiza[cç][aã]o\b/i,

        /\bqual\s+(?:e|é)?\s*o\s+endere[cç]o\b/i,

        /\bcomo\s+chego\s+(?:a[ií]|a\s+voc[eê]s)\b/i

    ],


    telefone: [

        /\bqual\s+(?:e|é)\s+o\s+telefone\b/i,

        /\bqual\s+(?:e|é)\s+o\s+n[uú]mero\b/i,

        /\bqual\s+o\s+n[uú]mero\s+(?:de\s+)?contato\b/i,

        /\bposso\s+ligar\s+para\s+voc[eê]s\b/i,

        /\bcomo\s+posso\s+contactar\s+voc[eê]s\b/i,

        /\bcomo\s+posso\s+entrar\s+em\s+contato\s+com\s+voc[eê]s\b/i

    ]

};


/**
 * =========================================================
 * DETECTOR
 * =========================================================
 *
 * Detecta uma variação linguística para um dos tópicos
 * disponíveis para a empresa.
 *
 * Recebe:
 *
 * - text:
 *   mensagem original enviada pelo cliente
 *
 * - availableTopics:
 *   tópicos realmente disponíveis para a empresa ativa
 *
 * Retorna:
 *
 * {
 *     topic: 'horario',
 *     confidence: 0.95
 * }
 *
 * ou:
 *
 * null
 *
 * quando nenhuma variação é reconhecida.
 * =========================================================
 */

function detectLinguisticVariation(text, availableTopics = []) {

    if (typeof text !== 'string' || !text.trim()) {
        return null;
    }

    if (!Array.isArray(availableTopics)) {
        return null;
    }

    for (const topic of availableTopics) {

        if (typeof topic !== 'string' || !topic.trim()) {
            continue;
        }

        const normalizedTopic = topic
            .trim()
            .toLowerCase();

        const patterns = LINGUISTIC_VARIATIONS[normalizedTopic];

        if (!Array.isArray(patterns)) {
            continue;
        }

        const matched = patterns.some(pattern => pattern.test(text));

        if (!matched) {
            continue;
        }

        return {
            topic,
            confidence: 0.95
        };
    }

    return null;
}


/**
 * =========================================================
 * EXPORTS
 * =========================================================
 */

module.exports = {
    detectLinguisticVariation
};