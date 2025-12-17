import {
    format,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    eachDayOfInterval,
    isSameMonth,
    isSameDay,
    parseISO,
    isToday
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Agendamento } from '@/hooks/useAgendamento';
import { Plus } from 'lucide-react';

interface GridMensalProps {
    dataReferencia: Date;
    diaSelecionado: Date;
    agendamentos: Agendamento[];
    aoSelecionarDia: (dia: Date) => void;
    aoSolicitarNovoAgendamento: () => void;
}

export function GridMensal({
    dataReferencia,
    diaSelecionado,
    agendamentos,
    aoSelecionarDia,
    aoSolicitarNovoAgendamento
}: GridMensalProps) {

    // Geração do Grid
    const inicioMes = startOfMonth(dataReferencia);
    const fimMes = endOfMonth(dataReferencia);
    const inicioGrid = startOfWeek(inicioMes, { locale: ptBR });
    const fimGrid = endOfWeek(fimMes, { locale: ptBR });

    const diasDoGrid = eachDayOfInterval({ start: inicioGrid, end: fimGrid });
    const diasDaSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

    // Filtra eventos para o mês (apenas marcador visual)
    const eventosDoMes = agendamentos.filter(a => {
        const data = parseISO(a.data_inicio);
        return data >= inicioGrid && data <= fimGrid;
    });

    return (
        <div className="md:flex-1 flex flex-col p-6 pt-0 md:min-h-0">
            {/* Grid */}
            <div className="grid grid-cols-7 mb-2 shrink-0">
                {diasDaSemana.map(dia => (
                    <div key={dia} className="text-center text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">
                        {dia}
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-1 flex-1 min-h-0">
                {diasDoGrid.map((dia) => {
                    const ehMesAtual = isSameMonth(dia, dataReferencia);
                    const ehHoje = isToday(dia);
                    const ehSelecionado = isSameDay(dia, diaSelecionado);
                    const temEventos = eventosDoMes.some(e => isSameDay(parseISO(e.data_inicio), dia));

                    return (
                        <button
                            key={dia.toISOString()}
                            onClick={() => aoSelecionarDia(dia)}
                            className={cn(
                                "w-full h-full min-h-[40px] flex flex-col items-center justify-center relative transition-all border border-transparent rounded-xl",
                                ehHoje && !ehSelecionado && "text-blue-600 font-bold bg-blue-50 dark:bg-blue-900/20",
                                ehSelecionado
                                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30"
                                    : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300",
                                !ehMesAtual && "opacity-30"
                            )}
                        >
                            <span className="text-sm font-medium">{format(dia, 'd')}</span>
                            {temEventos && (
                                <div className={cn(
                                    "w-1.5 h-1.5 rounded-full mt-1.5",
                                    ehSelecionado ? "bg-white" : "bg-blue-500"
                                )} />
                            )}
                        </button>
                    );
                })}
            </div>

            <div className="mt-4 pt-4 border-t border-border shrink-0">
                <button
                    onClick={aoSolicitarNovoAgendamento}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2"
                >
                    <Plus className="w-5 h-5" />
                    Novo Agendamento
                </button>
            </div>
        </div>
    );
}
