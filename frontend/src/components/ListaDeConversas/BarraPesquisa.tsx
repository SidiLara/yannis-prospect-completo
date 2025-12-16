import { Search } from "lucide-react";

interface BarraPesquisaProps {
    value: string;
    onChange: (value: string) => void;
}

export function BarraPesquisa({ value, onChange }: BarraPesquisaProps) {
    return (
        <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
                type="text"
                placeholder="Pesquisar ou iniciar nova conversa"
                className="w-full pl-10 pr-4 py-2 rounded-lg bg-slate-200 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition-all placeholder:text-slate-500 text-slate-900 dark:text-slate-100"
                value={value}
                onChange={(e) => onChange(e.target.value)}
            />
        </div>
    );
}
