const { MessageMedia } = require('whatsapp-web.js');

class Envio {
    constructor(clientePrincipal) {
        this.clientePrincipal = clientePrincipal;
    }

    get cliente() {
        return this.clientePrincipal.cliente;
    }

    get status() {
        return this.clientePrincipal.status;
    }

    async enviarMensagem(chatId, mensagem) {
        if (this.status !== 'READY') return { success: false, error: 'Cliente não está pronto' };
        try {
            const enviado = await this.cliente.sendMessage(chatId, mensagem);
            return { success: true, id: enviado.id._serialized, timestamp: enviado.timestamp };
        } catch (error) {
            console.error('Erro ao enviar mensagem:', error);
            return { success: false, error: error.message };
        }
    }

    async enviarMidia(chatId, arquivo, legenda) {
        if (this.status !== 'READY') return { success: false, error: 'Cliente não está pronto' };
        try {
            // arquivo: { name, type/mimetype, data }
            const media = new MessageMedia(arquivo.mimetype || arquivo.type, arquivo.data, arquivo.name || arquivo.filename);
            const enviado = await this.cliente.sendMessage(chatId, media, { caption: legenda });
            return { success: true, id: enviado.id._serialized, timestamp: enviado.timestamp };
        } catch (error) {
            console.error('Erro ao enviar mídia:', error);
            return { success: false, error: error.message };
        }
    }

    async enviarMensagemVoz(chatId, base64Audio) {
        if (this.status !== 'READY') return { success: false, error: 'Cliente não está pronto' };

        const media = new MessageMedia('audio/webm', base64Audio);

        try {
            // Tentar enviar como PTT (Nota de Voz) primeiro
            const enviado = await this.cliente.sendMessage(chatId, media, { sendAudioAsVoice: true });
            return { success: true, id: enviado.id._serialized, timestamp: enviado.timestamp };
        } catch (error) {
            console.error('Erro ao enviar como Nota de Voz (PTT), tentando novamente como Arquivo de Áudio:', error.message);
            try {
                // Fallback: Enviar como arquivo de áudio normal
                const enviado = await this.cliente.sendMessage(chatId, media, { sendAudioAsVoice: false });
                return { success: true, id: enviado.id._serialized, timestamp: enviado.timestamp };
            } catch (erroRetry) {
                console.error('Erro ao enviar mensagem de áudio (fallback):', erroRetry);
                return { success: false, error: erroRetry.message };
            }
        }
    }
}

module.exports = Envio;
