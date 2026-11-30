
const {
    analyzeMessage
} = require('./bot/intelligence/knowledgeEngine');

const companies = [
    {
        name: 'Empresa A',
        information: [
            {
                name: 'Entrega',
                description: 'Fazemos entregas em Maputo e Matola.'
            }
        ]
    },
    {
        name: 'Empresa B',
        information: [
            {
                name: 'Garantia',
                description: 'Todos os produtos têm garantia de 12 meses.'
            }
        ]
    },
    {
        name: 'Empresa C',
        information: [
            {
                name: 'Horário de atendimento',
                description: 'Atendemos de segunda a sábado, das 8h às 18h.'
            }
        ]
    },
    {
        name: 'Empresa D',
        information: [
            {
                name: 'Área de atuação',
                description: 'Trabalhamos em toda a província de Sofala.'
            }
        ]
    },
    {
        name: 'Empresa E',
        information: [
            {
                name: 'Pagamento',
                description: 'Aceitamos M-Pesa, e-Mola e dinheiro.'
            }
        ]
    },
    {
        name: 'Empresa F',
        information: [
            {
                name: 'Reservas',
                description: 'Aceitamos reservas de mesas.'
            }
        ]
    }
];

const tests = [
    // ==================================================
    // ENTREGA
    // ==================================================

    ['Empresa A', 'vocês fazem entregas?'],
    ['Empresa A', 'tem entrega?'],
    ['Empresa A', 'fazem entrega?'],
    ['Empresa A', 'vocês entregam?'],
    ['Empresa A', 'vocês entregam em Maputo?'],
    ['Empresa A', 'mandam para Matola?'],
    ['Empresa A', 'fazem delivery?'],
    ['Empresa A', 'como funciona a entrega?'],
    ['Empresa A', 'quero receber em casa'],
    ['Empresa A', 'vocês levam até casa?'],

    // ==================================================
    // GARANTIA
    // ==================================================

    ['Empresa B', 'tem garantia?'],
    ['Empresa B', 'quanto tempo de garantia?'],
    ['Empresa B', 'os produtos têm garantia?'],
    ['Empresa B', 'se avariar, como funciona?'],
    ['Empresa B', 'vocês dão garantia?'],

    // ==================================================
    // HORÁRIO
    // ==================================================

    ['Empresa C', 'qual é o horário de atendimento?'],
    ['Empresa C', 'que horas funcionam?'],
    ['Empresa C', 'que horas vocês atendem?'],
    ['Empresa C', 'estão abertos sábado?'],
    ['Empresa C', 'quando atendem?'],
    ['Empresa C', 'posso ir sábado?'],

    // ==================================================
    // ÁREA DE ATUAÇÃO
    // ==================================================

    ['Empresa D', 'onde atendem?'],
    ['Empresa D', 'qual é a área de atuação?'],
    ['Empresa D', 'trabalham em Matola?'],
    ['Empresa D', 'fazem serviço fora de Maputo?'],
    ['Empresa D', 'onde vocês trabalham?'],
    ['Empresa D', 'atendem em Sofala?'],

    // ==================================================
    // PAGAMENTO
    // ==================================================

    ['Empresa E', 'como posso pagar?'],
    ['Empresa E', 'aceitam M-Pesa?'],
    ['Empresa E', 'quais formas de pagamento?'],
    ['Empresa E', 'posso pagar em dinheiro?'],
    ['Empresa E', 'vocês aceitam e-Mola?'],
    ['Empresa E', 'como funciona o pagamento?'],

    // ==================================================
    // RESERVAS
    // ==================================================

    ['Empresa F', 'posso reservar?'],
    ['Empresa F', 'fazem reservas?'],
    ['Empresa F', 'quero marcar uma mesa'],
    ['Empresa F', 'posso fazer uma reserva?'],
    ['Empresa F', 'vocês reservam mesas?'],

    // ==================================================
    // CASOS INTENCIONALMENTE AMBÍGUOS / GENÉRICOS
    // ==================================================

    ['Empresa A', 'como funciona?'],
    ['Empresa B', 'como funciona?'],
    ['Empresa C', 'como funciona?'],
    ['Empresa D', 'como funciona?'],
    ['Empresa E', 'como funciona?'],
    ['Empresa F', 'como funciona?']
];

function getCompany(name) {
    return companies.find(company => company.name === name);
}

function extractResult(result) {
    const entities = result?.entities || {};
    const query = entities.companyInformationQuery || null;

    return {
        topic: query?.topic ?? null,
        confidence: query?.confidence ?? 0,
        type: query?.type ?? null
    };
}

async function run() {
    console.log('\n======================================================');
    console.log(' TESTE BASELINE - COMPANY INFORMATION');
    console.log('======================================================\n');

    let detected = 0;
    let undetected = 0;

    for (const [companyName, message] of tests) {
        const company = getCompany(companyName);

        const context = {
            availableCompanyInformation: company.information
        };

        let result;

        try {
            result = await analyzeMessage({
                message,
                state: 'idle',
                context
            });
        } catch (error) {
            console.log(`\nERRO: ${companyName}`);
            console.log(`Mensagem: ${message}`);
            console.log(error);
            continue;
        }

        const extracted = extractResult(result);

        const ok = extracted.topic !== null;

        if (ok) {
            detected++;
        } else {
            undetected++;
        }

        console.log(
            `${ok ? '✓' : '✗'} ${companyName.padEnd(12)} | ` +
            `"${message}"\n` +
            `    → topic=${JSON.stringify(extracted.topic)} ` +
            `confidence=${extracted.confidence} ` +
            `type=${JSON.stringify(extracted.type)}`
        );
    }

    console.log('\n======================================================');
    console.log(' RESULTADO');
    console.log('======================================================');
    console.log(`Detectados : ${detected}`);
    console.log(`Não detectados : ${undetected}`);
    console.log(`Total : ${tests.length}`);
    console.log('======================================================\n');
}

run().catch(error => {
    console.error('\nERRO FATAL:\n', error);
    process.exit(1);
});
