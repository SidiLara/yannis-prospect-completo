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

    // Listener Global de Novas Mensagens (Real-time)
    useEffect(() => {
        const aoReceberNovaMensagem = ({ chatId, message }: { chatId: string, message: any }) => {
            // 1. Atualizar Chat Ativo
            if (chatId === idChatAtivo) {
                // Adaptação simples da mensagem raw do whatsapp-web.js para nossa interface Mensagem
                const novaMsg: Mensagem = {
                    id: message.id._serialized,
                    from: message.from,
                    to: message.to,
                    body: message.body,
                    timestamp: message.timestamp,
                    fromMe: message.fromMe,
                    hasMedia: message.hasMedia,
                    type: message.type
                };
                setMensagensAtivas(prev => [...prev, novaMsg]);
            }

            // 2. Atualizar Lista de Chats (Mover para o topo)
            setChats(prevChats => {
                const index = prevChats.findIndex(c => c.id._serialized === chatId);
                if (index !== -1) {
                    const chatAtualizado = {
                        ...prevChats[index],
                        lastMessage: {
                            body: message.body,
                            timestamp: message.timestamp
                        },
                        timestamp: message.timestamp // Atualiza data do chat também para ordenação
                    };
                    const novosChats = [...prevChats];
                    novosChats.splice(index, 1);
                    novosChats.unshift(chatAtualizado);
                    return novosChats;
                } else {
                    // Chat novo não está na lista pre-carregada? Solicitar refresh.
                    socket.emit('request_chats');
                    return prevChats;
                }
            });
        };

        socket.on('message_received', aoReceberNovaMensagem);
        return () => { socket.off('message_received', aoReceberNovaMensagem); };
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
