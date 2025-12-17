const Cliente = require('./Cliente');
const Envio = require('./Envio');
const Busca = require('./Busca');
const QueueService = require('../queue');

class ServicoWhatsApp {
    constructor(io) {
        this.cliente = new Cliente(io);
        this.envio = new Envio(this.cliente);
        this.busca = new Busca(this.cliente);

        // Inicializa a Fila passando o cliente interno do whatsapp-web.js
        this.queue = new QueueService(this.cliente.cliente, io);
    }

    initialize() {
        this.cliente.inicializar();
    }

    getStatus() {
        return this.cliente.obterStatus();
    }

    restart() {
        return this.cliente.reiniciar();
    }

    // Métodos de Envio (Delegados)
    sendMessage(chatId, mensagem) {
        return this.envio.enviarMensagem(chatId, mensagem);
    }

    sendMediaMessage(chatId, arquivo, legenda) {
        return this.envio.enviarMidia(chatId, arquivo, legenda);
    }

    sendVoiceMessage(chatId, base64Audio) {
        return this.envio.enviarMensagemVoz(chatId, base64Audio);
    }

    queueMessages(dados) {
        this.queue.addBatch(dados);
    }

    // Métodos de Busca (Delegados)
    getChats() {
        return this.busca.buscarChats();
    }

    getMessages(chatId, limite) {
        return this.busca.buscarMensagens(chatId, limite);
    }

    getMessageMedia(msgId) {
        return this.busca.buscarMidiaMensagem(msgId);
    }

    getGroupParticipants(groupId) {
        return this.busca.buscarParticipantesGrupo(groupId);
    }
}

module.exports = ServicoWhatsApp;
