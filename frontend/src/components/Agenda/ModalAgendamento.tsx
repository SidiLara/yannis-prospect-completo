import { useState, useEffect } from 'react';
import { useAgendamento, Agendamento } from '@/hooks/useAgendamento';
import { X, Trash } from 'lucide-react';
import { format, addHours, parseISO } from 'date-fns';

// Sub-componentes
import { InfoCliente } from './InfoCliente';
import { FormularioAgendamento } from './FormularioAgendamento';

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

    useEffect(() => {
        if (aberto) {
            if (eventoExistente) {
                // Load existing data
                const start = parseISO(eventoExistente.data_inicio);
                setTitulo(eventoExistente.titulo);
                setDescricao(eventoExistente.descricao || '');
                setDataInicio(format(start, 'yyyy-MM-dd'));
                setHoraInicio(format(start, 'HH:mm'));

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

                const end = addHours(nextHour, 1);
                setDataFim(format(now, 'yyyy-MM-dd'));
                setHoraFim(format(end, 'HH:mm'));
            }
        }
    }, [aberto, eventoExistente]);

    const salvar = (e: React.FormEvent) => {
        e.preventDefault();

        const inicio = new Date(`${dataInicio}T${horaInicio}`);
        const fim = new Date(`${dataFim}T${horaFim}`);

        if (fim <= inicio) {
            alert('A data final deve ser maior que a inicial.');
            return;
        }

        const dados = {
            titulo,
            descricao,
            data_inicio: inicio.toISOString(),
            data_fim: fim.toISOString(),
            contato_id: contatoId || eventoExistente?.contato_id || null
        };

        if (eventoExistente) {
            atualizarAgendamento(eventoExistente.id, dados);
        } else {
            criarAgendamento(dados);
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

                <div className="p-6 border-t border-border bg-slate-50 dark:bg-slate-800/50 flex justify-between items-center translate-y-0">
                    <div>
                        {eventoExistente && (
                            <button
                                type="button"
                                onClick={() => {
                                    if (confirm('Tem certeza que deseja excluir esse agendamento?')) {
                                        deletarAgendamento(eventoExistente.id);
                                        aoFechar();
                                    }
                                }}
                                className="group p-2.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                                title="Excluir Agendamento"
                            >
                                <Trash className="w-5 h-5 group-hover:scale-110 transition-transform" />
                            </button>
                        )}
                    </div>

                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={aoFechar}
                            className="px-5 py-2.5 text-slate-600 hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-200 rounded-xl font-medium transition-all"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            form="form-agendamento"
                            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium shadow-md shadow-blue-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                        >
                            Salvar Agendamento
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
