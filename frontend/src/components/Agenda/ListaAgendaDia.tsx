import { useRef, useEffect } from 'react';
import { format, isToday, parseISO, isBefore, differenceInMinutes } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Agendamento } from '@/hooks/useAgendamento';
import { Calendar as CalendarIcon, Clock, AlignLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ListaAgendaDiaProps {
    diaSelecionado: Date;
    eventos: Agendamento[];
    chats: any[];
    aoEditarAgendamento: (evento: Agendamento) => void;
}

export function ListaAgendaDia({
    diaSelecionado,
    eventos,
    chats,
    aoEditarAgendamento
}: ListaAgendaDiaProps) {
    const scrollRef = useRef<HTMLDivElement>(null);

    // Scroll para a linha do tempo atual se for hoje
    useEffect(() => {
        if (isToday(diaSelecionado) && scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, [diaSelecionado]);

    return (
        <div className="w-full md:w-1/2 flex flex-col bg-slate-50 dark:bg-slate-950">
            <div className="p-6 border-b border-border bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1">
                    {isToday(diaSelecionado) ? 'Hoje' : format(diaSelecionado, 'EEEE', { locale: ptBR })}
                </h2>
                <p className="text-slate-500 capitalize">{format(diaSelecionado, "d 'de' MMMM", { locale: ptBR })}</p>
            </div>

            <div className="md:flex-1 md:overflow-y-auto p-6 relative custom-scrollbar">
                {eventos.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50">
                        <CalendarIcon className="w-12 h-12 mb-4 stroke-1" />
                        <p>Nenhum agendamento para este dia.</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {eventos.map((evento, index) => {
                            // Lógica para linha do tempo
                            const agora = new Date();
                            const inicioEvento = parseISO(evento.data_inicio);
                            const proximoEvento = eventos[index + 1] ? parseISO(eventos[index + 1].data_inicio) : null;
                            const ehHoje = isToday(diaSelecionado);
                            const jaPassou = isBefore(inicioEvento, agora);
                            const proximoEhFuturo = proximoEvento && !isBefore(proximoEvento, agora);
                            const mostrarLinhaAgora = ehHoje && jaPassou && (!proximoEvento || proximoEhFuturo);

                            return (
                                <div key={evento.id}>
                                    <div
                                        onClick={() => aoEditarAgendamento(evento)}
                                        className={cn(
                                            "bg-white dark:bg-slate-900 p-4 rounded-xl border transition-all cursor-pointer group hover:shadow-md relative overflow-hidden",
                                            evento.concluido
                                                ? "border-slate-100 dark:border-slate-800 opacity-60"
                                                : "border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700"
                                        )}
                                    >
                                        <div className="flex items-start justify-between mb-2">
                                            <div className="flex items-center gap-3">
                                                <div className={cn(
                                                    "px-2 py-1 rounded-md text-xs font-bold font-mono tracking-wide",
                                                    evento.concluido
                                                        ? "bg-slate-100 text-slate-500"
                                                        : "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                                                )}>
                                                    {format(parseISO(evento.data_inicio), 'HH:mm')}
                                                </div>
                                                <h3 className={cn("font-semibold text-slate-900 dark:text-slate-100", evento.concluido && "line-through")}>
                                                    {evento.titulo}
                                                </h3>
                                            </div>
                                        </div>

                                        {evento.descricao && (
                                            <p className="text-sm text-slate-500 mb-3 pl-1 border-l-2 border-slate-100 dark:border-slate-800 ml-1">
                                                {evento.descricao}
                                            </p>
                                        )}

                                        <div className="flex items-center gap-2 mb-3 flex-wrap">
                                            {/* Badge de Status */}
                                            {(() => {
                                                const statusMap: Record<string, string> = {
                                                    'PENDENTE': 'bg-yellow-100 text-yellow-700 border-yellow-200',
                                                    'EFETIVADO': 'bg-green-100 text-green-700 border-green-200',
                                                    'NAO_EFETIVADO': 'bg-red-100 text-red-700 border-red-200',
                                                    'REAGENDADO': 'bg-purple-100 text-purple-700 border-purple-200',
                                                    'FOLLOWUP': 'bg-blue-100 text-blue-700 border-blue-200',
                                                    'FECHADO': 'bg-slate-100 text-slate-700 border-slate-200',
                                                    'PERDIDO': 'bg-orange-100 text-orange-700 border-orange-200',
                                                };
                                                const statusLabel: Record<string, string> = {
                                                    'PENDENTE': 'Pendente',
                                                    'EFETIVADO': 'Efetivado',
                                                    'NAO_EFETIVADO': 'Não Efetivado',
                                                    'REAGENDADO': 'Reagendado',
                                                    'FOLLOWUP': 'Follow-up',
                                                    'FECHADO': 'Fechado',
                                                    'PERDIDO': 'Perdido',
                                                };
                                                const st = evento.status || 'PENDENTE';
                                                return (
                                                    <span className={cn("text-[10px] uppercase font-bold px-2 py-0.5 rounded border", statusMap[st] || statusMap['PENDENTE'])}>
                                                        {statusLabel[st] || st}
                                                    </span>
                                                );
                                            })()}
                                        </div>

                                        <div className="flex items-center gap-4 text-xs text-slate-400">
                                            <div className="flex items-center gap-1.5">
                                                <Clock className="w-3.5 h-3.5" />
                                                <span>
                                                    {differenceInMinutes(parseISO(evento.data_fim || evento.data_inicio), parseISO(evento.data_inicio))} min
                                                </span>
                                            </div>
                                            {evento.contato_id && (
                                                <div className="flex items-center gap-1.5 text-blue-500/80">
                                                    <AlignLeft className="w-3.5 h-3.5" />
                                                    <span>
                                                        {chats.find(c => c.id === evento.contato_id)?.name || evento.contato_id.split('@')[0]}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Linha Vermelha de Agora */}
                                    {
                                        mostrarLinhaAgora && (
                                            <div ref={scrollRef} className="flex items-center gap-4 my-6 opacity-80">
                                                <span className="text-xs font-bold text-red-500 whitespace-nowrap">
                                                    {format(new Date(), 'HH:mm')}
                                                </span>
                                                <div className="h-px bg-red-500 flex-1 relative">
                                                    <div className="absolute -right-1 -top-1 w-2 h-2 rounded-full bg-red-500" />
                                                </div>
                                            </div>
                                        )
                                    }
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

        </div>
    );
}
