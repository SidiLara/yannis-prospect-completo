import { LayoutDashboard, LogOut, MessageCircle, Zap, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

interface BarraLateralProps {
    vistaAtiva: 'DASHBOARD' | 'CHATS' | 'AGENDA';
    setVistaAtiva: (vista: 'DASHBOARD' | 'CHATS' | 'AGENDA') => void;
    aoReiniciar: () => void;
}

export function BarraLateral({ vistaAtiva, setVistaAtiva, aoReiniciar }: BarraLateralProps) {
    return (
        <div className={cn(
            // Base styles (Colors, alignment)
            "bg-slate-900 text-white flex shrink-0 z-30 shadow-xl",
            // Desktop styles (Sidebar)
            "md:w-20 md:flex-col md:py-6 md:gap-6 md:relative md:h-full md:border-none",
            // Mobile styles (Footer)
            "w-full h-[70px] flex-row items-center justify-around py-0 fixed bottom-0 left-0 border-t border-slate-800"
        )}>
            {/* Logo - Hidden on mobile, visible on desktop */}
            <div className="hidden md:flex w-10 h-10 bg-green-500 rounded-xl items-center justify-center mb-4 shadow-lg shadow-green-900/20">
                <Zap className="w-6 h-6 text-white" fill="white" />
            </div>

            {/* Dashboard Button */}
            <button
                onClick={() => setVistaAtiva('DASHBOARD')}
                className={cn(
                    "p-3 rounded-xl transition-all duration-200 group relative",
                    vistaAtiva === 'DASHBOARD' ? "bg-white/10 text-white shadow-inner" : "text-slate-400 hover:text-white hover:bg-white/5"
                )}
                title="Painel de Controle"
            >
                <LayoutDashboard className="w-6 h-6" />
                {vistaAtiva === 'DASHBOARD' && (
                    <>
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-green-500 rounded-r-full hidden md:block" />
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-1 w-8 bg-green-500 rounded-b-full md:hidden" />
                    </>
                )}
            </button>

            {/* Chats Button */}
            <button
                onClick={() => setVistaAtiva('CHATS')}
                className={cn(
                    "p-3 rounded-xl transition-all duration-200 group relative",
                    vistaAtiva === 'CHATS' ? "bg-white/10 text-white shadow-inner" : "text-slate-400 hover:text-white hover:bg-white/5"
                )}
                title="Conversas"
            >
                <MessageCircle className="w-6 h-6" />
                {vistaAtiva === 'CHATS' && (
                    <>
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-green-500 rounded-r-full hidden md:block" />
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-1 w-8 bg-green-500 rounded-b-full md:hidden" />
                    </>
                )}
            </button>

            {/* Agenda Button */}
            <button
                onClick={() => setVistaAtiva('AGENDA')}
                className={cn(
                    "p-3 rounded-xl transition-all duration-200 group relative",
                    vistaAtiva === 'AGENDA' ? "bg-white/10 text-white shadow-inner" : "text-slate-400 hover:text-white hover:bg-white/5"
                )}
                title="Agenda"
            >
                <Calendar className="w-6 h-6" />
                {vistaAtiva === 'AGENDA' && (
                    <>
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-green-500 rounded-r-full hidden md:block" />
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-1 w-8 bg-green-500 rounded-b-full md:hidden" />
                    </>
                )}
            </button>

            {/* Logout Button */}
            <div className="md:mt-auto">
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
