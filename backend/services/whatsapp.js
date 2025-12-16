const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const QRCode = require('qrcode');
const QueueService = require('./queue');

class WhatsAppClient {
    constructor(io) {
        this.io = io;
        this.client = new Client({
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
            // webVersionCache removed to allow auto-detection/latest
        });

        this.status = 'DISCONNECTED'; // DISCONNECTED, QR_CODE, READY
        this.qrCode = null;
        this.queue = new QueueService(this.client, this.io); // Initialize Queue

        this.setupListeners();
    }
    // ... (rest of methods)

    async sendVoiceMessage(chatId, base64Audio) {
        if (this.status !== 'READY') return { success: false, error: 'Client not ready' };

        const media = new MessageMedia('audio/webm', base64Audio);

        try {
            // Try sending as PTT (Voice Note) first
            const sent = await this.client.sendMessage(chatId, media, { sendAudioAsVoice: true });
            return { success: true, id: sent.id._serialized, timestamp: sent.timestamp };
        } catch (error) {
            console.error('Error sending as Voice Note (PTT), retrying as Audio File:', error.message);
            try {
                // Fallback: Send as regular audio file
                const sent = await this.client.sendMessage(chatId, media, { sendAudioAsVoice: false });
                return { success: true, id: sent.id._serialized, timestamp: sent.timestamp };
            } catch (retryError) {
                console.error('Error sending audio message (fallback):', retryError);
                return { success: false, error: retryError.message };
            }
        }
    }

    async sendMediaMessage(chatId, file, caption) {
        if (this.status !== 'READY') return { success: false, error: 'Client not ready' };
        try {
            // file: { name, type, data }
            const media = new MessageMedia(file.type, file.data, file.name);
            const sent = await this.client.sendMessage(chatId, media, { caption: caption });
            return { success: true, id: sent.id._serialized, timestamp: sent.timestamp };
        } catch (error) {
            console.error('Error sending media:', error);
            return { success: false, error: error.message };
        }
    }


    setupListeners() {
        this.client.on('qr', async (qr) => {
            console.log('QR Received');
            this.status = 'QR_CODE';
            try {
                this.qrCode = await QRCode.toDataURL(qr);
                this.io.emit('qr', this.qrCode);
                this.io.emit('status', this.status);
            } catch (err) {
                console.error('Error generating QR', err);
            }
        });

        this.client.on('ready', () => {
            console.log('WhatsApp Client is ready!');
            this.status = 'READY';
            this.qrCode = null;
            this.io.emit('status', this.status);
            this.io.emit('qr', null);
        });

        this.client.on('authenticated', () => {
            console.log('WhatsApp Client authenticated');
        });

        this.client.on('auth_failure', (msg) => {
            console.error('AUTHENTICATION FAILURE', msg);
            this.status = 'DISCONNECTED';
            this.io.emit('status', this.status);
        });

        this.client.on('disconnected', (reason) => {
            console.log('Client was disconnected', reason);
            this.status = 'DISCONNECTED';
            this.io.emit('status', this.status);
            // Re-initialize to allow new connection
            this.client.initialize();
        });
    }

    getStatus() {
        return { status: this.status, qrCode: this.qrCode };
    }

    initialize() {
        console.log('Initializing WhatsApp Client...');
        this.client.initialize();
    }

    async getChats() {
        console.log('Getting chats... Status:', this.status);
        if (this.status !== 'READY') {
            console.log('Client not ready, returning empty.');
            return [];
        }
        try {
            const chats = await this.client.getChats();
            let labelMap = {};

            try {
                // Attempt to fetch labels (Business feature)
                if (this.client.getLabels) {
                    const labels = await this.client.getLabels();
                    labels.forEach(l => { labelMap[l.id] = l; });
                }
            } catch (e) {
                // Ignore if not business or not supported
            }

            console.log(`Fetched ${chats.length} chats.`);
            return chats.map(chat => {
                const chatLabels = (chat.labels || []).map(lId => {
                    const label = labelMap[lId];
                    return label ? { name: label.name, color: label.color } : { name: 'Label', color: null };
                });

                return {
                    id: chat.id._serialized,
                    name: chat.name || chat.id.user,
                    unreadCount: chat.unreadCount,
                    lastMessage: chat.lastMessage ? {
                        body: chat.lastMessage.body,
                        timestamp: chat.lastMessage.timestamp,
                        type: chat.lastMessage.type
                    } : null,
                    isGroup: chat.isGroup,
                    labels: chatLabels
                };
            });
        } catch (error) {
            console.error('Error fetching chats:', error);
            return [];
        }
    }

    async getMessages(chatId, limit = 50) {
        if (this.status !== 'READY') return [];
        try {
            const chat = await this.client.getChatById(chatId);
            const messages = await chat.fetchMessages({ limit });

            // Process messages in parallel to resolve contacts
            const processedMessages = await Promise.all(messages.map(async (msg) => {
                let authorName = null;
                let authorColor = null;

                if (chat.isGroup && !msg.fromMe) {
                    try {
                        const contact = await this.client.getContactById(msg.author);
                        authorName = contact.name || contact.pushname || contact.shortName || contact.number;

                        // Fallback: If still no name, try to format the number nicely
                        if (!authorName) {
                            authorName = msg.author.split('@')[0];
                        }

                        // Generate a persistent color based on user ID
                        const colors = ['text-red-500', 'text-orange-500', 'text-amber-500', 'text-green-500', 'text-teal-500', 'text-blue-500', 'text-indigo-500', 'text-purple-500', 'text-pink-500'];
                        const hash = msg.author.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
                        authorColor = colors[hash % colors.length];
                    } catch (e) {
                        authorName = msg.author.split('@')[0];
                    }
                }

                return {
                    id: msg.id._serialized,
                    from: msg.from,
                    to: msg.to,
                    author: msg.author,
                    authorName,
                    authorColor,
                    body: msg.body,
                    type: msg.type, // chat, image, video, ptt, vcard
                    hasMedia: msg.hasMedia,
                    timestamp: msg.timestamp,
                    fromMe: msg.fromMe,
                    vCards: msg.vCards
                };
            }));

            return processedMessages;
        } catch (error) {
            console.error('Error fetching messages:', error);
            return [];
        }
    }

    async getMessageMedia(msgId) {
        try {
            const msg = await this.client.getMessageById(msgId);
            if (!msg || !msg.hasMedia) return null;

            const media = await msg.downloadMedia();
            if (!media) return null; // Handle cases where media is no longer available

            return {
                mimetype: media.mimetype,
                data: media.data,
                filename: media.filename
            };
        } catch (error) {
            console.error('Error downloading media:', error);
            return null;
        }
    }

    async sendMessage(chatId, message) {
        if (this.status !== 'READY') return { success: false, error: 'Client not ready' };
        try {
            const sent = await this.client.sendMessage(chatId, message);
            return { success: true, id: sent.id._serialized, timestamp: sent.timestamp };
        } catch (error) {
            console.error('Error sending message:', error);
            return { success: false, error: error.message };
        }
    }

    queueMessages(data) {
        // Delegate to QueueService
        this.queue.addBatch(data);
    }

    async restart() {
        console.log('Restarting WhatsApp Client...');
        try {
            await this.client.destroy();
        } catch (e) { console.error('Error destroying client:', e); }

        this.status = 'DISCONNECTED';
        this.qrCode = null;
        this.io.emit('status', this.status);
        this.client.initialize();
    }
}

module.exports = WhatsAppClient;
