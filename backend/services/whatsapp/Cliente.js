const { Client, LocalAuth } = require('whatsapp-web.js');
const QRCode = require('qrcode');

class Cliente {
    constructor(io) {
        this.io = io;
        this.status = 'DISCONNECTED'; // DISCONNECTED, QR_CODE, READY
        this.qrCode = null;

        this.cliente = new Client({
            authStrategy: new LocalAuth(),
            puppeteer: {
                args: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-dev-shm-usage',
                    '--disable-accelerated-2d-canvas',
                    '--no-first-run',
                    '--no-zygote',
                    '--disable-gpu'
                ],
                headless: true
            }
        });

        this.configurarOuvintes();
    }

    configurarOuvintes() {
        this.cliente.on('qr', async (qr) => {
            console.log('QR Recebido');
            this.status = 'QR_CODE';
            try {
                this.qrCode = await QRCode.toDataURL(qr);
                this.io.emit('qr', this.qrCode);
                this.io.emit('status', this.status);
            } catch (err) {
                console.error('Erro ao gerar QR', err);
            }
        });

        this.cliente.on('ready', () => {
            console.log('Cliente WhatsApp está pronto!');
            this.status = 'READY';
            this.qrCode = null;
            this.io.emit('status', this.status);
            this.io.emit('qr', null);
        });

        this.cliente.on('authenticated', () => {
            console.log('Cliente WhatsApp autenticado');
        });

        this.cliente.on('auth_failure', (msg) => {
            console.error('FALHA DE AUTENTICAÇÃO', msg);
            this.status = 'DISCONNECTED';
            this.io.emit('status', this.status);
        });

        this.cliente.on('disconnected', (motivo) => {
            console.log('Cliente foi desconectado', motivo);
            this.status = 'DISCONNECTED';
            this.io.emit('status', this.status);
            // Reinicializar para permitir nova conexão
            this.cliente.initialize();
        });

        // Ouvinte de novas mensagens (recebidas ou enviadas por outro dispositivo)
        this.cliente.on('message_create', async (msg) => {
            try {
                // Ignora mensagens de status (e.g. "fulano entrou no grupo")
                if (msg.isStatus) return;

                const chat = await msg.getChat();

                // Emite evento para o frontend com a mensagem completa
                this.io.emit('message_received', {
                    chatId: chat.id._serialized,
                    message: msg
                });

                // Opcional: Emite atualização da lista de chats (menos performático, mas garante sincronia)
                // Idealmente o frontend atualiza a lista baseado na mensagem recebida
                // const chats = await this.cliente.getChats();
                // this.io.emit('chats_list', chats);
            } catch (e) {
                console.error('Erro ao processar nova mensagem:', e);
            }
        });
    }

    inicializar() {
        console.log('Inicializando Cliente WhatsApp...');
        this.cliente.initialize();
    }

    obterStatus() {
        return { status: this.status, qrCode: this.qrCode };
    }

    async reiniciar() {
        console.log('Reiniciando Cliente WhatsApp...');
        try {
            await this.cliente.destroy();
        } catch (e) { console.error('Erro ao destruir cliente:', e); }

        this.status = 'DISCONNECTED';
        this.qrCode = null;
        this.io.emit('status', this.status);
        this.cliente.initialize();
    }
}

module.exports = Cliente;
