class Busca {
    constructor(clientePrincipal) {
        this.clientePrincipal = clientePrincipal;
    }

    get cliente() {
        return this.clientePrincipal.cliente;
    }

    get status() {
        return this.clientePrincipal.status;
    }

    async buscarChats() {
        console.log('Buscando chats... Status:', this.status);
        if (this.status !== 'READY') {
            console.log('Cliente não está pronto, retornando vazio.');
            return [];
        }
        try {
            const chats = await this.cliente.getChats();
            let mapaLabels = {};

            try {
                // Tenta buscar labels (funcionalidade Business)
                if (this.cliente.getLabels) {
                    const labels = await this.cliente.getLabels();
                    labels.forEach(l => { mapaLabels[l.id] = l; });
                }
            } catch (e) {
                // Ignorar se não for business ou não suportado
            }

            console.log(`Buscados ${chats.length} chats.`);

            const chatsProcessados = await Promise.all(chats.map(async (chat) => {
                const labelsChat = (chat.labels || []).map(lId => {
                    const label = mapaLabels[lId];
                    return label ? { name: label.name, color: label.color } : { name: 'Etiqueta', color: null };
                });

                let nomeChat = chat.name;

                // Tentar obter nome do contato/pushname se não houver nome definido (e não for grupo com nome)
                if ((!nomeChat || nomeChat === chat.id.user) && !chat.isGroup) {
                    try {
                        const contato = await chat.getContact();
                        nomeChat = contato.name || contato.pushname || contato.shortName || nomeChat;
                    } catch (e) {
                        console.error(`Erro ao buscar contato para chat ${chat.id.user}`, e);
                    }
                }

                return {
                    id: chat.id._serialized,
                    name: nomeChat || chat.formattedTitle || chat.id.user,
                    unreadCount: chat.unreadCount,
                    lastMessage: chat.lastMessage ? {
                        body: chat.lastMessage.body,
                        timestamp: chat.lastMessage.timestamp,
                        type: chat.lastMessage.type
                    } : null,
                    isGroup: chat.isGroup,
                    labels: labelsChat
                };
            }));

            return chatsProcessados;
        } catch (erro) {
            console.error('Erro ao buscar chats:', erro);
            return [];
        }
    }

    async buscarMensagens(chatId, limite = 50) {
        if (this.status !== 'READY') return [];
        try {
            const chat = await this.cliente.getChatById(chatId);
            const mensagens = await chat.fetchMessages({ limit: limite });

            // Processar mensagens em paralelo para resolver contatos
            const mensagensProcessadas = await Promise.all(mensagens.map(async (msg) => {
                let nomeAutor = null;
                let corAutor = null;

                if (chat.isGroup && !msg.fromMe) {
                    try {
                        const contato = await this.cliente.getContactById(msg.author);
                        nomeAutor = contato.name || contato.pushname || contato.shortName || contato.number;

                        // Fallback: Se ainda não tiver nome, tentar formatar o número
                        if (!nomeAutor) {
                            nomeAutor = msg.author.split('@')[0];
                        }

                        // Gerar uma cor persistente baseada no ID do usuário
                        const cores = ['text-red-500', 'text-orange-500', 'text-amber-500', 'text-green-500', 'text-teal-500', 'text-blue-500', 'text-indigo-500', 'text-purple-500', 'text-pink-500'];
                        const hash = msg.author.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
                        corAutor = cores[hash % cores.length];
                    } catch (e) {
                        nomeAutor = msg.author.split('@')[0];
                    }
                }

                return {
                    id: msg.id._serialized,
                    from: msg.from,
                    to: msg.to,
                    author: msg.author,
                    authorName: nomeAutor,
                    authorColor: corAutor,
                    body: msg.body,
                    type: msg.type, // chat, image, video, ptt, vcard
                    hasMedia: msg.hasMedia,
                    timestamp: msg.timestamp,
                    fromMe: msg.fromMe,
                    vCards: msg.vCards
                };
            }));

            return mensagensProcessadas;
        } catch (erro) {
            console.error('Erro ao buscar mensagens:', erro);
            return [];
        }
    }

    async buscarMidiaMensagem(msgId) {
        try {
            const msg = await this.cliente.getMessageById(msgId);
            if (!msg || !msg.hasMedia) return null;

            const media = await msg.downloadMedia();
            if (!media) return null; // Tratar casos onde a mídia não está mais disponível

            return {
                mimetype: media.mimetype,
                data: media.data,
                filename: media.filename
            };
        } catch (erro) {
            console.error('Erro ao baixar mídia:', erro);
            return null;
        }
    }

    async buscarParticipantesGrupo(groupId) {
        if (this.status !== 'READY') return [];
        try {
            const chat = await this.cliente.getChatById(groupId);
            if (!chat.isGroup) return [];

            // Extrair números dos participantes
            return chat.participants.map(p => p.id.user);
        } catch (erro) {
            console.error('Erro ao buscar participantes do grupo:', erro);
            return [];
        }
    }
}

module.exports = Busca;
