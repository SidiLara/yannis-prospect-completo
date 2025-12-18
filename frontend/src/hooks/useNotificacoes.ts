import { useEffect, useState } from 'react';
import { useConexaoSocket } from './useConexaoSocket';
import { Agendamento } from './useAgendamento';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function useNotificacoes() {
    const { socket } = useConexaoSocket();
    const [permissao, setPermissao] = useState<NotificationPermission>('default');

    useEffect(() => {
        // Verificar permissão atual ao carregar
        if ('Notification' in window) {
            setPermissao(Notification.permission);
        }
    }, []);

    const solicitarPermissao = async () => {
        if (!('Notification' in window)) {
            console.error('Este navegador não suporta notificações de sistema.');
            return;
        }

        const resultado = await Notification.requestPermission();
        setPermissao(resultado);
        return resultado;
    };

    const dispararNotificacao = (agendamento: Agendamento) => {
        if (permissao === 'granted') {
            const dataHora = format(parseISO(agendamento.data_inicio), "dd/MM 'às' HH:mm", { locale: ptBR });

            const n = new Notification(`📅 Lembrete de Agendamento`, {
                body: `${agendamento.titulo}\n${dataHora}`,
                icon: '/logo192.png', // Tenta usar um ícone se existir, senão usa padrão
                tag: `agendamento-${agendamento.id}`, // Evita spam da mesma notificação
                requireInteraction: true // Mantém na tela até o usuário interagir
            });

            n.onclick = () => {
                window.focus();
                n.close();
            };

            // Opcional: Tocar som
            try {
                const audio = new Audio('/notification.mp3'); // Se existir
                audio.play().catch(e => console.log('Autoplay bloqueado ou arquivo inexistente', e));
            } catch (e) {
                // Ignora erro de som
            }
        }
    };

    useEffect(() => {
        if (!socket) return;

        const handleLembrete = (agendamento: Agendamento) => {
            console.log('🔔 Recebido lembrete via socket:', agendamento);

            if (permissao === 'default') {
                // Se ainda não pediu, pede agora (pode ser bloqueado pelo navegador se não for evento de clique)
                // Mas vale tentar ou avisar no console
                console.warn('Permissão de notificação pendente.');
            }

            dispararNotificacao(agendamento);
        };

        socket.on('agendamento_lembrete', handleLembrete);

        return () => {
            socket.off('agendamento_lembrete', handleLembrete);
        };
    }, [socket, permissao]);

    return {
        permissao,
        solicitarPermissao
    };
}
