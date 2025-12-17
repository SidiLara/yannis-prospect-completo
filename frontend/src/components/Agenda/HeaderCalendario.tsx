import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface HeaderCalendarioProps {
    dataReferencia: Date;
    aoNavegarAnterior: () => void;
    aoNavegarProximo: () => void;
    aoIrParaHoje: () => void;
}

export function HeaderCalendario({
    dataReferencia,
    aoNavegarAnterior,
    aoNavegarProximo,
    aoIrParaHoje
}: HeaderCalendarioProps) {
    return (
        <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 capitalize">
                {format(dataReferencia, 'MMMM yyyy', { locale: ptBR })}
            </h1>
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
                <button onClick={aoNavegarAnterior} className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded-md transition-all">
                    <ChevronLeft className="w-5 h-5 text-slate-600 dark:text-slate-300" />
                </button>
                <button onClick={aoIrParaHoje} className="px-3 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700 rounded-md transition-all mx-1">
                    Hoje
                </button>
                <button onClick={aoNavegarProximo} className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded-md transition-all">
                    <ChevronRight className="w-5 h-5 text-slate-600 dark:text-slate-300" />
                </button>
            </div>
        </div>
    );
}
