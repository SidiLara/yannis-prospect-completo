import { useState, useEffect } from 'react';
import { useAgendamento, Agendamento } from '@/hooks/useAgendamento';
import { X } from 'lucide-react';
import { format, addHours, parseISO, isValid, isBefore } from 'date-fns';

// Sub-componentes
import { InfoCliente } from './InfoCliente';
import { FormularioAgendamento } from './FormularioAgendamento';
import { StatusAgendamento } from './StatusAgendamento';
import { FooterModalAgendamento } from './FooterModalAgendamento';

interface ModalAgendamentoProps {
    aberto: boolean;
    aoFechar: () => void;
    contatoId?: string;
    nomeContato?: string;
    aoIrParaConversa?: () => void;
    eventoExistente?: Agendamento;
}

export function ModalAgendamento({ aberto, aoFechar, contatoId, nomeContato, aoIrParaConversa, eventoExistente }: ModalAgendamentoProps) {
    const { criarAgendamento, atualizarAgendamento, deletarAgendamento } = useAgendamento();

    // Form States
    const [titulo, setTitulo] = useState('');
    const [descricao, setDescricao] = useState('');
    const [dataInicio, setDataInicio] = useState('');
    const [horaInicio, setHoraInicio] = useState('');
    const [dataFim, setDataFim] = useState('');
    const [horaFim, setHoraFim] = useState('');
    const [status, setStatus] = useState<NonNullable<Agendamento['status']>>('PENDENTE');

    useEffect(() => {
        if (aberto) {
            if (eventoExistente) {
                // Load existing data
                const start = parseISO(eventoExistente.data_inicio);
                setTitulo(eventoExistente.titulo);
                setDescricao(eventoExistente.descricao || '');
                setDataInicio(format(start, 'yyyy-MM-dd'));
                setHoraInicio(format(start, 'HH:mm'));
                setStatus(eventoExistente.status || 'PENDENTE');

                if (eventoExistente.data_fim) {
                    const end = parseISO(eventoExistente.data_fim);
                    setDataFim(format(end, 'yyyy-MM-dd'));
                    setHoraFim(format(end, 'HH:mm'));
                } else {
                    const end = addHours(start, 1);
                    setDataFim(format(end, 'yyyy-MM-dd'));
                    setHoraFim(format(end, 'HH:mm'));
                }
            } else {
                // Initialize new
                const now = new Date();
                const nextHour = addHours(now, 1);
                nextHour.setMinutes(0, 0, 0);

                setTitulo('');
                setDescricao('');
                setDataInicio(format(now, 'yyyy-MM-dd'));
                setHoraInicio(format(nextHour, 'HH:mm'));
                setStatus('PENDENTE');

                const end = addHours(nextHour, 1);
                setDataFim(format(now, 'yyyy-MM-dd'));
                setHoraFim(format(end, 'HH:mm'));
            }
        }
    }, [aberto, eventoExistente]);

    // Garantir que Data Fim não seja menor que Data Inicio
    useEffect(() => {
        if (dataInicio && horaInicio && dataFim && horaFim) {
            const inicio = new Date(`${dataInicio}T${horaInicio}`);
            const fim = new Date(`${dataFim}T${horaFim}`);

            if (isValid(inicio) && isValid(fim) && isBefore(fim, inicio)) {
                // Se fim for menor que inicio, ajusta fim para 1h depois do inicio
                const novoFim = addHours(inicio, 1);
                setDataFim(format(novoFim, 'yyyy-MM-dd'));
                setHoraFim(format(novoFim, 'HH:mm'));
            }
        }
    }, [dataInicio, horaInicio, dataFim, horaFim]);

    const salvar = (e: React.FormEvent) => {
        e.preventDefault();

        const inicio = new Date(`${dataInicio}T${horaInicio}`);
        const fim = new Date(`${dataFim}T${horaFim}`);

        if (fim <= inicio) {
            alert('A data final deve ser maior que a inicial.');
            return;
        }

        const dadosComuns = {
            titulo,
            descricao,
            contato_id: contatoId || eventoExistente?.contato_id || null
        };

        if (eventoExistente) {
            // Lógica de Reagendamento (Histórico)
            if (status === 'REAGENDADO' && eventoExistente.status !== 'REAGENDADO') {
                if (confirm('Ao marcar como "Reagendado", um NOVO agendamento será criado para a nova data, e o original será mantido no histórico. Deseja continuar?')) {
                    // 1. Atualiza o original para 'REAGENDADO' (sem mudar datas)
                    atualizarAgendamento(eventoExistente.id, { status: 'REAGENDADO' });

                    // 2. Cria um novo com os dados do form
                    criarAgendamento({
                        ...dadosComuns,
                        data_inicio: inicio.toISOString(),
                        data_fim: fim.toISOString(),
                        status: 'PENDENTE' // Novo começa como pendente
                    });
                } else {
                    return; // Cancelou
                }
            } else {
                // Edição Normal
                atualizarAgendamento(eventoExistente.id, {
                    ...dadosComuns,
                    data_inicio: inicio.toISOString(),
                    data_fim: fim.toISOString(),
                    status
                });
            }
        } else {
            // Criar Novo
            criarAgendamento({
                ...dadosComuns,
                data_inicio: inicio.toISOString(),
                data_fim: fim.toISOString(),
                status
            });
        }

        aoFechar();
    };

    if (!aberto) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
                <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        {eventoExistente ? 'Editar Agendamento' : 'Novo Agendamento'}
                    </h3>
                    <button onClick={aoFechar} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6">
                    <form id="form-agendamento" onSubmit={salvar} className="space-y-6">

                        <InfoCliente
                            nomeContato={nomeContato}
                            eventoExistente={eventoExistente}
                            aoIrParaConversa={aoIrParaConversa}
                        />

                        <StatusAgendamento
                            status={status}
                            setStatus={setStatus}
                            eventoExistente={eventoExistente}
                        />

                        <FormularioAgendamento
                            titulo={titulo} setTitulo={setTitulo}
                            descricao={descricao} setDescricao={setDescricao}
                            dataInicio={dataInicio} setDataInicio={setDataInicio}
                            horaInicio={horaInicio} setHoraInicio={setHoraInicio}
                            dataFim={dataFim} setDataFim={setDataFim}
                            horaFim={horaFim} setHoraFim={setHoraFim}
                        />

                    </form>
                </div>

                <FooterModalAgendamento
                    eventoExistente={eventoExistente}
                    aoFechar={aoFechar}
                    aoDeletar={deletarAgendamento}
                    formId="form-agendamento"
                />
            </div>
        </div>
    );
}
