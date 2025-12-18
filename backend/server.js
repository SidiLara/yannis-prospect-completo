const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const cors = require('cors');
const ServicoWhatsApp = require('./services/whatsapp');
const AgendamentoService = require('./services/agendamento');
const NotificadorService = require('./services/notificador');

const app = express();
const server = http.createServer(app);

// Cors configuration for frontend
app.use(cors({
    origin: "*", // Allow any origin (for mobile/LAN access)
    methods: ["GET", "POST"]
}));

const io = new Server(server, {
    cors: {
        origin: "*", // Allow any origin (for mobile/LAN access)
        methods: ["GET", "POST"]
    },
    maxHttpBufferSize: 100 * 1024 * 1024 // 100MB
});

// Initialize WhatsApp Service
const whatsapp = new ServicoWhatsApp(io);
NotificadorService.iniciarNotificador(io);

io.on('connection', (socket) => {
    console.log('Frontend connected:', socket.id);

    // Send current status immediately on connection
    const currentStatus = whatsapp.getStatus();
    console.log(`Sending initial status to ${socket.id}: ${currentStatus.status}`);
    socket.emit('status', currentStatus.status);
    if (currentStatus.qrCode) {
        socket.emit('qr', currentStatus.qrCode);
    }

    // Allow frontend to explicitly request status
    socket.on('request_status', () => {
        const s = whatsapp.getStatus();
        console.log(`Status requested by ${socket.id}. Sending: ${s.status}`);
        socket.emit('status', s.status);
        if (s.qrCode) socket.emit('qr', s.qrCode);
    });

    socket.on('disconnect', () => {
        console.log('Frontend disconnected:', socket.id);
    });

    // Handle Mass Send Request
    socket.on('send_mass', async (data) => {
        // data: { numbers: string[], message: string, items?: any[], minDelay: number, maxDelay: number }
        console.log('Received mass send request:', data.items ? `Items count: ${data.items.length}` : `Numbers count: ${data.numbers?.length}`);

        if (data.items) {
            whatsapp.queue.addBatch({ items: data.items, minDelay: data.minDelay, maxDelay: data.maxDelay });
        } else {
            whatsapp.queueMessages(data);
        }
    });

    // Handle Chat Requests
    socket.on('request_chats', async () => {
        const chats = await whatsapp.getChats();
        socket.emit('chats_list', chats);
    });

    socket.on('request_group_participants', async ({ groupId, excludeAdmins }) => {
        console.log(`Fetching participants for group ${groupId}, excludeAdmins: ${excludeAdmins}`);
        const participants = await whatsapp.getGroupParticipants(groupId, excludeAdmins);
        socket.emit('group_participants_response', { groupId, participants });
    });

    socket.on('request_messages', async ({ chatId }) => {
        const messages = await whatsapp.getMessages(chatId);
        socket.emit('messages_list', { chatId, messages });
    });

    socket.on('request_media', async ({ msgId }) => {
        const media = await whatsapp.getMessageMedia(msgId);
        socket.emit('media_response', { msgId, media });
    });

    socket.on('send_message', async ({ chatId, message }) => {
        console.log(`Sending message to ${chatId}: ${message}`);
        const result = await whatsapp.sendMessage(chatId, message);
        // After sending, refresh messages for this chat
        if (result.success) {
            const messages = await whatsapp.getMessages(chatId);
            socket.emit('messages_list', { chatId, messages });
            // Also refresh chat list to show updated last message
            const chats = await whatsapp.getChats();
            socket.emit('chats_list', chats);
        }
    });

    socket.on('send_voice', async ({ chatId, audio }) => {
        console.log(`Received send_voice request for chatId: ${chatId}, audio length: ${audio ? audio.length : 0}`);
        const result = await whatsapp.sendVoiceMessage(chatId, audio);
        if (result.success) {
            const messages = await whatsapp.getMessages(chatId);
            io.emit('messages_list', { chatId, messages });
            const chats = await whatsapp.getChats();
            io.emit('chats_list', chats);
        }
    });

    socket.on('send_media', async ({ chatId, file, caption }) => {
        console.log(`Received send_media request for chatId: ${chatId}, file: ${file.name}`);
        const result = await whatsapp.sendMediaMessage(chatId, file, caption);
        if (result.success) {
            const messages = await whatsapp.getMessages(chatId);
            io.emit('messages_list', { chatId, messages });
            const chats = await whatsapp.getChats();
            io.emit('chats_list', chats);
        }
    });

    socket.on('restart_client', async () => {
        console.log('Restart requested by frontend');
        await whatsapp.restart();
    });

    // --- Agendamento / Calendário ---

    // Listar todos ao conectar ou solicitar
    socket.on('request_schedules', async () => {
        try {
            const agendamentos = await AgendamentoService.listar();
            socket.emit('schedules_list', agendamentos);
        } catch (e) {
            console.error('Error listing schedules:', e);
        }
    });

    socket.on('schedule_create', async (dados) => {
        console.log('Creating schedule:', dados);
        try {
            const novo = await AgendamentoService.criar(dados);
            io.emit('schedule_created', novo); // Broadcast para todos
        } catch (e) {
            console.error('Error creating schedule:', e);
        }
    });

    socket.on('schedule_update', async ({ id, ...dados }) => {
        console.log(`Updating schedule ${id}:`, dados);
        try {
            const atualizado = await AgendamentoService.atualizar(id, dados);
            io.emit('schedule_updated', atualizado);
        } catch (e) {
            console.error('Error updating schedule:', e);
        }
    });

    socket.on('schedule_delete', async (id) => {
        console.log(`Deleting schedule ${id}`);
        try {
            await AgendamentoService.deletar(id);
            io.emit('schedule_deleted', id);
        } catch (e) {
            console.error('Error deleting schedule:', e);
        }
    });
});

whatsapp.initialize();

const PORT = 3001;
server.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
});
