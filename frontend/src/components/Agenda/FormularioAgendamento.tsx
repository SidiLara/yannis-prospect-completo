import { Calendar, Clock, AlignLeft } from 'lucide-react';

interface FormularioAgendamentoProps {
    titulo: string;
    setTitulo: (v: string) => void;
    descricao: string;
    setDescricao: (v: string) => void;
    dataInicio: string;
    setDataInicio: (v: string) => void;
    horaInicio: string;
    setHoraInicio: (v: string) => void;
    dataFim: string;
    setDataFim: (v: string) => void;
    horaFim: string;
    setHoraFim: (v: string) => void;
}

export function FormularioAgendamento({
    titulo, setTitulo,
    descricao, setDescricao,
    dataInicio, setDataInicio,
    horaInicio, setHoraInicio,
    dataFim, setDataFim,
    horaFim, setHoraFim
}: FormularioAgendamentoProps) {
    return (
        <div className="space-y-6">
            {/* Título */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Título do Evento</label>
                <input
                    type="text"
                    required
                    placeholder="Ex: Reunião com Cliente"
                    value={titulo}
                    onChange={e => setTitulo(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                />
            </div>

            {/* Data e Hora Início */}
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-blue-500" /> Início - Data
                    </label>
                    <input
                        type="date"
                        required
                        value={dataInicio}
                        onChange={e => setDataInicio(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-blue-500" /> Hora
                    </label>
                    <input
                        type="time"
                        required
                        value={horaInicio}
                        onChange={e => setHoraInicio(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                </div>
            </div>

            {/* Data e Hora Fim */}
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-orange-500" /> Fim - Data
                    </label>
                    <input
                        type="date"
                        required
                        value={dataFim}
                        onChange={e => setDataFim(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:ring-2 focus:ring-orange-500 focus:outline-none"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-orange-500" /> Hora
                    </label>
                    <input
                        type="time"
                        required
                        value={horaFim}
                        onChange={e => setHoraFim(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:ring-2 focus:ring-orange-500 focus:outline-none"
                    />
                </div>
            </div>

            {/* Observação */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <AlignLeft className="w-4 h-4" /> Observações
                </label>
                <textarea
                    rows={3}
                    placeholder="Detalhes adicionais..."
                    value={descricao}
                    onChange={e => setDescricao(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all resize-none"
                />
            </div>
        </div>
    );
}
