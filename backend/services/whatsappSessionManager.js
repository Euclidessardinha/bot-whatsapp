const {
    Client,
    LocalAuth
} = require('whatsapp-web.js');

const qrcode = require('qrcode-terminal');
const QRCode = require('qrcode');

const { exec } = require('child_process');

const fs = require('fs/promises');
const path = require('path');

const {
    getCompanyBySession,
    updateWhatsappSessionStatus,
    updateWhatsappSessionPhone
} = require('./whatsappService');


// =====================================================
// ARMAZENAR TODAS AS SESSÕES ATIVAS
// =====================================================

const sessions = new Map();


// =====================================================
// CONFIGURAÇÃO DO AMBIENTE / CHROME
// =====================================================

/*
 * No Windows local:
 * usamos o Chrome instalado no computador.
 *
 * No Render/Linux:
 * não definimos executablePath.
 * Dessa forma, o Puppeteer pode utilizar o navegador
 * disponível no ambiente.
 */

const isWindows = process.platform === 'win32';

const isRender =
    process.env.RENDER === 'true' ||
    process.env.RENDER === '1';

const isProduction =
    process.env.NODE_ENV === 'production' ||
    isRender ||
    process.platform === 'linux';

const CHROME_PATH =
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';


const puppeteerConfig = {
    /*
     * No computador local:
     * navegador visível para facilitar os testes.
     *
     * No Render:
     * headless para reduzir recursos.
     */
    headless: isProduction,

    args: [

        // =================================================
        // SEGURANÇA / RENDER
        // =================================================

        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',


        // =================================================
        // GPU
        // =================================================

        /*
         * WhatsApp Web não precisa de aceleração gráfica
         * para o nosso bot.
         *
         * --in-process-gpu evita manter um processo GPU
         * separado consumindo memória do container.
         */
        '--disable-gpu',
        '--disable-gpu-compositing',
        '--in-process-gpu',
        '--disable-software-rasterizer',


        // =================================================
        // PROCESSOS / INICIALIZAÇÃO
        // =================================================

        '--no-first-run',
        '--no-zygote',
        '--disable-extensions',
        '--disable-default-apps',
        '--no-default-browser-check',
        '--disable-component-update',
        '--disable-sync',


        // =================================================
        // ATIVIDADE EM BACKGROUND
        // =================================================

        '--disable-background-networking',
        '--disable-background-timer-throttling',
        '--disable-backgrounding-occluded-windows',
        '--disable-renderer-backgrounding',
        '--disable-notifications',
        '--disable-translate',
        '--disable-features=Translate,BackForwardCache',


        // =================================================
        // TELEMETRIA / SERVIÇOS NÃO NECESSÁRIOS
        // =================================================

        '--metrics-recording-only',
        '--no-pings',
        '--disable-hang-monitor',
        '--disable-prompt-on-repost',
        '--disable-crash-reporter',


        // =================================================
        // PROCESSOS CHROMIUM
        // =================================================

        /*
         * Manter somente um renderer principal.
         *
         * Não usamos --single-process porque pode causar
         * instabilidade no WhatsApp Web.
         */
        '--renderer-process-limit=1',


        // =================================================
        // LIMITAR HEAP JAVASCRIPT DO RENDERER
        // =================================================

        /*
         * Impede que o V8 dentro do renderer cresça
         * indefinidamente.
         *
         * 256 MB é um limite inicial conservador para
         * um container de 512 MB.
         */
        '--js-flags=--max-old-space-size=256'
    ],

    // =================================================
    // TIMEOUT DO PROTOCOLO CDP
    // =================================================
    protocolTimeout: 180000
};


/*
 * Somente no Windows local usamos o caminho fixo
 * do Chrome instalado.
 *
 * No Render/Linux NÃO colocamos executablePath.
 */
if (isWindows && !isProduction) {
    puppeteerConfig.executablePath = CHROME_PATH;
} else if (isProduction) {
    const puppeteer = require('puppeteer');

    puppeteerConfig.executablePath = puppeteer.executablePath();

    console.log(
        `🌐 Chrome Puppeteer: ${puppeteerConfig.executablePath}`
    );
}


// =====================================================
// DIAGNÓSTICO DOS PROCESSOS CHROMIUM
// =====================================================

function logChromeMemory() {

    /*
     * Este diagnóstico é somente informativo.
     *
     * Não altera o comportamento do Chrome,
     * Puppeteer ou WhatsApp.
     *
     * No Render/Linux usamos "ps" para descobrir
     * quantos processos Chromium existem e quanto
     * cada um está consumindo de memória.
     */

    if (!isProduction) {
        return;
    }


    exec(
        "ps -eo pid,ppid,rss,comm,args | grep -E 'chrome|chromium' | grep -v grep",
        (error, stdout) => {

            if (error || !stdout.trim()) {
                return;
            }


            console.log(
                '🧩 CHROMIUM PROCESSES:'
            );


            stdout
                .trim()
                .split('\n')
                .forEach(line => {

                    const parts =
                        line.trim().split(/\s+/);


                    const pid =
                        parts[0];

                    const ppid =
                        parts[1];

                    const rssKb =
                        Number(parts[2]);

                    const command =
                        parts.slice(3).join(' ');


                    if (!Number.isNaN(rssKb)) {

                        console.log(
                            `   PID ${pid} | PPID ${ppid} | RSS ${(rssKb / 1024).toFixed(1)} MB | ${command.slice(0, 180)}`
                        );
                    }
                });
        }
    );
}


// =====================================================
// MONITORAMENTO DE MEMÓRIA DO CONTAINER
// =====================================================

function logContainerMemory() {

    if (!isProduction) {
        return;
    }

    try {

        const memoryUsage =
            process.memoryUsage();

        const rss =
            memoryUsage.rss;

        /*
         * Limite atual do serviço Render.
         */
        const limit =
            Number(process.env.MEMORY_LIMIT) ||
            512 * 1024 * 1024;


        /*
         * No Linux, cgroup representa melhor a memória
         * realmente utilizada pelo container.
         *
         * Tentamos primeiro cgroup v2.
         */
        exec(
            "cat /sys/fs/cgroup/memory.current 2>/dev/null",
            (error, stdout) => {

                if (
                    !error &&
                    stdout &&
                    stdout.trim()
                ) {

                    const used =
                        Number(stdout.trim());


                    if (Number.isFinite(used)) {

                        const percentage =
                            (used / limit) * 100;


                        console.log(
                            `🧠 CONTAINER MEMORY | Used: ${(used / 1024 / 1024).toFixed(1)} MB | Limit: ${(limit / 1024 / 1024).toFixed(1)} MB | ${percentage.toFixed(1)}% | Node RSS: ${(rss / 1024 / 1024).toFixed(1)} MB`
                        );


                        logChromeMemory();

                        return;
                    }
                }


                /*
                 * Fallback para cgroup v1.
                 */
                exec(
                    "cat /sys/fs/cgroup/memory/memory.usage_in_bytes 2>/dev/null",
                    (fallbackError, fallbackStdout) => {

                        if (
                            !fallbackError &&
                            fallbackStdout &&
                            fallbackStdout.trim()
                        ) {

                            const used =
                                Number(
                                    fallbackStdout.trim()
                                );


                            if (Number.isFinite(used)) {

                                const percentage =
                                    (used / limit) * 100;


                                console.log(
                                    `🧠 CONTAINER MEMORY | Used: ${(used / 1024 / 1024).toFixed(1)} MB | Limit: ${(limit / 1024 / 1024).toFixed(1)} MB | ${percentage.toFixed(1)}% | Node RSS: ${(rss / 1024 / 1024).toFixed(1)} MB`
                                );


                                logChromeMemory();

                                return;
                            }
                        }


                        /*
                         * Último fallback:
                         * mostrar apenas Node RSS.
                         */
                        console.log(
                            `🧠 NODE MEMORY | RSS: ${(rss / 1024 / 1024).toFixed(1)} MB`
                        );


                        logChromeMemory();
                    }
                );
            }
        );

    } catch (error) {

        console.error(
            '⚠️ Erro ao medir memória:',
            error.message
        );
    }
}

// =====================================================
// MONITORAMENTO PERIÓDICO DE MEMÓRIA
// =====================================================

if (isProduction) {

    setInterval(
        logContainerMemory,
        30000
    );
}


// =====================================================
// ATUALIZAR ESTADO LOCAL E NO SUPABASE
// =====================================================

async function updateSessionStatus(
    session,
    status
) {

    session.status = status;

    /*
     * IMPORTANTE:
     *
     * Uma sessão só pode ser atualizada se soubermos
     * a empresa à qual ela pertence.
     *
     * Isso evita alterações sem company_id.
     */

    if (!session.companyId) {

        console.error(
            `❌ Não foi possível atualizar a sessão ${session.sessionName}: companyId não encontrado.`
        );

        return;
    }

    try {

        await updateWhatsappSessionStatus(
            session.companyId,
            session.sessionName,
            status
        );

    } catch (error) {

        console.error(
            `❌ Erro ao atualizar sessão ${session.sessionName}:`,
            error.message
        );
    }
}


// =====================================================
// CRIAR E INICIAR UMA SESSÃO
// =====================================================

async function startSession(
    sessionName,
    onMessage
) {

    if (!sessionName) {
        throw new Error(
            'Nome da sessão obrigatório.'
        );
    }


    // =================================================
    // VALIDAR NOME DA SESSÃO
    // =================================================

    if (!/^[A-Za-z0-9_-]+$/.test(sessionName)) {

        throw new Error(
            'Nome da sessão contém caracteres inválidos.'
        );
    }


    // =================================================
    // VERIFICAR SE A SESSÃO JÁ ESTÁ NA MEMÓRIA
    // =================================================

    if (sessions.has(sessionName)) {

        const existingSession =
            sessions.get(sessionName);

        /*
         * Se ainda estiver em funcionamento,
         * reutilizar a sessão existente.
         */

        if (
            existingSession.status !== 'disconnected' &&
            existingSession.status !== 'auth_failure'
        ) {

            return existingSession;
        }


        /*
         * Se estiver desconectada,
         * limpar o cliente anterior.
         */

        try {

            if (existingSession.client) {

                await existingSession.client.destroy();
            }

        } catch (error) {

            console.log(
                '⚠️ Não foi possível limpar a sessão anterior:',
                error.message
            );
        }

        sessions.delete(sessionName);
    }


    // =================================================
    // DESCOBRIR A EMPRESA DA SESSÃO
    // =================================================

    /*
     * IMPORTANTE:
     *
     * Antes de iniciar o cliente WhatsApp,
     * descobrimos a empresa proprietária da sessão.
     *
     * Assim todos os eventos posteriores terão
     * acesso ao companyId correto.
     */

    let company;

    try {

        company =
            await getCompanyBySession(sessionName);

    } catch (error) {

        console.error(
            `❌ Erro ao localizar empresa da sessão ${sessionName}:`,
            error.message
        );

        throw error;
    }


    if (!company) {

        throw new Error(
            `Nenhuma empresa encontrada para a sessão "${sessionName}".`
        );
    }


    if (!company.company_id) {

        throw new Error(
            `A sessão "${sessionName}" não possui company_id válido.`
        );
    }


    // =================================================
    // CRIAR OBJETO DA SESSÃO
    // =================================================

    const session = {

        sessionName,

        companyId:
            company.company_id,

        company,

        client: null,

        status: 'loading',

        qr: null,

        qrImage: null,

        pairingCode: null,

        pairingCodeGeneratedAt: null,

        phoneNumber: null,

        lastDisconnectReason: null,

        authFailure: null,

        isBeingDeleted: false

    };


    sessions.set(
        sessionName,
        session
    );


    console.log(
        `🔧 Criando Client WhatsApp para ${sessionName}...`
    );


    // =================================================
    // CRIAR CLIENT WHATSAPP
    // =================================================

    const client = new Client({

        authStrategy: new LocalAuth({
            clientId: sessionName
        }),

        puppeteer: puppeteerConfig
    });


    session.client = client;

    session.client = client;


// =================================================
// DIAGNÓSTICO DA SESSÃO
// =================================================

const logSessionDiagnostics = (eventName) => {

    const memory = process.memoryUsage();

    console.log(
        `🧪 WHATSAPP DIAGNÓSTICO | ${sessionName} | EVENTO: ${eventName}`
    );

    console.log(
        `   PID: ${process.pid}`
    );

    console.log(
        `   RSS Node: ${(memory.rss / 1024 / 1024).toFixed(1)} MB`
    );

    console.log(
        `   Heap usado: ${(memory.heapUsed / 1024 / 1024).toFixed(1)} MB`
    );

    console.log(
        `   Heap total: ${(memory.heapTotal / 1024 / 1024).toFixed(1)} MB`
    );

    console.log(
        `   External: ${(memory.external / 1024 / 1024).toFixed(1)} MB`
    );

    console.log(
        `   Session status: ${session.status}`
    );

    console.log(
        `   Auth failure: ${session.authFailure || 'nenhuma'}`
    );

    console.log(
        `   Last disconnect: ${session.lastDisconnectReason || 'nenhum'}`
    );
};


    // =================================================
    // QR CODE
    // =================================================

    client.on(
        'qr',
        async (qr) => {

            console.log(
                `📱 QR Code da sessão: ${sessionName}`
            );


            qrcode.generate(
                qr,
                {
                    small: true
                }
            );


            session.qr = qr;


            try {

                session.qrImage =
                    await QRCode.toDataURL(qr);

            } catch (error) {

                console.error(
                    '❌ Erro ao gerar QR:',
                    error
                );

                session.qrImage = null;
            }


            session.lastDisconnectReason =
                null;

            session.authFailure =
                null;


            await updateSessionStatus(
                session,
                'qr'
            );
        }
    );


    // =================================================
    // CÓDIGO DE ASSOCIAÇÃO
    // =================================================

    client.on(
        'code',
        async (code) => {

            console.log(
                `📱 Código de associação gerado para ${sessionName}: ${code}`
            );

            logSessionDiagnostics('code');


            session.pairingCode =
                code;

            session.pairingCodeGeneratedAt =
                Date.now();


            await updateSessionStatus(
                session,
                'pairing_code'
            );
        }
    );


    // =================================================
    // AUTENTICAÇÃO
    // =================================================

    client.on(
        'authenticated',
        async () => {

            console.log(
                `🔐 Sessão autenticada: ${sessionName}`
            );

            logSessionDiagnostics('authenticated');


            session.qr = null;

            session.qrImage = null;

            session.authFailure = null;


            await updateSessionStatus(
                session,
                'authenticated'
            );
        }
    );


    // =================================================
    // FALHA NA AUTENTICAÇÃO
    // =================================================

    client.on(
        'auth_failure',
        async (message) => {

            console.error(
                `❌ Falha de autenticação (${sessionName}):`,
                message
            );

            logSessionDiagnostics('auth_failure');


            session.authFailure =
                message;

            session.qr = null;

            session.qrImage = null;


            await updateSessionStatus(
                session,
                'auth_failure'
            );
        }
    );


    // =================================================
    // WHATSAPP PRONTO
    // =================================================

    client.on(
        'ready',
        async () => {

            console.log(
                `🤖 WhatsApp conectado: ${sessionName}`
            );

            logSessionDiagnostics('ready');


            // =========================================
            // OBTER NÚMERO REAL DO WHATSAPP
            // =========================================

            try {

                if (
                    client.info &&
                    client.info.wid
                ) {

                    const connectedPhone =
                        client.info.wid.user;


                    if (connectedPhone) {

                        session.phoneNumber =
                            connectedPhone;


                        await updateWhatsappSessionPhone(
                            session.companyId,
                            session.sessionName,
                            connectedPhone
                        );


                        console.log(
                            `📱 Número WhatsApp conectado: ${connectedPhone}`
                        );
                    }
                }

            } catch (phoneError) {

                console.error(
                    `⚠️ Não foi possível guardar o número WhatsApp (${sessionName}):`,
                    phoneError.message
                );
            }


            // =========================================
            // VALIDAR EMPRESA DA SESSÃO
            // =========================================

            try {

                /*
                 * A empresa já foi carregada antes
                 * de iniciar o cliente.
                 *
                 * Fazemos uma nova leitura aqui para
                 * garantir que a associação continua
                 * válida no momento da conexão.
                 */

                const currentCompany =
                    await getCompanyBySession(
                        sessionName
                    );


                if (!currentCompany) {

                    throw new Error(
                        'Empresa associada à sessão não encontrada.'
                    );
                }


                if (
                    currentCompany.company_id !==
                    session.companyId
                ) {

                    throw new Error(
                        'A empresa da sessão foi alterada durante a conexão.'
                    );
                }


                session.company =
                    currentCompany;


                console.log(
                    '🏢 Empresa:',
                    session.company.companies.name
                );


                console.log(
                    '🆔 Company ID:',
                    session.companyId
                );


                // =====================================
                // LIMPAR ESTADOS TEMPORÁRIOS
                // =====================================

                session.qr = null;

                session.qrImage = null;

                session.lastDisconnectReason =
                    null;

                session.pairingCode =
                    null;

                session.pairingCodeGeneratedAt =
                    null;


                await updateSessionStatus(
                    session,
                    'connected'
                );

            } catch (error) {

                console.error(
                    `❌ Erro ao carregar empresa (${sessionName}):`,
                    error
                );


                session.company =
                    null;

                session.lastDisconnectReason =
                    'company_load_failed';


                await updateSessionStatus(
                    session,
                    'disconnected'
                );


                try {

                    await client.destroy();

                } catch (destroyError) {

                    console.error(
                        '⚠️ Erro ao limpar cliente:',
                        destroyError.message
                    );
                }
            }
        }
    );


    // =================================================
    // RECEBER MENSAGENS
    // =================================================

    client.on(
        'message',
        async (message) => {

            if (!session.company) {

                console.error(
                    `❌ Empresa não carregada: ${sessionName}`
                );

                return;
            }


            try {

                await onMessage(
                    message,
                    session
                );

            } catch (error) {

                console.error(
                    `❌ Erro ao processar mensagem (${sessionName}):`,
                    error
                );
            }
        }
    );


    // =================================================
    // DESCONECTAR
    // =================================================

    client.on(
    'disconnected',
    async (reason) => {

        console.log(
            `⚠️ Sessão desconectada (${sessionName}):`,
            reason
        );

        logSessionDiagnostics(
    `disconnected | reason=${reason}`
);


        session.company =
            null;

        session.qr =
            null;

        session.qrImage =
            null;

        session.lastDisconnectReason =
            reason;

        session.pairingCode =
            null;

        session.pairingCodeGeneratedAt =
            null;


        await updateSessionStatus(
            session,
            'disconnected'
        );


        // =================================================
        // RECONEXÃO AUTOMÁTICA
        // =================================================

        console.log(
            `🔄 Reconexão automática agendada para ${sessionName}...`
        );


        if (session.isBeingDeleted) {
    console.log(
        `🗑️ Sessão ${sessionName} está sendo apagada. Reconexão automática cancelada.`
    );
    return;
}


        setTimeout(
            async () => {

                try {

                    const currentSession =
                        sessions.get(sessionName);


                    /*
                     * Se outra sessão já estiver ativa,
                     * não iniciar outra.
                     */

                    if (
                        currentSession &&
                        currentSession.status !== 'disconnected' &&
                        currentSession.status !== 'auth_failure'
                    ) {

                        console.log(
                            `ℹ️ Sessão ${sessionName} já está ativa. Reconexão cancelada.`
                        );

                        return;
                    }


                    console.log(
                        `🔄 Tentando reconectar ${sessionName}...`
                    );


                    await startSession(
                        sessionName,
                        onMessage
                    );


                    console.log(
                        `✅ Reconexão iniciada para ${sessionName}.`
                    );

                } catch (error) {

                    console.error(
                        `❌ Falha na reconexão automática de ${sessionName}:`,
                        error.message
                    );

                }

            },
            5000
        );
    }
);


    // =================================================
    // INICIALIZAR CLIENTE
    // =================================================

    try {

        console.log(
            `🚀 Iniciando sessão ${sessionName}...`
        );

        console.log(
            `🖥️ Ambiente: ${isProduction ? 'produção/Render' : 'desenvolvimento/local'}`
        );

        console.log(
            `🌐 Plataforma: ${process.platform}`
        );

        console.log(
            `👻 Headless: ${puppeteerConfig.headless}`
        );

        if (puppeteerConfig.executablePath) {

            console.log(
                `🌐 Chrome: ${puppeteerConfig.executablePath}`
            );

        } else {

            console.log(
                '🌐 Chrome: navegador gerenciado pelo Puppeteer'
            );
        }


        console.log(
    `🟡 ANTES DO client.initialize(): ${sessionName} | CLIENT=${!!session.client} | STATUS=${session.status} | TIME=${Date.now()}`
);


        await client.initialize();


        console.log(
    `🟢 DEPOIS DO client.initialize(): ${sessionName} | CLIENT=${!!session.client} | STATUS=${session.status} | TIME=${Date.now()}`
);

    } catch (error) {

        console.error(
            `❌ Erro ao iniciar sessão ${sessionName}:`,
            error
        );


        try {

            if (session.client) {

                await session.client.destroy();
            }

        } catch (destroyError) {

            console.error(
                '⚠️ Erro ao limpar cliente após falha:',
                destroyError.message
            );
        }


        session.company =
            null;

        session.qr =
            null;

        session.qrImage =
            null;

        session.pairingCode =
            null;

        session.pairingCodeGeneratedAt =
            null;


        await updateSessionStatus(
            session,
            'disconnected'
        );


        sessions.delete(
            sessionName
        );


        throw error;
    }


    return session;
}



// =====================================================
// AGUARDAR MODEL STORAGE DO WHATSAPP WEB
// =====================================================

async function waitForModelStorage(
    client,
    timeoutMs = 60000
) {

    const startTime =
        Date.now();


    console.log(
        `⏳ Aguardando Model Storage do WhatsApp Web...`
    );


    while (
        Date.now() - startTime <
        timeoutMs
    ) {

        try {

            const page =
                client?.pupPage;


            if (!page) {

                console.log(
                    `⏳ Model Storage: página ainda não disponível...`
                );

            } else {

                const result =
                    await page.evaluate(() => {

                        try {

                            const storageUtils =
                                window.require(
                                    'WAWebModelStorageUtils'
                                );


                            if (
                                !storageUtils ||
                                typeof storageUtils.getStorage !== 'function'
                            ) {

                                return {
                                    ready: false,
                                    reason: 'storage_utils_unavailable'
                                };
                            }


                            const storage =
                                storageUtils.getStorage();


                            return {
                                ready: !!storage
                            };

                        } catch (error) {

                            return {
                                ready: false,
                                reason: String(
                                    error?.message ||
                                    error
                                )
                            };
                        }
                    });


                if (result?.ready) {

                    console.log(
                        `✅ Model Storage PRONTO | ${sessionName} | TIME=${Date.now()}`
                    );


                    return true;
                }


                console.log(
                    `⏳ Model Storage ainda não pronto | ${sessionName} | ${JSON.stringify(result)}`
                );
            }

        } catch (error) {

            console.log(
                `⏳ Aguardando Model Storage | ${sessionName} | ${error.message}`
            );
        }


        await new Promise(
            resolve =>
                setTimeout(resolve, 1000)
        );
    }


    throw new Error(
        `Timeout aguardando Model Storage do WhatsApp Web após ${timeoutMs / 1000}s.`
    );
}




// =====================================================
// GERAR CÓDIGO DE ASSOCIAÇÃO POR NÚMERO
// =====================================================

async function requestSessionPairingCode(
    sessionName,
    phoneNumber
) {

    const session =
        sessions.get(sessionName);


        console.log(
    `🔎 PAIRING REQUEST | ${sessionName} | SESSION=${!!session} | CLIENT=${!!session?.client} | STATUS=${session?.status} | TIME=${Date.now()}`
);


    if (
        !session ||
        !session.client
    ) {

        throw new Error(
            'Sessão não encontrada ou ainda não iniciada.'
        );
    }


    if (
        session.status === 'connected' ||
        session.status === 'authenticated'
    ) {

        throw new Error(
            'Este WhatsApp já está associado.'
        );
    }


    // =================================================
    // LIMPAR TELEFONE
    // =================================================

    const cleanPhone =
        String(phoneNumber || '')
            .replace(/\D/g, '');


    // =================================================
    // VALIDAR TELEFONE
    // =================================================

    if (
        !/^[1-9]\d{7,14}$/.test(
            cleanPhone
        )
    ) {

        throw new Error(
            'Número inválido. Introduza o indicativo do país e o número, apenas com algarismos.'
        );
    }


    try {

        session.phoneNumber =
            cleanPhone;

        session.pairingCode =
            null;


        console.log(
            `📲 A solicitar código para ${cleanPhone}`
        );


        console.log(
    `🚨 ANTES requestPairingCode | ${sessionName} | STATUS=${session.status} | TIME=${Date.now()}`
);


// =================================================
// GARANTIR MODEL STORAGE PRONTO
// =================================================

console.log(
    `🧪 TESTE DIRETO | chamando requestPairingCode agora | ${sessionName} | TIME=${Date.now()}`
);

const code =
    await session.client.requestPairingCode(
        cleanPhone
    );

console.log(
    `🎯 TESTE DIRETO | requestPairingCode RETORNOU | ${sessionName} | CODE=${code} | TIME=${Date.now()}`
);




        session.pairingCode =
            code;


        session.pairingCodeGeneratedAt =
            Date.now();


        await updateSessionStatus(
            session,
            'pairing_code'
        );


        return {
            success: true,
            code
        };

    } catch (error) {

        console.error(
            `❌ Erro ao gerar código (${sessionName}):`,
            error
        );


        throw new Error(
            'Não foi possível gerar o código. Verifique se a sessão está iniciada e tente novamente.'
        );
    }
}


// =====================================================
// DESLIGAR UMA SESSÃO
// =====================================================

async function stopSession(
    sessionName
) {

    const session =
        sessions.get(sessionName);


    if (!session) {
        return false;
    }


    try {

        if (session.client) {

            await session.client.destroy();
        }


        session.company =
            null;

        session.qr =
            null;

        session.qrImage =
            null;


        await updateSessionStatus(
            session,
            'disconnected'
        );


        sessions.delete(
            sessionName
        );


        console.log(
            `🔌 Sessão desligada: ${sessionName}`
        );


        return true;

    } catch (error) {

        console.error(
            `❌ Erro ao desligar sessão ${sessionName}:`,
            error
        );

        throw error;
    }
}


async function deleteSession(
    sessionName
) {
    const session =
        sessions.get(sessionName);

    const authPath =
        path.resolve(
            '.wwebjs_auth',
            `session-${sessionName}`
        );

    try {
        if (session) {
            session.isBeingDeleted = true;

            if (session.client) {
                try {
                    await session.client.destroy();
                } catch (error) {
                    console.warn(
                        `⚠️ Erro ao destruir cliente ${sessionName}:`,
                        error.message
                    );
                }

                session.client = null;
            }

            sessions.delete(
                sessionName
            );
        }

        try {
            await fs.rm(
                authPath,
                {
                    recursive: true,
                    force: true
                }
            );

            console.log(
                `🗑️ Autenticação LocalAuth removida: ${authPath}`
            );
        } catch (error) {
            console.warn(
                `⚠️ Não foi possível remover LocalAuth de ${sessionName}:`,
                error.message
            );
        }

        return true;

    } catch (error) {
        console.error(
            `❌ Erro ao apagar sessão ${sessionName}:`,
            error
        );

        throw error;
    }
}


// =====================================================
// OBTER UMA SESSÃO
// =====================================================

function getSession(
    sessionName
) {

    return (
        sessions.get(sessionName) ||
        null
    );
}


// =====================================================
// LISTAR TODAS AS SESSÕES
// =====================================================

function getAllSessions() {

    return Array.from(
        sessions.values()
    );
}


// =====================================================
// EXPORTAÇÕES
// =====================================================

module.exports = {

    startSession,

    requestSessionPairingCode,

    stopSession,

    deleteSession,

    getSession,

    getAllSessions
};
