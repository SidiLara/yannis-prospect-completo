import { useState, useEffect } from 'react';
import { addMonths, subMonths, parseISO, isSameDay } from 'date-fns';
import { useAgendamento, Agendamento } from '@/hooks/useAgendamento';
import { ModalAgendamento } from './ModalAgendamento';
import { socket } from '@/services/socket';

// Sub-componentes
import { HeaderCalendario } from './HeaderCalendario';
import { GridMensal } from './GridMensal';
import { ListaAgendaDia } from './ListaAgendaDia';

interface CalendarioProps {
    chats?: any[];
    aoIrParaConversa?: (chatId: string) => void;
}

export function Calendario({ chats = [], aoIrParaConversa }: CalendarioProps) {
    const { agendamentos } = useAgendamento();

    // Estado
    const [dataReferencia, setDataReferencia] = useState(new Date());
    const [diaSelecionado, setDiaSelecionado] = useState(new Date());
    const [modalAberto, setModalAberto] = useState(false);
    const [eventoSelecionado, setEventoSelecionado] = useState<Agendamento | undefined>(undefined);

    // Carregar chats para resolver nomes
    useEffect(() => {
        socket.emit('request_chats');
    }, []);

    // Navegação
    const navegarAnterior = () => setDataReferencia(prev => subMonths(prev, 1));
    const navegarProximo = () => setDataReferencia(prev => addMonths(prev, 1));
    const irParaHoje = () => {
        const now = new Date();
        setDataReferencia(now);
        setDiaSelecionado(now);
    };

    // Filtros
    const eventosDoDia = agendamentos
        .filter(a => isSameDay(parseISO(a.data_inicio), diaSelecionado))
        .sort((a, b) => new Date(a.data_inicio).getTime() - new Date(b.data_inicio).getTime());

    // Ações de Agendamento
    const abrirNovoAgendamento = () => {
        setEventoSelecionado(undefined);
        setModalAberto(true);
    };

    const abrirEditarAgendamento = (evento: Agendamento) => {
        setEventoSelecionado(evento);
        setModalAberto(true);
    };

    return (
        <div className="flex-1 w-full flex flex-col md:flex-row h-full bg-slate-50 dark:bg-slate-950 overflow-y-auto md:overflow-hidden relative">

            {/* Coluna Esquerda: Header + Grid */}
            <div className="w-full md:w-1/2 flex flex-col border-b md:border-b-0 md:border-r border-border bg-white dark:bg-slate-900/50 shrink-0">
                <div className="p-6 pb-0">
                    <HeaderCalendario
                        dataReferencia={dataReferencia}
                        aoNavegarAnterior={navegarAnterior}
                        aoNavegarProximo={navegarProximo}
                        aoIrParaHoje={irParaHoje}
                    />
                </div>

                {/* O GridMensal já contém o botão 'Novo Agendamento' no footer e ocupa o resto da altura */}
                <GridMensal
                    dataReferencia={dataReferencia}
                    diaSelecionado={diaSelecionado}
                    agendamentos={agendamentos}
                    aoSelecionarDia={setDiaSelecionado}
                    aoSolicitarNovoAgendamento={abrirNovoAgendamento}
                />
            </div>

            {/* Coluna Direita: Lista do Dia */}
            <ListaAgendaDia
                diaSelecionado={diaSelecionado}
                eventos={eventosDoDia}
                chats={chats}
                aoEditarAgendamento={abrirEditarAgendamento}
            />

            {/* Modal */}
            <ModalAgendamento
                aberto={modalAberto}
                aoFechar={() => setModalAberto(false)}
                eventoExistente={eventoSelecionado}
                nomeContato={eventoSelecionado?.contato_id ? chats.find(c => c.id === eventoSelecionado.contato_id)?.name : undefined}
                aoIrParaConversa={
                    (eventoSelecionado?.contato_id && aoIrParaConversa)
                        ? () => aoIrParaConversa(eventoSelecionado.contato_id!)
                        : undefined
                }
            />
        </div>
    );
}
