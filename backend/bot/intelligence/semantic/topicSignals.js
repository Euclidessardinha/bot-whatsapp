/**
 * ============================================================
 * TOPIC SIGNALS
 * ============================================================
 *
 * Biblioteca linguística global da inteligência semântica.
 *
 * IMPORTANTE:
 * - NÃO contém empresas.
 * - NÃO contém companyId.
 * - NÃO contém produtos específicos de uma empresa.
 * - NÃO contém preços.
 * - NÃO contém dados do tenant.
 * - NÃO consulta banco de dados.
 *
 * Este arquivo descreve apenas COMO as pessoas costumam
 * perguntar sobre determinados assuntos.
 *
 * A resolução do conteúdo real pertence ao restante do sistema.
 *
 * Exemplo:
 *
 * Cliente:
 *   "Como posso pagar?"
 *
 * Intelligence:
 *   topic = pagamento
 *
 * Depois:
 *   company knowledge -> "Aceitamos M-Pesa..."
 *
 * ============================================================
 */

const TOPIC_SIGNALS = {

    // ========================================================
    // 1. PAGAMENTO
    // ========================================================

    pagamento: {
        directSignals: [
            'pagamento',
            'pagamentos',
            'pagar',
            'pago',
            'paga',
            'pagam',
            'pagarei',
            'pagasse',
            'pagamento'
        ],

        actionSignals: [
            'aceitam',
            'aceita',
            'aceitar',
            'posso',
            'consigo',
            'usar',
            'utilizar',
            'fazer',
            'efetuar',
            'realizar',
            'pagar'
        ],

        objectSignals: [
            'dinheiro',
            'mpesa',
            'emola',
            'cartao',
            'visa',
            'mastercard',
            'transferencia',
            'transferência',
            'numerario',
            'numerário',
            'cash',
            'terminal',
            'pos',
            'conta',
            'banco'
        ],

        questionPatterns: [
            ['como', 'pagar'],
            ['como', 'posso', 'pagar'],
            ['como', 'consigo', 'pagar'],
            ['qual', 'a', 'forma', 'de', 'pagar'],
            ['qual', 'a', 'forma', 'de', 'pagamento'],
            ['quais', 'as', 'formas', 'de', 'pagamento'],
            ['que', 'formas', 'de', 'pagamento'],
            ['que', 'forma', 'de', 'pagamento'],
            ['como', 'faço', 'o', 'pagamento'],
            ['como', 'fazer', 'o', 'pagamento'],
            ['posso', 'pagar', 'em', 'dinheiro'],
            ['posso', 'pagar', 'com', 'cartao'],
            ['posso', 'pagar', 'por', 'mpesa'],
            ['posso', 'pagar', 'por', 'emola'],
            ['aceitam', 'mpesa'],
            ['aceitam', 'emola'],
            ['aceitam', 'cartao'],
            ['aceitam', 'dinheiro'],
            ['aceitam', 'transferencia']
        ]
    },


    // ========================================================
    // 2. ENTREGA
    // ========================================================

    entrega: {
        directSignals: [
            'entrega',
            'entregar',
            'entregam',
            'entregas',
            'delivery',
            'enviar',
            'envio',
            'entregador',
            'estafeta'
        ],

        actionSignals: [
            'levar',
            'levam',
            'mandar',
            'mandam',
            'receber',
            'recebo',
            'entregar',
            'enviar',
            'enviam',
            'transportar',
            'transportam'
        ],

        objectSignals: [
            'casa',
            'local',
            'endereco',
            'domicilio',
            'bairro',
            'zona',
            'morada',
            'porta',
            'destino',
            'localizacao'
        ],

        questionPatterns: [
            ['fazem', 'entrega'],
            ['tem', 'entrega'],
            ['têm', 'entrega'],
            ['fazem', 'delivery'],
            ['tem', 'delivery'],
            ['entregam', 'em', 'casa'],
            ['entregam', 'a', 'domicilio'],
            ['entregam', 'aqui'],
            ['entregam', 'nesta', 'zona'],
            ['como', 'funciona', 'a', 'entrega'],
            ['como', 'funciona', 'o', 'delivery'],
            ['como', 'receber', 'a', 'entrega'],
            ['posso', 'receber', 'em', 'casa'],
            ['fazem', 'entrega', 'em', 'casa']
        ]
    },


    // ========================================================
    // 3. HORÁRIO
    // ========================================================

    horario: {
        directSignals: [
            'horario',
            'horarios',
            'horas',
            'funcionamento',
            'aberto',
            'abertos',
            'fechado',
            'fechados',
            'abre',
            'abrem',
            'fecha',
            'fecham'
        ],

        actionSignals: [
            'atendem',
            'atendimento',
            'abrir',
            'abertura',
            'fechar',
            'fecho',
            'funciona',
            'funcionam',
            'trabalham'
        ],

        objectSignals: [
            'manha',
            'tarde',
            'noite',
            'madrugada',
            'segunda',
            'terca',
            'quarta',
            'quinta',
            'sexta',
            'sabado',
            'domingo',
            'feriado',
            'semana',
            'fim'
        ],

        questionPatterns: [
            ['que', 'horas'],
            ['que', 'hora'],
            ['a', 'que', 'horas'],
            ['qual', 'o', 'horario'],
            ['qual', 'o', 'horario', 'de', 'funcionamento'],
            ['quais', 'os', 'horarios'],
            ['quais', 'as', 'horas'],
            ['quando', 'atendem'],
            ['quando', 'funcionam'],
            ['que', 'dias', 'funcionam'],
            ['que', 'dias', 'atendem'],
            ['estao', 'abertos'],
            ['estão', 'abertos'],
            ['estao', 'abertas'],
            ['estão', 'abertas'],
            ['estao', 'aberto'],
            ['abrem', 'a', 'que', 'horas'],
            ['fecham', 'a', 'que', 'horas'],
            ['funcionam', 'domingo'],
            ['abrem', 'domingo'],
            ['abrem', 'sabado'],
            ['funcionam', 'sabado']
        ]
    },


    // ========================================================
    // 4. ÁREA DE ATUAÇÃO
    // ========================================================

    area_atuacao: {
        directSignals: [
            'area',
            'atuacao',
            'zona',
            'regiao',
            'cidade',
            'provincia',
            'distrito',
            'localidade'
        ],

        actionSignals: [
            'atendem',
            'trabalham',
            'atuam',
            'prestam',
            'operam',
            'abrangem',
            'cobrem',
            'servem'
        ],

        objectSignals: [
            'bairro',
            'cidade',
            'provincia',
            'distrito',
            'zona',
            'regiao',
            'localidade',
            'municipio',
            'maputo',
            'sofala',
            'beira',
            'matola'
        ],

        questionPatterns: [
            ['onde', 'atendem'],
            ['onde', 'trabalham'],
            ['onde', 'atuam'],
            ['onde', 'operam'],
            ['em', 'que', 'zona'],
            ['em', 'que', 'regiao'],
            ['em', 'que', 'cidade'],
            ['em', 'que', 'bairro'],
            ['em', 'que', 'provincia'],
            ['em', 'que', 'distrito'],
            ['qual', 'a', 'area', 'de', 'atuacao'],
            ['qual', 'a', 'zona', 'de', 'atuacao'],
            ['que', 'zonas', 'atendem'],
            ['que', 'bairros', 'atendem'],
            ['que', 'cidades', 'atendem'],
            ['atendem', 'nesta', 'zona'],
            ['atendem', 'nesta', 'cidade'],
            ['atendem', 'neste', 'bairro']
        ]
    },


    // ========================================================
    // 5. LOCALIZAÇÃO
    // ========================================================

    localizacao: {
        directSignals: [
            'localizacao',
            'endereco',
            'morada',
            'local',
            'rua',
            'avenida',
            'bairro',
            'mapa',
            'coordenadas'
        ],

        actionSignals: [
            'encontrar',
            'localizar',
            'chegar',
            'ir',
            'visitar',
            'ficam',
            'fica',
            'situam',
            'situado'
        ],

        objectSignals: [
            'cidade',
            'bairro',
            'rua',
            'avenida',
            'numero',
            'porta',
            'referencia',
            'ponto',
            'mapa'
        ],

        questionPatterns: [
            ['onde', 'fica'],
            ['onde', 'ficam'],
            ['onde', 'estao'],
            ['onde', 'estão'],
            ['qual', 'o', 'endereco'],
            ['qual', 'a', 'morada'],
            ['qual', 'a', 'localizacao'],
            ['qual', 'o', 'local'],
            ['como', 'chegar'],
            ['como', 'chego'],
            ['onde', 'posso', 'encontrar'],
            ['onde', 'vosso', 'local'],
            ['onde', 'fica', 'a', 'loja'],
            ['onde', 'fica', 'o', 'restaurante']
        ]
    },


    // ========================================================
    // 6. CONTACTO
    // ========================================================

    contacto: {
        directSignals: [
            'contacto',
            'contato',
            'telefone',
            'telemovel',
            'celular',
            'whatsapp',
            'email',
            'correio'
        ],

        actionSignals: [
            'ligar',
            'contactar',
            'contatar',
            'telefonar',
            'mandar',
            'enviar',
            'chamar',
            'falar'
        ],

        objectSignals: [
            'numero',
            'telefone',
            'whatsapp',
            'email',
            'linha',
            'atendimento'
        ],

        questionPatterns: [
            ['qual', 'o', 'contacto'],
            ['qual', 'o', 'contato'],
            ['qual', 'o', 'numero'],
            ['qual', 'o', 'telefone'],
            ['qual', 'o', 'whatsapp'],
            ['qual', 'o', 'email'],
            ['como', 'contactar'],
            ['como', 'contatar'],
            ['como', 'posso', 'contactar'],
            ['como', 'posso', 'contatar'],
            ['posso', 'ligar'],
            ['tem', 'whatsapp'],
            ['tem', 'numero', 'de', 'telefone']
        ]
    },


    // ========================================================
    // 7. MENU / CATÁLOGO
    // ========================================================

    menu: {
        directSignals: [
            'menu',
            'cardapio',
            'catalogo',
            'catalog',
            'lista',
            'produtos',
            'pratos',
            'comidas',
            'opcoes',
            'oferta'
        ],

        actionSignals: [
            'ver',
            'mostrar',
            'consultar',
            'conhecer',
            'escolher',
            'enviar',
            'mandar',
            'apresentar'
        ],

        objectSignals: [
            'comida',
            'prato',
            'produto',
            'hamburguer',
            'pizza',
            'bebida',
            'sobremesa',
            'acompanhamento'
        ],

        questionPatterns: [
            ['qual', 'o', 'menu'],
            ['qual', 'o', 'cardapio'],
            ['qual', 'o', 'catalogo'],
            ['podem', 'mostrar', 'o', 'menu'],
            ['pode', 'mostrar', 'o', 'menu'],
            ['manda', 'o', 'menu'],
            ['mandem', 'o', 'menu'],
            ['quero', 'ver', 'o', 'menu'],
            ['quero', 'ver', 'o', 'cardapio'],
            ['o', 'que', 'tem', 'no', 'menu'],
            ['o', 'que', 'vendem'],
            ['o', 'que', 'tem', 'para', 'vender']
        ]
    },


    // ========================================================
    // 8. PREÇO
    // ========================================================

    preco: {
        directSignals: [
            'preco',
            'precos',
            'valor',
            'valores',
            'custo',
            'custos',
            'preco',
            'precos'
        ],

        actionSignals: [
            'custa',
            'custam',
            'cobram',
            'cobrar',
            'pagar',
            'saber',
            'informar'
        ],

        objectSignals: [
            'metical',
            'meticais',
            'mt',
            'dinheiro',
            'valor',
            'preco'
        ],

        questionPatterns: [
            ['quanto', 'custa'],
            ['quanto', 'custam'],
            ['quanto', 'é'],
            ['quanto', 'e'],
            ['qual', 'o', 'preco'],
            ['qual', 'o', 'valor'],
            ['qual', 'o', 'custo'],
            ['quanto', 'vou', 'pagar'],
            ['quanto', 'tenho', 'de', 'pagar'],
            ['quanto', 'fica'],
            ['quanto', 'sai'],
            ['qual', 'o', 'valor', 'de'],
            ['qual', 'o', 'preco', 'de']
        ]
    },


    // ========================================================
    // 9. PROMOÇÕES
    // ========================================================

    promocao: {
        directSignals: [
            'promocao',
            'promocoes',
            'desconto',
            'descontos',
            'oferta',
            'ofertas',
            'campanha',
            'campanhas',
            'especial',
            'especiais'
        ],

        actionSignals: [
            'oferecem',
            'oferece',
            'promovem',
            'descontam',
            'baixam',
            'reduzem',
            'ganhar',
            'aproveitar'
        ],

        objectSignals: [
            'cupao',
            'cupom',
            'codigo',
            'voucher',
            'bonus',
            'oferta'
        ],

        questionPatterns: [
            ['tem', 'promocao'],
            ['tem', 'promocoes'],
            ['tem', 'desconto'],
            ['tem', 'descontos'],
            ['tem', 'alguma', 'promocao'],
            ['tem', 'alguma', 'oferta'],
            ['quais', 'as', 'promocoes'],
            ['quais', 'os', 'descontos'],
            ['estao', 'com', 'promocao'],
            ['estão', 'com', 'promocao'],
            ['tem', 'alguma', 'oferta', 'hoje']
        ]
    },


    // ========================================================
    // 10. DISPONIBILIDADE
    // ========================================================

    disponibilidade: {
        directSignals: [
            'disponivel',
            'disponiveis',
            'disponibilidade',
            'stock',
            'estoque',
            'existencia',
            'existente'
        ],

        actionSignals: [
            'tem',
            'tern',
            'possui',
            'possuem',
            'existe',
            'existem',
            'disponibilizam',
            'vendem'
        ],

        objectSignals: [
            'produto',
            'item',
            'prato',
            'tamanho',
            'opcao',
            'opcoes'
        ],

        questionPatterns: [
            ['tem', 'disponivel'],
            ['esta', 'disponivel'],
            ['está', 'disponivel'],
            ['ainda', 'tem'],
            ['ainda', 'esta', 'disponivel'],
            ['ainda', 'está', 'disponivel'],
            ['tem', 'em', 'stock'],
            ['tem', 'em', 'estoque'],
            ['quando', 'volta', 'a', 'ter'],
            ['quando', 'fica', 'disponivel']
        ]
    },


    // ========================================================
    // 11. PEDIDO / ENCOMENDA
    // ========================================================

    pedido: {
        directSignals: [
            'pedido',
            'pedidos',
            'encomenda',
            'encomendas',
            'comprar',
            'compra',
            'compras'
        ],

        actionSignals: [
            'pedir',
            'encomendar',
            'comprar',
            'fazer',
            'criar',
            'realizar',
            'enviar',
            'mandar'
        ],

        objectSignals: [
            'produto',
            'item',
            'prato',
            'comida',
            'pedido',
            'encomenda'
        ],

        questionPatterns: [
            ['como', 'fazer', 'um', 'pedido'],
            ['como', 'fazer', 'uma', 'encomenda'],
            ['como', 'posso', 'pedir'],
            ['como', 'posso', 'encomendar'],
            ['quero', 'fazer', 'um', 'pedido'],
            ['quero', 'fazer', 'uma', 'encomenda'],
            ['como', 'comprar'],
            ['como', 'encomendar'],
            ['posso', 'fazer', 'um', 'pedido'],
            ['posso', 'fazer', 'uma', 'encomenda']
        ]
    },


    // ========================================================
    // 12. ESTADO DO PEDIDO
    // ========================================================

    estado_pedido: {
        directSignals: [
            'estado',
            'status',
            'situacao',
            'situacao',
            'andamento',
            'rastreamento',
            'tracking'
        ],

        actionSignals: [
            'acompanhar',
            'consultar',
            'verificar',
            'saber',
            'rastrear',
            'seguir',
            'localizar'
        ],

        objectSignals: [
            'pedido',
            'encomenda',
            'entrega',
            'codigo',
            'numero'
        ],

        questionPatterns: [
            ['onde', 'esta', 'o', 'meu', 'pedido'],
            ['onde', 'está', 'o', 'meu', 'pedido'],
            ['como', 'esta', 'o', 'meu', 'pedido'],
            ['como', 'está', 'o', 'meu', 'pedido'],
            ['qual', 'o', 'estado', 'do', 'pedido'],
            ['qual', 'o', 'status', 'do', 'pedido'],
            ['qual', 'a', 'situacao', 'do', 'pedido'],
            ['como', 'acompanhar', 'o', 'pedido'],
            ['como', 'rastrear', 'o', 'pedido'],
            ['quero', 'acompanhar', 'o', 'pedido']
        ]
    },


    // ========================================================
    // 13. CANCELAMENTO
    // ========================================================

    cancelamento: {
        directSignals: [
            'cancelar',
            'cancelamento',
            'cancelado',
            'cancelada',
            'cancelados',
            'canceladas'
        ],

        actionSignals: [
            'cancelar',
            'anular',
            'desistir',
            'remover',
            'parar',
            'interromper'
        ],

        objectSignals: [
            'pedido',
            'encomenda',
            'compra',
            'item'
        ],

        questionPatterns: [
            ['posso', 'cancelar', 'o', 'pedido'],
            ['como', 'cancelar', 'o', 'pedido'],
            ['quero', 'cancelar', 'o', 'pedido'],
            ['posso', 'cancelar', 'a', 'encomenda'],
            ['como', 'cancelar', 'a', 'encomenda'],
            ['quero', 'cancelar', 'a', 'encomenda'],
            ['posso', 'anular', 'o', 'pedido']
        ]
    },


    // ========================================================
    // 14. ALTERAÇÃO DO PEDIDO
    // ========================================================

    alterar_pedido: {
        directSignals: [
            'alterar',
            'alteracao',
            'alterações',
            'mudar',
            'mudanca',
            'modificar',
            'modificacao',
            'editar'
        ],

        actionSignals: [
            'mudar',
            'trocar',
            'alterar',
            'modificar',
            'editar',
            'acrescentar',
            'retirar',
            'remover'
        ],

        objectSignals: [
            'pedido',
            'encomenda',
            'item',
            'produto',
            'quantidade'
        ],

        questionPatterns: [
            ['posso', 'alterar', 'o', 'pedido'],
            ['posso', 'mudar', 'o', 'pedido'],
            ['posso', 'modificar', 'o', 'pedido'],
            ['como', 'alterar', 'o', 'pedido'],
            ['quero', 'alterar', 'o', 'pedido'],
            ['posso', 'trocar', 'um', 'item'],
            ['posso', 'adicionar', 'um', 'item'],
            ['posso', 'remover', 'um', 'item']
        ]
    },


    // ========================================================
    // 15. CONFIRMAÇÃO
    // ========================================================

    confirmacao: {
        directSignals: [
            'confirmacao',
            'confirmar',
            'confirmado',
            'confirmada',
            'confirma',
            'confirmado'
        ],

        actionSignals: [
            'confirmar',
            'verificar',
            'validar',
            'aceitar',
            'aprovar',
            'finalizar'
        ],

        objectSignals: [
            'pedido',
            'encomenda',
            'reserva',
            'compra'
        ],

        questionPatterns: [
            ['posso', 'confirmar', 'o', 'pedido'],
            ['como', 'confirmar', 'o', 'pedido'],
            ['o', 'pedido', 'esta', 'confirmado'],
            ['o', 'pedido', 'está', 'confirmado'],
            ['como', 'sei', 'se', 'esta', 'confirmado'],
            ['como', 'sei', 'se', 'está', 'confirmado']
        ]
    },


    // ========================================================
    // 16. RETIRADA / LEVANTAMENTO
    // ========================================================

    retirada: {
        directSignals: [
            'retirada',
            'levantar',
            'levantamento',
            'recolha',
            'pickup',
            'balcao',
            'balcão'
        ],

        actionSignals: [
            'levantar',
            'recolher',
            'buscar',
            'apanhar',
            'pegar',
            'retirar'
        ],

        objectSignals: [
            'pedido',
            'encomenda',
            'balcao',
            'balcão',
            'loja',
            'local'
        ],

        questionPatterns: [
            ['posso', 'levantar', 'o', 'pedido'],
            ['posso', 'buscar', 'o', 'pedido'],
            ['posso', 'recolher', 'o', 'pedido'],
            ['posso', 'retirar', 'o', 'pedido'],
            ['tem', 'retirada'],
            ['tem', 'levantamento'],
            ['posso', 'levantar', 'na', 'loja'],
            ['posso', 'buscar', 'na', 'loja'],
            ['onde', 'levantar', 'o', 'pedido']
        ]
    },


    // ========================================================
    // 17. TEMPO DE PREPARAÇÃO
    // ========================================================

    tempo_preparacao: {
        directSignals: [
            'preparacao',
            'preparo',
            'preparar',
            'demora',
            'tempo',
            'minutos',
            'minuto'
        ],

        actionSignals: [
            'demorar',
            'preparar',
            'fazer',
            'ficar',
            'pronto',
            'preparam'
        ],

        objectSignals: [
            'pedido',
            'encomenda',
            'comida',
            'prato',
            'produto'
        ],

        questionPatterns: [
            ['quanto', 'tempo', 'demora'],
            ['quanto', 'tempo', 'leva'],
            ['quanto', 'tempo', 'precisa'],
            ['quanto', 'tempo', 'para', 'ficar', 'pronto'],
            ['quanto', 'demora', 'a', 'preparar'],
            ['quanto', 'tempo', 'demora', 'o', 'pedido'],
            ['em', 'quanto', 'tempo', 'fica', 'pronto'],
            ['quanto', 'tempo', 'para', 'preparar']
        ]
    },


    // ========================================================
    // 18. TEMPO DE ENTREGA
    // ========================================================

    tempo_entrega: {
        directSignals: [
            'entrega',
            'demora',
            'tempo',
            'prazo',
            'minutos',
            'hora',
            'horas'
        ],

        actionSignals: [
            'demorar',
            'levar',
            'chegar',
            'receber',
            'entregar'
        ],

        objectSignals: [
            'pedido',
            'encomenda',
            'entrega',
            'casa',
            'local'
        ],

        questionPatterns: [
            ['quanto', 'tempo', 'demora', 'a', 'entrega'],
            ['quanto', 'tempo', 'leva', 'a', 'entrega'],
            ['quanto', 'tempo', 'para', 'entregar'],
            ['quanto', 'tempo', 'demora', 'para', 'chegar'],
            ['em', 'quanto', 'tempo', 'chega'],
            ['quando', 'chega', 'o', 'pedido'],
            ['quanto', 'tempo', 'ate', 'chegar'],
            ['quanto', 'tempo', 'até', 'chegar']
        ]
    },


    // ========================================================
    // 19. TAXA DE ENTREGA
    // ========================================================

    taxa_entrega: {
        directSignals: [
            'taxa',
            'custo',
            'valor',
            'entrega',
            'delivery'
        ],

        actionSignals: [
            'cobram',
            'pagar',
            'custa',
            'cobrar'
        ],

        objectSignals: [
            'entrega',
            'delivery',
            'transporte',
            'deslocacao',
            'deslocação'
        ],

        questionPatterns: [
            ['quanto', 'custa', 'a', 'entrega'],
            ['qual', 'o', 'valor', 'da', 'entrega'],
            ['qual', 'a', 'taxa', 'de', 'entrega'],
            ['tem', 'taxa', 'de', 'entrega'],
            ['cobram', 'pela', 'entrega'],
            ['quanto', 'cobram', 'pela', 'entrega'],
            ['a', 'entrega', 'e', 'paga'],
            ['a', 'entrega', 'é', 'paga']
        ]
    },


    // ========================================================
    // 20. PEDIDO MÍNIMO
    // ========================================================

    pedido_minimo: {
        directSignals: [
            'minimo',
            'mínimo',
            'minimum',
            'valor',
            'quantidade'
        ],

        actionSignals: [
            'exigem',
            'exige',
            'preciso',
            'precisa',
            'obrigatorio',
            'obrigatória'
        ],

        objectSignals: [
            'pedido',
            'encomenda',
            'compra',
            'valor',
            'quantidade'
        ],

        questionPatterns: [
            ['tem', 'pedido', 'minimo'],
            ['tem', 'pedido', 'mínimo'],
            ['existe', 'pedido', 'minimo'],
            ['qual', 'o', 'pedido', 'minimo'],
            ['qual', 'o', 'valor', 'minimo'],
            ['qual', 'o', 'valor', 'mínimo'],
            ['qual', 'a', 'quantidade', 'minima'],
            ['qual', 'a', 'quantidade', 'mínima']
        ]
    },


    // ========================================================
    // 21. RESERVA
    // ========================================================

    reserva: {
        directSignals: [
            'reserva',
            'reservas',
            'reservar',
            'marcacao',
            'marcação',
            'agendamento',
            'agendar'
        ],

        actionSignals: [
            'reservar',
            'marcar',
            'agendar',
            'guardar',
            'separar'
        ],

        objectSignals: [
            'mesa',
            'lugar',
            'lugares',
            'assento',
            'espaco',
            'espaço'
        ],

        questionPatterns: [
            ['posso', 'reservar'],
            ['como', 'reservar'],
            ['quero', 'reservar'],
            ['posso', 'fazer', 'uma', 'reserva'],
            ['como', 'fazer', 'uma', 'reserva'],
            ['tem', 'reservas'],
            ['fazem', 'reservas'],
            ['posso', 'marcar', 'uma', 'mesa'],
            ['posso', 'reservar', 'uma', 'mesa']
        ]
    },


    // ========================================================
    // 22. MESA / RESTAURANTE
    // ========================================================

    mesas: {
        directSignals: [
            'mesa',
            'mesas',
            'lugares',
            'assentos',
            'lotacao',
            'lotação',
            'capacidade'
        ],

        actionSignals: [
            'sentar',
            'acomodar',
            'receber',
            'reservar',
            'guardar'
        ],

        objectSignals: [
            'mesa',
            'lugar',
            'pessoas',
            'grupo',
            'familia',
            'família'
        ],

        questionPatterns: [
            ['tem', 'mesas'],
            ['tem', 'mesa'],
            ['tem', 'lugares'],
            ['quantas', 'pessoas', 'cabem'],
            ['quantas', 'pessoas', 'acomodam'],
            ['quantas', 'pessoas', 'podem', 'sentar'],
            ['tem', 'mesa', 'para', 'grupos'],
            ['tem', 'espaco', 'para', 'grupos'],
            ['tem', 'espaço', 'para', 'grupos']
        ]
    },


    // ========================================================
    // 23. INGREDIENTES
    // ========================================================

    ingredientes: {
        directSignals: [
            'ingrediente',
            'ingredientes',
            'composicao',
            'composição',
            'conteudo',
            'conteúdo',
            'componente',
            'componentes'
        ],

        actionSignals: [
            'leva',
            'levam',
            'tem',
            'possui',
            'contém',
            'contem',
            'inclui',
            'incluem'
        ],

        objectSignals: [
            'carne',
            'frango',
            'queijo',
            'molho',
            'pao',
            'pão',
            'salada',
            'cebola',
            'tomate',
            'batata'
        ],

        questionPatterns: [
            ['quais', 'os', 'ingredientes'],
            ['quais', 'sao', 'os', 'ingredientes'],
            ['quais', 'são', 'os', 'ingredientes'],
            ['o', 'que', 'leva'],
            ['o', 'que', 'tem'],
            ['do', 'que', 'e', 'feito'],
            ['do', 'que', 'é', 'feito'],
            ['o', 'que', 'vem', 'no'],
            ['o', 'que', 'inclui']
        ]
    },


    // ========================================================
    // 24. ALERGIAS / ALERGÉNIOS
    // ========================================================

    alergia: {
        directSignals: [
            'alergia',
            'alergias',
            'alergenio',
            'alergenios',
            'alergénio',
            'alergénicos',
            'intolerancia',
            'intolerancias'
        ],

        actionSignals: [
            'contem',
            'contém',
            'evitar',
            'retirar',
            'remover',
            'informar',
            'avisar'
        ],

        objectSignals: [
            'leite',
            'lactose',
            'gluten',
            'glúten',
            'amendoim',
            'ovo',
            'ovos',
            'soja',
            'marisco',
            'frutos'
        ],

        questionPatterns: [
            ['tem', 'alergenios'],
            ['tem', 'alergénicos'],
            ['tem', 'alergia'],
            ['contem', 'leite'],
            ['contém', 'leite'],
            ['tem', 'lactose'],
            ['tem', 'gluten'],
            ['tem', 'glúten'],
            ['tem', 'amendoim'],
            ['tem', 'ovo'],
            ['tem', 'soja'],
            ['tenho', 'alergia'],
            ['tenho', 'intolerancia']
        ]
    },


    // ========================================================
    // 25. VEGETARIANO
    // ========================================================

    vegetariano: {
        directSignals: [
            'vegetariano',
            'vegetariana',
            'vegetarianos',
            'vegetarianas',
            'vegetal',
            'vegetais'
        ],

        actionSignals: [
            'oferecem',
            'tem',
            'possui',
            'fazem',
            'preparam',
            'preparar'
        ],

        objectSignals: [
            'comida',
            'prato',
            'opcao',
            'opcoes',
            'menu'
        ],

        questionPatterns: [
            ['tem', 'opcoes', 'vegetarianas'],
            ['tem', 'opções', 'vegetarianas'],
            ['tem', 'comida', 'vegetariana'],
            ['tem', 'pratos', 'vegetarianos'],
            ['tem', 'opcao', 'vegetariana'],
            ['tem', 'opção', 'vegetariana'],
            ['existe', 'opcao', 'vegetariana']
        ]
    },


    // ========================================================
    // 26. VEGANO
    // ========================================================

    vegano: {
        directSignals: [
            'vegano',
            'vegana',
            'veganos',
            'veganas',
            'vegan'
        ],

        actionSignals: [
            'oferecem',
            'tem',
            'possui',
            'fazem',
            'preparam',
            'preparar'
        ],

        objectSignals: [
            'comida',
            'prato',
            'opcao',
            'opcoes',
            'menu'
        ],

        questionPatterns: [
            ['tem', 'opcoes', 'veganas'],
            ['tem', 'opções', 'veganas'],
            ['tem', 'comida', 'vegana'],
            ['tem', 'pratos', 'veganos'],
            ['tem', 'opcao', 'vegana'],
            ['tem', 'opção', 'vegana'],
            ['existe', 'opcao', 'vegana']
        ]
    },


    // ========================================================
    // 27. PICANTE
    // ========================================================

    picante: {
        directSignals: [
            'picante',
            'pimenta',
            'ardido',
            'ardida',
            'apimentado',
            'apimentada'
        ],

        actionSignals: [
            'adicionar',
            'retirar',
            'remover',
            'colocar',
            'acrescentar'
        ],

        objectSignals: [
            'molho',
            'pimenta',
            'tempero',
            'condimento'
        ],

        questionPatterns: [
            ['tem', 'pimenta'],
            ['e', 'picante'],
            ['é', 'picante'],
            ['vem', 'picante'],
            ['posso', 'tirar', 'a', 'pimenta'],
            ['posso', 'retirar', 'a', 'pimenta'],
            ['posso', 'pedir', 'sem', 'pimenta']
        ]
    },


    // ========================================================
    // 28. TAMANHO
    // ========================================================

    tamanho: {
        directSignals: [
            'tamanho',
            'tamanhos',
            'grande',
            'medio',
            'médio',
            'pequeno',
            'pequena',
            'mini'
        ],

        actionSignals: [
            'escolher',
            'escolho',
            'variar',
            'trocar',
            'mudar'
        ],

        objectSignals: [
            'porcao',
            'porção',
            'unidade',
            'prato',
            'produto',
            'pizza',
            'hamburguer'
        ],

        questionPatterns: [
            ['quais', 'os', 'tamanhos'],
            ['tem', 'tamanhos'],
            ['que', 'tamanhos', 'tem'],
            ['tem', 'tamanho', 'grande'],
            ['tem', 'tamanho', 'medio'],
            ['tem', 'tamanho', 'pequeno'],
            ['qual', 'o', 'tamanho'],
            ['posso', 'escolher', 'o', 'tamanho']
        ]
    },


    // ========================================================
    // 29. QUANTIDADE
    // ========================================================

    quantidade: {
        directSignals: [
            'quantidade',
            'quantidades',
            'unidade',
            'unidades',
            'porcao',
            'porções',
            'porcao',
            'dose',
            'doses'
        ],

        actionSignals: [
            'pedir',
            'comprar',
            'escolher',
            'adicionar',
            'aumentar',
            'reduzir'
        ],

        objectSignals: [
            'item',
            'produto',
            'prato',
            'pedido',
            'unidade'
        ],

        questionPatterns: [
            ['qual', 'a', 'quantidade'],
            ['quantas', 'unidades'],
            ['quantas', 'porcoes'],
            ['quantas', 'porções'],
            ['quantas', 'pessoas', 'serve'],
            ['serve', 'quantas', 'pessoas'],
            ['para', 'quantas', 'pessoas']
        ]
    },


    // ========================================================
    // 30. EXTRAS / ADICIONAIS
    // ========================================================

    extras: {
        directSignals: [
            'extra',
            'extras',
            'adicional',
            'adicionais',
            'acrescimo',
            'acréscimo',
            'complemento',
            'complementos'
        ],

        actionSignals: [
            'adicionar',
            'acrescentar',
            'colocar',
            'incluir',
            'juntar',
            'somar'
        ],

        objectSignals: [
            'queijo',
            'molho',
            'carne',
            'bacon',
            'ovo',
            'salada',
            'batata'
        ],

        questionPatterns: [
            ['tem', 'extras'],
            ['tem', 'adicionais'],
            ['posso', 'adicionar', 'extra'],
            ['posso', 'adicionar', 'um', 'extra'],
            ['posso', 'acrescentar'],
            ['posso', 'colocar', 'extra'],
            ['quais', 'os', 'extras'],
            ['quais', 'os', 'adicionais']
        ]
    },


    // ========================================================
    // 31. ACOMPANHAMENTOS
    // ========================================================

    acompanhamentos: {
        directSignals: [
            'acompanhamento',
            'acompanhamentos',
            'guarnicao',
            'guarnição',
            'side',
            'sides'
        ],

        actionSignals: [
            'acompanhar',
            'incluir',
            'adicionar',
            'escolher',
            'servir'
        ],

        objectSignals: [
            'batata',
            'salada',
            'arroz',
            'molho',
            'legumes',
            'vegetais'
        ],

        questionPatterns: [
            ['quais', 'os', 'acompanhamentos'],
            ['tem', 'acompanhamentos'],
            ['o', 'que', 'vem', 'de', 'acompanhamento'],
            ['o', 'que', 'acompanha'],
            ['posso', 'escolher', 'o', 'acompanhamento']
        ]
    },


    // ========================================================
    // 32. BEBIDAS
    // ========================================================

    bebidas: {
        directSignals: [
            'bebida',
            'bebidas',
            'refrigerante',
            'sumo',
            'suco',
            'agua',
            'água',
            'cafe',
            'café',
            'cerveja',
            'vinho'
        ],

        actionSignals: [
            'servem',
            'vendem',
            'tem',
            'oferecem',
            'incluir',
            'adicionar'
        ],

        objectSignals: [
            'bebida',
            'garrafa',
            'lata',
            'copo',
            'agua',
            'água'
        ],

        questionPatterns: [
            ['tem', 'bebidas'],
            ['tem', 'refrigerante'],
            ['tem', 'sumo'],
            ['tem', 'suco'],
            ['tem', 'agua'],
            ['tem', 'água'],
            ['que', 'bebidas', 'tem'],
            ['quais', 'as', 'bebidas'],
            ['o', 'que', 'tem', 'para', 'beber']
        ]
    },


    // ========================================================
    // 33. SOBREMESAS
    // ========================================================

    sobremesas: {
        directSignals: [
            'sobremesa',
            'sobremesas',
            'doce',
            'doces',
            'bolo',
            'gelado',
            'sorvete'
        ],

        actionSignals: [
            'servem',
            'vendem',
            'oferecem',
            'tem',
            'fazem'
        ],

        objectSignals: [
            'bolo',
            'gelado',
            'sorvete',
            'doce',
            'chocolate',
            'fruta'
        ],

        questionPatterns: [
            ['tem', 'sobremesas'],
            ['tem', 'sobremesa'],
            ['que', 'sobremesas', 'tem'],
            ['quais', 'as', 'sobremesas'],
            ['tem', 'doces'],
            ['o', 'que', 'tem', 'de', 'sobremesa']
        ]
    },


    // ========================================================
    // 34. COMBOS
    // ========================================================

    combos: {
        directSignals: [
            'combo',
            'combos',
            'menu',
            'menus',
            'conjunto',
            'conjuntos',
            'pacote',
            'pacotes'
        ],

        actionSignals: [
            'combinar',
            'incluir',
            'juntar',
            'oferecer',
            'montar'
        ],

        objectSignals: [
            'hamburguer',
            'bebida',
            'batata',
            'prato',
            'sobremesa'
        ],

        questionPatterns: [
            ['tem', 'combos'],
            ['tem', 'combo'],
            ['quais', 'os', 'combos'],
            ['qual', 'o', 'combo'],
            ['o', 'que', 'vem', 'no', 'combo'],
            ['o', 'que', 'inclui', 'o', 'combo'],
            ['tem', 'menu', 'com', 'bebida'],
            ['tem', 'menu', 'com', 'batata']
        ]
    },


    // ========================================================
    // 35. PERSONALIZAÇÃO
    // ========================================================

    personalizacao: {
        directSignals: [
            'personalizar',
            'personalizacao',
            'personalização',
            'personalizado',
            'personalizada',
            'customizar',
            'customizacao',
            'customização'
        ],

        actionSignals: [
            'escolher',
            'trocar',
            'mudar',
            'retirar',
            'adicionar',
            'personalizar',
            'montar'
        ],

        objectSignals: [
            'ingrediente',
            'ingredientes',
            'molho',
            'acompanhamento',
            'tamanho',
            'produto'
        ],

        questionPatterns: [
            ['posso', 'personalizar'],
            ['posso', 'montar'],
            ['posso', 'escolher', 'os', 'ingredientes'],
            ['posso', 'escolher', 'os', 'acompanhamentos'],
            ['posso', 'tirar', 'um', 'ingrediente'],
            ['posso', 'adicionar', 'um', 'ingrediente'],
            ['posso', 'trocar', 'um', 'ingrediente']
        ]
    },


    // ========================================================
    // 36. SUBSTITUIÇÕES
    // ========================================================

    substituicao: {
        directSignals: [
            'substituir',
            'substituicao',
            'substituição',
            'trocar',
            'troca',
            'alternativa',
            'alternativas'
        ],

        actionSignals: [
            'trocar',
            'substituir',
            'mudar',
            'retirar',
            'colocar'
        ],

        objectSignals: [
            'ingrediente',
            'produto',
            'acompanhamento',
            'molho',
            'bebida'
        ],

        questionPatterns: [
            ['posso', 'trocar'],
            ['posso', 'substituir'],
            ['posso', 'trocar', 'um', 'ingrediente'],
            ['posso', 'substituir', 'um', 'ingrediente'],
            ['posso', 'trocar', 'a', 'bebida'],
            ['posso', 'trocar', 'o', 'acompanhamento'],
            ['tem', 'alternativa'],
            ['existe', 'alternativa']
        ]
    },


    // ========================================================
    // 37. EMBALAGEM
    // ========================================================

    embalagem: {
        directSignals: [
            'embalagem',
            'embalagens',
            'caixa',
            'caixas',
            'saco',
            'sacos',
            'recipiente',
            'recipientes'
        ],

        actionSignals: [
            'embalar',
            'embrulhar',
            'colocar',
            'enviar',
            'preparar'
        ],

        objectSignals: [
            'pedido',
            'comida',
            'prato',
            'produto',
            'viagem'
        ],

        questionPatterns: [
            ['como', 'vem', 'embalado'],
            ['como', 'vem', 'a', 'embalagem'],
            ['tem', 'embalagem'],
            ['fornecem', 'embalagem'],
            ['a', 'embalagem', 'e', 'incluida'],
            ['a', 'embalagem', 'é', 'incluida']
        ]
    },


    // ========================================================
    // 38. TALHERES
    // ========================================================

    talheres: {
        directSignals: [
            'talher',
            'talheres',
            'garfo',
            'garfos',
            'faca',
            'facas',
            'colher',
            'colheres',
            'guardanapo',
            'guardanapos'
        ],

        actionSignals: [
            'incluir',
            'enviar',
            'mandar',
            'fornecer',
            'pedir'
        ],

        objectSignals: [
            'pedido',
            'entrega',
            'embalagem'
        ],

        questionPatterns: [
            ['mandam', 'talheres'],
            ['enviam', 'talheres'],
            ['incluem', 'talheres'],
            ['tem', 'talheres'],
            ['posso', 'pedir', 'talheres'],
            ['posso', 'pedir', 'guardanapos']
        ]
    },


    // ========================================================
    // 39. QUALIDADE
    // ========================================================

    qualidade: {
        directSignals: [
            'qualidade',
            'frescura',
            'fresco',
            'fresca',
            'frescos',
            'frescas',
            'qualidade'
        ],

        actionSignals: [
            'garantem',
            'garante',
            'mantem',
            'mantém',
            'controlam',
            'controla',
            'verificam'
        ],

        objectSignals: [
            'comida',
            'produto',
            'ingrediente',
            'carne',
            'frango',
            'alimento'
        ],

        questionPatterns: [
            ['como', 'garantem', 'a', 'qualidade'],
            ['como', 'garantem', 'a', 'frescura'],
            ['os', 'produtos', 'sao', 'frescos'],
            ['os', 'produtos', 'são', 'frescos'],
            ['a', 'comida', 'e', 'fresca'],
            ['a', 'comida', 'é', 'fresca']
        ]
    },


    // ========================================================
    // 40. RECLAMAÇÃO
    // ========================================================

    reclamacao: {
        directSignals: [
            'reclamacao',
            'reclamação',
            'reclamacoes',
            'reclamações',
            'queixa',
            'queixas',
            'problema',
            'problemas'
        ],

        actionSignals: [
            'reclamar',
            'queixar',
            'reportar',
            'informar',
            'resolver',
            'ajudar'
        ],

        objectSignals: [
            'pedido',
            'encomenda',
            'produto',
            'entrega',
            'servico',
            'serviço'
        ],

        questionPatterns: [
            ['quero', 'fazer', 'uma', 'reclamacao'],
            ['quero', 'fazer', 'uma', 'reclamação'],
            ['onde', 'posso', 'reclamar'],
            ['como', 'fazer', 'uma', 'reclamacao'],
            ['como', 'fazer', 'uma', 'reclamação'],
            ['tenho', 'um', 'problema'],
            ['tenho', 'uma', 'reclamacao'],
            ['tenho', 'uma', 'reclamação']
        ]
    },


    // ========================================================
    // 41. DEVOLUÇÃO
    // ========================================================

    devolucao: {
        directSignals: [
            'devolucao',
            'devolução',
            'devolver',
            'devolvido',
            'devolvida',
            'troca',
            'trocas'
        ],

        actionSignals: [
            'devolver',
            'trocar',
            'retornar',
            'restituir'
        ],

        objectSignals: [
            'produto',
            'item',
            'pedido',
            'encomenda',
            'compra'
        ],

        questionPatterns: [
            ['posso', 'devolver'],
            ['como', 'devolver'],
            ['posso', 'trocar'],
            ['como', 'trocar'],
            ['aceitam', 'devolucoes'],
            ['aceitam', 'devoluções'],
            ['qual', 'a', 'politica', 'de', 'devolucao'],
            ['qual', 'a', 'política', 'de', 'devolução']
        ]
    },


    // ========================================================
    // 42. REEMBOLSO
    // ========================================================

    reembolso: {
        directSignals: [
            'reembolso',
            'reembolsar',
            'reembolsado',
            'reembolsada',
            'restituicao',
            'restituição',
            'dinheiro'
        ],

        actionSignals: [
            'reembolsar',
            'devolver',
            'restituir',
            'receber'
        ],

        objectSignals: [
            'dinheiro',
            'pagamento',
            'valor',
            'pedido',
            'compra'
        ],

        questionPatterns: [
            ['posso', 'pedir', 'reembolso'],
            ['como', 'pedir', 'reembolso'],
            ['quando', 'recebo', 'o', 'reembolso'],
            ['como', 'receber', 'o', 'reembolso'],
            ['fazem', 'reembolso'],
            ['tem', 'reembolso'],
            ['qual', 'a', 'politica', 'de', 'reembolso'],
            ['qual', 'a', 'política', 'de', 'reembolso']
        ]
    },


    // ========================================================
    // 43. EVENTOS
    // ========================================================

    eventos: {
        directSignals: [
            'evento',
            'eventos',
            'festa',
            'festas',
            'celebracao',
            'celebração',
            'aniversario',
            'aniversário',
            'confraternizacao',
            'confraternização'
        ],

        actionSignals: [
            'organizar',
            'organizam',
            'receber',
            'realizar',
            'realizam',
            'reservar'
        ],

        objectSignals: [
            'grupo',
            'pessoas',
            'festa',
            'evento',
            'espaco',
            'espaço'
        ],

        questionPatterns: [
            ['fazem', 'eventos'],
            ['realizam', 'eventos'],
            ['tem', 'espaco', 'para', 'eventos'],
            ['tem', 'espaço', 'para', 'eventos'],
            ['posso', 'fazer', 'um', 'evento'],
            ['posso', 'reservar', 'para', 'um', 'evento'],
            ['fazem', 'festas']
        ]
    },


    // ========================================================
    // 44. CATERING
    // ========================================================

    catering: {
        directSignals: [
            'catering',
            'buffet',
            'banquete',
            'evento',
            'eventos'
        ],

        actionSignals: [
            'fornecer',
            'servir',
            'preparar',
            'organizar',
            'atender'
        ],

        objectSignals: [
            'evento',
            'festa',
            'empresa',
            'grupo',
            'pessoas',
            'comida'
        ],

        questionPatterns: [
            ['fazem', 'catering'],
            ['tem', 'catering'],
            ['fazem', 'buffet'],
            ['fornecem', 'comida', 'para', 'eventos'],
            ['atendem', 'eventos'],
            ['fazem', 'encomendas', 'para', 'eventos']
        ]
    },


    // ========================================================
    // 45. ENCOMENDAS GRANDES
    // ========================================================

    encomenda_grande: {
        directSignals: [
            'grande',
            'grandes',
            'quantidade',
            'quantidades',
            'volume',
            'volumes',
            'atacado',
            'grossista'
        ],

        actionSignals: [
            'encomendar',
            'comprar',
            'fornecer',
            'fornecem',
            'atender',
            'atendem'
        ],

        objectSignals: [
            'pedido',
            'encomenda',
            'empresa',
            'evento',
            'grupo',
            'pessoas'
        ],

        questionPatterns: [
            ['fazem', 'encomendas', 'grandes'],
            ['aceitam', 'encomendas', 'grandes'],
            ['posso', 'fazer', 'uma', 'encomenda', 'grande'],
            ['fazem', 'pedidos', 'grandes'],
            ['atendem', 'grandes', 'quantidades'],
            ['posso', 'comprar', 'em', 'quantidade']
        ]
    },


    // ========================================================
    // 46. FIDELIZAÇÃO
    // ========================================================

    fidelizacao: {
        directSignals: [
            'fidelizacao',
            'fidelização',
            'fidelidade',
            'cliente',
            'clientes',
            'pontos',
            'ponto',
            'programa'
        ],

        actionSignals: [
            'acumular',
            'ganhar',
            'receber',
            'usar',
            'trocar'
        ],

        objectSignals: [
            'pontos',
            'beneficios',
            'benefícios',
            'premio',
            'prémio',
            'desconto'
        ],

        questionPatterns: [
            ['tem', 'programa', 'de', 'fidelidade'],
            ['tem', 'programa', 'de', 'fidelizacao'],
            ['tem', 'programa', 'de', 'fidelização'],
            ['como', 'ganhar', 'pontos'],
            ['como', 'acumular', 'pontos'],
            ['como', 'usar', 'os', 'pontos'],
            ['tem', 'cartao', 'de', 'fidelidade'],
            ['tem', 'cartão', 'de', 'fidelidade']
        ]
    },


    // ========================================================
    // 47. CARTÃO / MEMBRESIA
    // ========================================================

    cartao_fidelidade: {
        directSignals: [
            'cartao',
            'cartão',
            'membro',
            'membros',
            'membresia',
            'membresía',
            'assinatura',
            'subscricao',
            'subscrição'
        ],

        actionSignals: [
            'aderir',
            'inscrever',
            'registar',
            'registrar',
            'participar',
            'aderem'
        ],

        objectSignals: [
            'programa',
            'fidelidade',
            'pontos',
            'beneficios',
            'benefícios'
        ],

        questionPatterns: [
            ['tem', 'cartao', 'de', 'fidelidade'],
            ['tem', 'cartão', 'de', 'fidelidade'],
            ['como', 'aderir'],
            ['como', 'me', 'inscrever'],
            ['como', 'me', 'registar'],
            ['como', 'me', 'registrar'],
            ['como', 'participar', 'do', 'programa']
        ]
    },


    // ========================================================
    // 48. FERIADOS
    // ========================================================

    feriados: {
        directSignals: [
            'feriado',
            'feriados',
            'festivo',
            'festivos',
            'natal',
            'pascoa',
            'páscoa',
            'ano'
        ],

        actionSignals: [
            'funcionar',
            'funcionam',
            'abrir',
            'abrem',
            'atender',
            'atendem',
            'fechar'
        ],

        objectSignals: [
            'domingo',
            'sabado',
            'sábado',
            'feriado',
            'festa'
        ],

        questionPatterns: [
            ['funcionam', 'no', 'feriado'],
            ['abrem', 'no', 'feriado'],
            ['atendem', 'no', 'feriado'],
            ['estao', 'abertos', 'no', 'feriado'],
            ['estão', 'abertos', 'no', 'feriado'],
            ['abrem', 'no', 'natal'],
            ['abrem', 'na', 'pascoa'],
            ['abrem', 'na', 'páscoa']
        ]
    },


    // ========================================================
    // 49. ESTACIONAMENTO
    // ========================================================

    estacionamento: {
        directSignals: [
            'estacionamento',
            'parque',
            'parqueamento',
            'estacionar',
            'estacionamento'
        ],

        actionSignals: [
            'estacionar',
            'parar',
            'deixar',
            'guardar'
        ],

        objectSignals: [
            'carro',
            'carros',
            'viatura',
            'viaturas',
            'mota',
            'motas',
            'moto',
            'motos'
        ],

        questionPatterns: [
            ['tem', 'estacionamento'],
            ['tem', 'parque'],
            ['tem', 'parqueamento'],
            ['posso', 'estacionar'],
            ['onde', 'estacionar'],
            ['tem', 'estacionamento', 'para', 'clientes']
        ]
    },


    // ========================================================
    // 50. ACESSIBILIDADE
    // ========================================================

    acessibilidade: {
        directSignals: [
            'acessibilidade',
            'acessivel',
            'acessíveis',
            'acessibilidade',
            'rampa',
            'elevador',
            'elevadores'
        ],

        actionSignals: [
            'acessar',
            'entrar',
            'utilizar',
            'usar',
            'atender'
        ],

        objectSignals: [
            'cadeira',
            'rodas',
            'idosos',
            'deficiente',
            'deficientes',
            'mobilidade'
        ],

        questionPatterns: [
            ['tem', 'acessibilidade'],
            ['e', 'acessivel'],
            ['é', 'acessivel'],
            ['tem', 'rampa'],
            ['tem', 'elevador'],
            ['e', 'acessivel', 'para', 'cadeiras', 'de', 'rodas'],
            ['é', 'acessivel', 'para', 'cadeiras', 'de', 'rodas']
        ]
    },


    // ========================================================
    // 51. WI-FI
    // ========================================================

    wifi: {
        directSignals: [
            'wifi',
            'wi-fi',
            'internet',
            'rede',
            'wireless'
        ],

        actionSignals: [
            'usar',
            'ligar',
            'conectar',
            'conectar',
            'aceder',
            'acessar'
        ],

        objectSignals: [
            'internet',
            'wifi',
            'wi-fi',
            'rede',
            'senha',
            'password'
        ],

        questionPatterns: [
            ['tem', 'wifi'],
            ['tem', 'wi-fi'],
            ['tem', 'internet'],
            ['tem', 'rede', 'wifi'],
            ['qual', 'a', 'senha', 'do', 'wifi'],
            ['qual', 'a', 'password', 'do', 'wifi'],
            ['posso', 'usar', 'a', 'internet']
        ]
    },


    // ========================================================
    // 52. SERVIÇOS
    // ========================================================

    servicos: {
        directSignals: [
            'servico',
            'serviços',
            'servicos',
            'serviço',
            'atividade',
            'atividades'
        ],

        actionSignals: [
            'prestar',
            'prestam',
            'oferecer',
            'oferecem',
            'fazer',
            'fazem',
            'realizar',
            'realizam'
        ],

        objectSignals: [
            'servico',
            'serviço',
            'atividade',
            'trabalho',
            'solucao',
            'solução'
        ],

        questionPatterns: [
            ['que', 'servicos', 'prestam'],
            ['que', 'serviços', 'prestam'],
            ['quais', 'os', 'servicos'],
            ['quais', 'os', 'serviços'],
            ['que', 'servicos', 'oferecem'],
            ['que', 'serviços', 'oferecem'],
            ['o', 'que', 'fazem'],
            ['que', 'tipo', 'de', 'servico'],
            ['que', 'tipo', 'de', 'serviço']
        ]
    },


    // ========================================================
    // 53. MARCAS
    // ========================================================

    marcas: {
        directSignals: [
            'marca',
            'marcas',
            'fabricante',
            'fabricantes',
            'fornecedor',
            'fornecedores'
        ],

        actionSignals: [
            'vendem',
            'trabalham',
            'usam',
            'oferecem',
            'distribuem'
        ],

        objectSignals: [
            'produto',
            'produtos',
            'ingrediente',
            'ingredientes',
            'bebida',
            'bebidas'
        ],

        questionPatterns: [
            ['que', 'marcas', 'vendem'],
            ['quais', 'as', 'marcas'],
            ['que', 'marca', 'usam'],
            ['qual', 'a', 'marca'],
            ['que', 'marcas', 'tem'],
            ['quais', 'as', 'marcas', 'disponiveis'],
            ['quais', 'as', 'marcas', 'disponíveis']
        ]
    },


    // ========================================================
    // 54. ORIGEM / PROCEDÊNCIA
    // ========================================================

    origem: {
        directSignals: [
            'origem',
            'procedencia',
            'procedência',
            'origens',
            'fornecedor',
            'produtor',
            'produtores'
        ],

        actionSignals: [
            'vem',
            'vem',
            'produzem',
            'produz',
            'compram',
            'adquirem',
            'importam'
        ],

        objectSignals: [
            'produto',
            'produtos',
            'carne',
            'frango',
            'ingrediente',
            'ingredientes'
        ],

        questionPatterns: [
            ['de', 'onde', 'vem'],
            ['qual', 'a', 'origem'],
            ['qual', 'a', 'procedencia'],
            ['qual', 'a', 'procedência'],
            ['onde', 'e', 'produzido'],
            ['onde', 'é', 'produzido'],
            ['onde', 'sao', 'produzidos'],
            ['onde', 'são', 'produzidos']
        ]
    },


    // ========================================================
    // 55. VALIDADE
    // ========================================================

    validade: {
        directSignals: [
            'validade',
            'validade',
            'expiracao',
            'expiração',
            'expira',
            'vencimento',
            'vencido'
        ],

        actionSignals: [
            'validar',
            'verificar',
            'controlar',
            'conservar',
            'guardar'
        ],

        objectSignals: [
            'produto',
            'produtos',
            'alimento',
            'alimentos',
            'comida',
            'ingrediente'
        ],

        questionPatterns: [
            ['qual', 'a', 'validade'],
            ['quanto', 'tempo', 'dura'],
            ['quando', 'expira'],
            ['quando', 'vence'],
            ['esta', 'dentro', 'da', 'validade'],
            ['está', 'dentro', 'da', 'validade'],
            ['como', 'conservar']
        ]
    },


    // ========================================================
    // 56. STOCK
    // ========================================================

    stock: {
        directSignals: [
            'stock',
            'estoque',
            'inventario',
            'inventário',
            'existencia',
            'existência'
        ],

        actionSignals: [
            'verificar',
            'consultar',
            'controlar',
            'repor',
            'repor',
            'chegar'
        ],

        objectSignals: [
            'produto',
            'produtos',
            'item',
            'itens'
        ],

        questionPatterns: [
            ['tem', 'em', 'stock'],
            ['tem', 'em', 'estoque'],
            ['tem', 'stock', 'deste'],
            ['tem', 'estoque', 'deste'],
            ['quando', 'repoem'],
            ['quando', 'repõem'],
            ['quando', 'volta', 'a', 'ter'],
            ['quando', 'chega', 'mais']
        ]
    },


    // ========================================================
    // 57. ENCOMENDA ANTECIPADA
    // ========================================================

    encomenda_antecipada: {
        directSignals: [
            'antecipado',
            'antecipada',
            'antecedencia',
            'antecedência',
            'agendamento',
            'agendar',
            'reservar'
        ],

        actionSignals: [
            'encomendar',
            'pedir',
            'reservar',
            'agendar',
            'marcar',
            'programar'
        ],

        objectSignals: [
            'pedido',
            'encomenda',
            'entrega',
            'hora',
            'dia',
            'data'
        ],

        questionPatterns: [
            ['posso', 'encomendar', 'antes'],
            ['posso', 'pedir', 'antes'],
            ['posso', 'agendar', 'o', 'pedido'],
            ['posso', 'marcar', 'a', 'entrega'],
            ['posso', 'programar', 'a', 'entrega'],
            ['posso', 'pedir', 'para', 'amanha'],
            ['posso', 'pedir', 'para', 'amanhã'],
            ['posso', 'encomendar', 'para', 'amanha'],
            ['posso', 'encomendar', 'para', 'amanhã']
        ]
    },


    // ========================================================
    // 58. ATENDIMENTO HUMANO
    // ========================================================

    atendimento_humano: {
        directSignals: [
            'humano',
            'pessoa',
            'atendente',
            'atendimento',
            'funcionario',
            'funcionário',
            'agente',
            'operador'
        ],

        actionSignals: [
            'falar',
            'conversar',
            'chamar',
            'transferir',
            'encaminhar',
            'contactar',
            'contatar'
        ],

        objectSignals: [
            'pessoa',
            'atendente',
            'humano',
            'funcionario',
            'funcionário',
            'agente'
        ],

        questionPatterns: [
            ['quero', 'falar', 'com', 'uma', 'pessoa'],
            ['quero', 'falar', 'com', 'um', 'atendente'],
            ['posso', 'falar', 'com', 'um', 'atendente'],
            ['quero', 'falar', 'com', 'humano'],
            ['pode', 'chamar', 'um', 'atendente'],
            ['pode', 'me', 'passar', 'para', 'um', 'atendente'],
            ['quero', 'atendimento', 'humano']
        ]
    },


    // ========================================================
    // 59. SUPORTE
    // ========================================================

    suporte: {
        directSignals: [
            'suporte',
            'ajuda',
            'assistencia',
            'assistência',
            'apoio',
            'problema',
            'duvida',
            'dúvida'
        ],

        actionSignals: [
            'ajudar',
            'resolver',
            'explicar',
            'orientar',
            'auxiliar',
            'assistir'
        ],

        objectSignals: [
            'pedido',
            'conta',
            'pagamento',
            'entrega',
            'produto',
            'servico',
            'serviço'
        ],

        questionPatterns: [
            ['preciso', 'de', 'ajuda'],
            ['pode', 'me', 'ajudar'],
            ['podem', 'me', 'ajudar'],
            ['como', 'resolver'],
            ['tenho', 'uma', 'duvida'],
            ['tenho', 'uma', 'dúvida'],
            ['tenho', 'um', 'problema'],
            ['preciso', 'de', 'suporte']
        ]
    },


    // ========================================================
    // 60. HORÁRIO ESPECIAL
    // ========================================================

    horario_especial: {
        directSignals: [
            'especial',
            'excepcional',
            'extraordinario',
            'extraordinário',
            'temporario',
            'temporário'
        ],

        actionSignals: [
            'funcionar',
            'abrir',
            'fechar',
            'atender',
            'trabalhar'
        ],

        objectSignals: [
            'feriado',
            'domingo',
            'sabado',
            'sábado',
            'festa',
            'evento'
        ],

        questionPatterns: [
            ['tem', 'horario', 'especial'],
            ['tem', 'horário', 'especial'],
            ['qual', 'o', 'horario', 'especial'],
            ['qual', 'o', 'horário', 'especial'],
            ['o', 'horario', 'muda'],
            ['o', 'horário', 'muda'],
            ['funcionam', 'em', 'horario', 'especial'],
            ['funcionam', 'em', 'horário', 'especial']
        ]
    },


    // ========================================================
    // 61. DELIVERY / ZONA DE ENTREGA
    // ========================================================

    zona_entrega: {
        directSignals: [
            'entrega',
            'delivery',
            'zona',
            'bairro',
            'area',
            'área'
        ],

        actionSignals: [
            'entregar',
            'entregam',
            'levar',
            'cobrir',
            'atender'
        ],

        objectSignals: [
            'bairro',
            'cidade',
            'zona',
            'local',
            'endereco',
            'endereço'
        ],

        questionPatterns: [
            ['entregam', 'nesta', 'zona'],
            ['entregam', 'neste', 'bairro'],
            ['entregam', 'nesta', 'cidade'],
            ['entregam', 'aqui'],
            ['fazem', 'delivery', 'aqui'],
            ['fazem', 'entrega', 'aqui'],
            ['qual', 'a', 'zona', 'de', 'entrega'],
            ['quais', 'as', 'zonas', 'de', 'entrega']
        ]
    },


    // ========================================================
    // 62. FORMA DE RECEBIMENTO
    // ========================================================

    recebimento: {
        directSignals: [
            'receber',
            'recebimento',
            'levantamento',
            'retirada',
            'entrega'
        ],

        actionSignals: [
            'receber',
            'levantar',
            'buscar',
            'retirar',
            'entregar'
        ],

        objectSignals: [
            'pedido',
            'encomenda',
            'produto',
            'entrega'
        ],

        questionPatterns: [
            ['como', 'receber', 'o', 'pedido'],
            ['onde', 'receber', 'o', 'pedido'],
            ['como', 'vou', 'receber'],
            ['posso', 'receber', 'em', 'casa'],
            ['posso', 'levantar', 'na', 'loja'],
            ['posso', 'buscar', 'na', 'loja']
        ]
    },


    // ========================================================
    // 63. FATURA / RECIBO
    // ========================================================

    fatura: {
        directSignals: [
            'fatura',
            'faturas',
            'recibo',
            'recibos',
            'factura',
            'facturas',
            'documento',
            'documentos'
        ],

        actionSignals: [
            'emitir',
            'emitir',
            'pedir',
            'receber',
            'enviar',
            'fornecer'
        ],

        objectSignals: [
            'fatura',
            'factura',
            'recibo',
            'documento',
            'empresa',
            'nome',
            'nuit'
        ],

        questionPatterns: [
            ['emitem', 'fatura'],
            ['emitem', 'factura'],
            ['tem', 'fatura'],
            ['tem', 'factura'],
            ['posso', 'pedir', 'fatura'],
            ['posso', 'pedir', 'factura'],
            ['posso', 'receber', 'recibo'],
            ['enviam', 'recibo']
        ]
    },


    // ========================================================
    // 64. DADOS DO CLIENTE
    // ========================================================

    dados_cliente: {
        directSignals: [
            'dados',
            'cadastro',
            'registo',
            'registro',
            'conta',
            'perfil',
            'cliente'
        ],

        actionSignals: [
            'registar',
            'registrar',
            'cadastrar',
            'atualizar',
            'alterar',
            'corrigir',
            'remover'
        ],

        objectSignals: [
            'nome',
            'telefone',
            'endereco',
            'endereço',
            'email',
            'conta'
        ],

        questionPatterns: [
            ['como', 'criar', 'uma', 'conta'],
            ['preciso', 'de', 'me', 'registar'],
            ['preciso', 'de', 'me', 'registrar'],
            ['como', 'atualizar', 'os', 'meus', 'dados'],
            ['como', 'alterar', 'os', 'meus', 'dados'],
            ['como', 'corrigir', 'os', 'meus', 'dados']
        ]
    },


    // ========================================================
    // 65. CONDIÇÕES / TERMOS
    // ========================================================

    termos: {
        directSignals: [
            'termos',
            'condicoes',
            'condições',
            'politica',
            'política',
            'regras',
            'regulamento'
        ],

        actionSignals: [
            'consultar',
            'ler',
            'conhecer',
            'verificar',
            'saber'
        ],

        objectSignals: [
            'compra',
            'pedido',
            'entrega',
            'devolucao',
            'devolução',
            'reembolso'
        ],

        questionPatterns: [
            ['quais', 'os', 'termos'],
            ['quais', 'as', 'condicoes'],
            ['quais', 'as', 'condições'],
            ['qual', 'a', 'politica'],
            ['qual', 'a', 'política'],
            ['quais', 'as', 'regras'],
            ['onde', 'posso', 'ver', 'os', 'termos']
        ]
    },


    // ========================================================
    // 66. DISPONIBILIDADE POR DIA
    // ========================================================

    disponibilidade_dia: {
        directSignals: [
            'disponivel',
            'disponibilidade',
            'dia',
            'data',
            'agenda',
            'calendario',
            'calendário'
        ],

        actionSignals: [
            'disponibilizar',
            'reservar',
            'agendar',
            'marcar',
            'consultar'
        ],

        objectSignals: [
            'dia',
            'data',
            'horario',
            'horário',
            'pedido',
            'reserva'
        ],

        questionPatterns: [
            ['tem', 'disponibilidade', 'para'],
            ['tem', 'vaga', 'para'],
            ['esta', 'disponivel', 'neste', 'dia'],
            ['está', 'disponivel', 'neste', 'dia'],
            ['esta', 'disponivel', 'nesta', 'data'],
            ['está', 'disponivel', 'nesta', 'data'],
            ['tem', 'disponibilidade', 'nesta', 'data']
        ]
    },


    // ========================================================
    // 67. HORÁRIO DE ENTREGA
    // ========================================================

    horario_entrega: {
        directSignals: [
            'horario',
            'horário',
            'entrega',
            'delivery',
            'periodo',
            'período'
        ],

        actionSignals: [
            'entregar',
            'entregam',
            'receber',
            'funcionar'
        ],

        objectSignals: [
            'entrega',
            'pedido',
            'casa',
            'local'
        ],

        questionPatterns: [
            ['qual', 'o', 'horario', 'de', 'entrega'],
            ['qual', 'o', 'horário', 'de', 'entrega'],
            ['que', 'horas', 'fazem', 'entrega'],
            ['a', 'que', 'horas', 'entregam'],
            ['quando', 'entregam'],
            ['quando', 'fazem', 'delivery'],
            ['ate', 'que', 'horas', 'entregam'],
            ['até', 'que', 'horas', 'entregam']
        ]
    },


    // ========================================================
    // 68. PAGAMENTO NA ENTREGA
    // ========================================================

    pagamento_entrega: {
        directSignals: [
            'pagamento',
            'entrega',
            'dinheiro',
            'mpesa',
            'emola',
            'cartao',
            'cartão'
        ],

        actionSignals: [
            'pagar',
            'receber',
            'entregar',
            'aceitar'
        ],

        objectSignals: [
            'entrega',
            'estafeta',
            'casa',
            'dinheiro',
            'terminal'
        ],

        questionPatterns: [
            ['posso', 'pagar', 'na', 'entrega'],
            ['pago', 'na', 'entrega'],
            ['posso', 'pagar', 'quando', 'chegar'],
            ['aceitam', 'pagamento', 'na', 'entrega'],
            ['posso', 'pagar', 'ao', 'entregador'],
            ['posso', 'pagar', 'ao', 'estafeta']
        ]
    },


    // ========================================================
    // 69. COMIDA PARA VIAGEM
    // ========================================================

    viagem: {
        directSignals: [
            'viagem',
            'takeaway',
            'take',
            'away',
            'embalagem',
            'para',
            'fora'
        ],

        actionSignals: [
            'levar',
            'levar',
            'embalar',
            'retirar',
            'buscar',
            'apanhar'
        ],

        objectSignals: [
            'comida',
            'pedido',
            'prato',
            'produto',
            'embalagem'
        ],

        questionPatterns: [
            ['tem', 'takeaway'],
            ['fazem', 'takeaway'],
            ['posso', 'levar'],
            ['posso', 'levar', 'para', 'casa'],
            ['posso', 'pedir', 'para', 'viagem'],
            ['fazem', 'para', 'viagem']
        ]
    },


    // ========================================================
    // 70. EXPERIÊNCIA / AMBIENTE
    // ========================================================

    ambiente: {
        directSignals: [
            'ambiente',
            'espaco',
            'espaço',
            'local',
            'salão',
            'sala',
            'terraço',
            'terraco'
        ],

        actionSignals: [
            'sentar',
            'ficar',
            'visitar',
            'receber',
            'acomodar'
        ],

        objectSignals: [
            'mesa',
            'pessoas',
            'familia',
            'família',
            'grupo',
            'cliente'
        ],

        questionPatterns: [
            ['como', 'e', 'o', 'ambiente'],
            ['como', 'é', 'o', 'ambiente'],
            ['tem', 'espaco', 'para', 'sentar'],
            ['tem', 'espaço', 'para', 'sentar'],
            ['tem', 'sala'],
            ['tem', 'terraco'],
            ['tem', 'terraço']
        ]
    }
};


module.exports = {
    TOPIC_SIGNALS
};