import { useEffect, useState } from "react";
import { socket } from "@/services/socket";
import { Mensagem } from "@/components/Chat/BolhaMensagem";

export function useGerenciadorChats() {
    const [chats, setChats] = useState<any[]>([]);
    const [idChatAtivo, setIdChatAtivo] = useState<string | null>(null);
    const [mensagensAtivas, setMensagensAtivas] = useState<Mensagem[]>([]);

    // Escuta lista de chats
    useEffect(() => {
        const aoReceberChats = (lista: any[]) => setChats(lista);
        socket.on("chats_list", aoReceberChats);
        return () => { socket.off("chats_list", aoReceberChats); };
    }, []);

    // Escuta mensagens do chat ativo
    useEffect(() => {
        if (!idChatAtivo) return;

        const aoReceberMensagens = ({ chatId, messages }: { chatId: string, messages: any[] }) => {
            if (chatId === idChatAtivo) {
                setMensagensAtivas(messages);
            }
        };

        socket.on("messages_list", aoReceberMensagens);
        socket.emit('request_messages', { chatId: idChatAtivo });

        return () => { socket.off("messages_list", aoReceberMensagens); };
    }, [idChatAtivo]);

    const selecionarChat = (id: string | null) => {
        setIdChatAtivo(id);
    };

    const enviarMensagem = (texto: string) => {
        if (!idChatAtivo) return;

        const tempId = `temp-${Date.now()}`;
        const mensagemOtimista: Mensagem = {
            id: tempId,
            from: 'ME',
            to: idChatAtivo,
            body: texto,
            timestamp: Math.floor(Date.now() / 1000),
            fromMe: true
        };

        setMensagensAtivas(prev => [...prev, mensagemOtimista]);
        socket.emit('send_message', { chatId: idChatAtivo, message: texto });
    };

    return {
        chats,
        idChatAtivo,
        selecionarChat,
        mensagensAtivas,
        enviarMensagem
    };
}
