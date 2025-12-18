const db = require('./database');

// Intervalo de verificação (1 minuto)
const INTERVALO_CHECK = 60 * 1000;

// Tempo de antecedência para notificar (30 minutos em milissegundos)
const ANTECEDENCIA_NOTIFICACAO = 30 * 60 * 1000;

function iniciarNotificador(io) {
    console.log('🔔 Serviço de Notificações Iniciado');

    setInterval(() => {
        verificarAgendamentos(io);
    }, INTERVALO_CHECK);
}

function verificarAgendamentos(io) {
    const agora = new Date();
    const tempoLimite = new Date(agora.getTime() + ANTECEDENCIA_NOTIFICACAO);

    // Converter para string ISO (formato do banco) para comparação simples
    // Ajuste para fuso horário local pode ser necessário dependendo de como foi salvo
    // Assumindo que o banco salva em ISO string (UTC ou Local com offset)

    // Na verdade, a comparação ideal com strings de data no SQLite é meio chata.
    // Vamos pegar todos os pendentes não notificados e filtrar no código para garantir,
    // ou fazer uma query buscando por range.

    // Query: Data Inicio <= (Agora + 30min) E Data Inicio > Agora E Notificado = 0 E Status = PENDENTE

    const query = `
        SELECT * FROM agendamentos 
        WHERE status = 'PENDENTE' 
        AND notificado = 0
    `;

    db.all(query, [], (err, rows) => {
        if (err) {
            console.error('Erro ao verificar agendamentos:', err);
            return;
        }

        rows.forEach(agendamento => {
            const dataInicio = new Date(agendamento.data_inicio);

            // Calcula diferença em minutos
            const diffMs = dataInicio - agora;
            const diffMinutos = Math.floor(diffMs / 1000 / 60);

            // Se faltar entre 0 e 31 minutos (margem de segurança), notifica
            if (diffMinutos <= 30 && diffMinutos >= 0) {
                enviarNotificacao(io, agendamento);
            }
        });
    });
}

function enviarNotificacao(io, agendamento) {
    console.log(`🔔 Enviando notificação para agendamento ${agendamento.id}: ${agendamento.titulo}`);

    // Emite evento para o socket
    io.emit('agendamento_lembrete', agendamento);

    // Marca como notificado no banco
    const updateQuery = `UPDATE agendamentos SET notificado = 1 WHERE id = ?`;
    db.run(updateQuery, [agendamento.id], (err) => {
        if (err) console.error('Erro ao marcar agendamento como notificado:', err);
    });
}

module.exports = { iniciarNotificador };
