import { LayoutDashboard, LogOut, MessageCircle, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface BarraLateralProps {
    vistaAtiva: 'DASHBOARD' | 'CHATS';
    setVistaAtiva: (vista: 'DASHBOARD' | 'CHATS') => void;
    aoReiniciar: () => void;
}

export function BarraLateral({ vistaAtiva, setVistaAtiva, aoReiniciar }: BarraLateralProps) {
    return (
        <div className="w-20 bg-slate-900 text-white flex flex-col items-center py-6 gap-6 shrink-0 z-30 shadow-xl">
            <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-green-900/20">
                <Zap className="w-6 h-6 text-white" fill="white" />
            </div>

            <button
                onClick={() => setVistaAtiva('DASHBOARD')}
                className={cn(
                    "p-3 rounded-xl transition-all duration-200 group relative",
                    vistaAtiva === 'DASHBOARD' ? "bg-white/10 text-white shadow-inner" : "text-slate-400 hover:text-white hover:bg-white/5"
                )}
                title="Painel de Controle"
            >
                <LayoutDashboard className="w-6 h-6" />
                {vistaAtiva === 'DASHBOARD' && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-green-500 rounded-r-full" />}
            </button>
            <button
                onClick={() => setVistaAtiva('CHATS')}
                className={cn(
                    "p-3 rounded-xl transition-all duration-200 group relative",
                    vistaAtiva === 'CHATS' ? "bg-white/10 text-white shadow-inner" : "text-slate-400 hover:text-white hover:bg-white/5"
                )}
                title="Conversas"
            >
                <MessageCircle className="w-6 h-6" />
                {vistaAtiva === 'CHATS' && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-green-500 rounded-r-full" />}
            </button>

            <div className="mt-auto">
                <button
                    onClick={aoReiniciar}
                    className="p-3 rounded-xl hover:bg-red-500/10 text-slate-400 hover:text-red-400 transition-all font-medium"
                    title="Reiniciar Conexão"
                >
                    <LogOut className="w-6 h-6" />
                </button>
            </div>
        </div>
    );
}
