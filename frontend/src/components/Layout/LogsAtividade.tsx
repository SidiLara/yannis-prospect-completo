import { Terminal } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogsAtividadeProps {
    logs: any[];
}

export function LogsAtividade({ logs }: LogsAtividadeProps) {
    return (
        <div className="w-[380px] flex flex-col bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 hidden xl:flex shadow-2xl z-20">
            <div className="h-20 px-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h2 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    <Terminal className="w-5 h-5 text-slate-400" />
                    Registro de Atividades
                </h2>
                <span className="text-xs font-mono text-slate-400 px-2 py-1 bg-slate-50 dark:bg-slate-800 rounded">LIVE</span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50 dark:bg-black/20">
                {logs.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                            <Terminal className="w-8 h-8 opacity-20" />
                        </div>
                        <p className="text-sm">Aguardando início...</p>
                    </div>
                )}
                {logs.map((log, i) => (
                    <div key={i} className="group relative bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700/50 hover:shadow-md transition-all">
                        <div className="absolute left-0 top-4 w-1 h-8 rounded-r-lg bg-slate-200 dark:bg-slate-700 group-hover:bg-primary transition-colors" />
                        <div className="flex justify-between items-start mb-2 pl-3">
                            <span className={cn(
                                "text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider",
                                log.status === 'SUCCESS' && "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300",
                                log.status === 'FAILED' && "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300",
                                log.status === 'PENDING' && "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                            )}>{log.status}</span>
                            <span className="text-[10px] text-slate-400 font-mono">{new Date(log.timestamp).toLocaleTimeString()}</span>
                        </div>
                        <div className="pl-3 font-mono text-sm text-slate-700 dark:text-slate-300">{log.number}</div>
                        {log.error && <div className="pl-3 mt-2 text-xs text-red-500 bg-red-50 dark:bg-red-900/20 p-2 rounded-lg">{log.error}</div>}
                    </div>
                ))}
            </div>
        </div>
    );
}
