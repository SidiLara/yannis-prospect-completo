import { useState, useEffect } from 'react';
import { socket } from '@/services/socket';

export interface Agendamento {
    id: number;
    titulo: string;
    descricao: string | null;
    data_inicio: string; // ISO string
    data_fim?: string | null; // ISO string
    contato_id: string | null;
    status?: 'PENDENTE' | 'EFETIVADO' | 'NAO_EFETIVADO' | 'REAGENDADO' | 'FECHADO' | 'PERDIDO' | 'FOLLOWUP';
    concluido: boolean;
    criado_em: string;
}

export function useAgendamento() {
    const [agendamentos, setAgendamentos] = useState<Agendamento[]>([]);

    useEffect(() => {
        // Listeners Socket.IO
        socket.on('schedules_list', (lista: Agendamento[]) => {
            setAgendamentos(lista);
        });

        socket.on('schedule_created', (novo: Agendamento) => {
            setAgendamentos(prev => [...prev, novo]);
        });

        socket.on('schedule_updated', (atualizado: Partial<Agendamento> & { id: number }) => {
            setAgendamentos(prev => prev.map(a => a.id === atualizado.id ? { ...a, ...atualizado } : a));
        });

        socket.on('schedule_deleted', (id: number) => {
            setAgendamentos(prev => prev.filter(a => a.id !== id));
        });

        // Pedir lista inicial
        socket.emit('request_schedules');

        return () => {
            socket.off('schedules_list');
            socket.off('schedule_created');
            socket.off('schedule_updated');
            socket.off('schedule_deleted');
        };
    }, []);

    const criarAgendamento = (dados: Omit<Agendamento, 'id' | 'criado_em' | 'concluido'>) => {
        socket.emit('schedule_create', dados);
    };

    const atualizarAgendamento = (id: number, dados: Partial<Agendamento>) => {
        socket.emit('schedule_update', { id, ...dados });
    };

    const deletarAgendamento = (id: number) => {
        if (confirm('Tem certeza que deseja excluir este agendamento?')) {
            socket.emit('schedule_delete', id);
        }
    };

    const alternarConclusao = (agendamento: Agendamento) => {
        atualizarAgendamento(agendamento.id, { concluido: !agendamento.concluido });
    };

    return {
        agendamentos,
        criarAgendamento,
        atualizarAgendamento,
        deletarAgendamento,
        alternarConclusao
    };
}
