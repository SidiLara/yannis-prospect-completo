'use client';

import { useNotificacoes } from "@/hooks/useNotificacoes";

export function NotificacoesHandler() {
    useNotificacoes();
    return null;
}
