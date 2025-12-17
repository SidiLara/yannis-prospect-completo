import { useEffect, useState } from "react";
import { socket } from "@/services/socket";

export function useGerenciadorCampanha() {
    // Estado do Formulário
    const [numeros, setNumeros] = useState("");
    const [mensagens, setMensagens] = useState(["", "", ""]);
    const [indiceMensagemSelecionada, setIndiceMensagemSelecionada] = useState(0);
    const [midia, setMidia] = useState<File | null>(null);
    const [delayMinimo, setDelayMinimo] = useState(10);
    const [delayMaximo, setDelayMaximo] = useState(30);

    // Estado da Importação
    const [modalImportacaoAberto, setModalImportacaoAberto] = useState(false);
    const [excluirAdmins, setExcluirAdmins] = useState(false);

    // Estado do Processo
    const [enviando, setEnviando] = useState(false);
    const [progresso, setProgresso] = useState({ total: 0, enviadas: 0, falhas: 0 });
    const [logs, setLogs] = useState<any[]>([]);
    const [contagemRegressiva, setContagemRegressiva] = useState<number | null>(null);

    // Estado do Feedback
    const [feedbackImportacao, setFeedbackImportacao] = useState<{ aberto: boolean; titulo: string; mensagem: string; tipo: 'sucesso' | 'erro' | 'info' } | null>(null);

    // Persistência
    useEffect(() => {
        const numerosSalvos = localStorage.getItem('campanha_numeros');
        const mensagensSalvas = localStorage.getItem('campanha_mensagens');
        if (numerosSalvos) setNumeros(numerosSalvos);
        if (mensagensSalvas) {
            try {
                setMensagens(JSON.parse(mensagensSalvas));
            } catch (e) {
                console.error("Erro ao ler mensagens salvas", e);
            }
        }
    }, []);

    useEffect(() => {
        localStorage.setItem('campanha_numeros', numeros);
    }, [numeros]);

    useEffect(() => {
        localStorage.setItem('campanha_mensagens', JSON.stringify(mensagens));
    }, [mensagens]);

    // Listeners do Socket
    useEffect(() => {
        const aoReceberParticipantesGrupo = ({ groupId, participants }: { groupId: string, participants: string[] }) => {
            const novosNumeros = participants.map(p => p.split('@')[0]).join('\n');
            setNumeros(prev => prev ? `${prev}\n${novosNumeros}` : novosNumeros);
            // alert(`Importados ${participants.length} contatos do grupo!`); // SUBSTITUIDO
            setFeedbackImportacao({
                aberto: true,
                titulo: "Sucesso na Importação",
                mensagem: `Foram importados ${participants.length} contatos do grupo com sucesso!`,
                tipo: 'sucesso'
            } as any);
        };

        const aoAtualizarLog = (log: any) => {
            setLogs(prev => [log, ...prev].slice(0, 50));
            setContagemRegressiva(null);

            if (enviando) {
                setProgresso(prev => {
                    const novasEnviadas = log.status === 'SUCCESS' ? prev.enviadas + 1 : prev.enviadas;
                    const novasFalhas = log.status === 'FAILED' ? prev.falhas + 1 : prev.falhas;
                    return { ...prev, enviadas: novasEnviadas, falhas: novasFalhas };
                });
            }
        };

        const aoProcessarFila = ({ delay }: { delay: number }) => {
            setContagemRegressiva(Math.ceil(delay / 1000));
        };

        socket.on("group_participants_response", aoReceberParticipantesGrupo);
        socket.on("log_update", aoAtualizarLog);
        socket.on("queue_processing", aoProcessarFila);

        return () => {
            socket.off("group_participants_response", aoReceberParticipantesGrupo);
            socket.off("log_update", aoAtualizarLog);
            socket.off("queue_processing", aoProcessarFila);
        };
    }, [enviando]);

    // ... restante do código ...

    const iniciarEnvio = async () => {
        if (!numeros) return;

        const mensagensValidas = mensagens.filter(m => m.trim().length > 0);
        if (mensagensValidas.length === 0) {
            alert("Preencha pelo menos uma mensagem.");
            return;
        }

        const listaNumeros = numeros.split('\n').filter(n => n.trim().length > 5);
        if (listaNumeros.length === 0) return;

        setEnviando(true);
        setProgresso({ total: listaNumeros.length, enviadas: 0, falhas: 0 });

        let dadosMidia = null;
        if (midia) {
            const reader = new FileReader();
            dadosMidia = await new Promise((resolve) => {
                reader.onload = (e) => {
                    const resultado = e.target?.result as string;
                    if (resultado) {
                        const [header, base64] = resultado.split(',');
                        const mimetype = header.match(/:(.*?);/)![1];
                        resolve({ mimetype, data: base64, filename: midia.name });
                    } else {
                        resolve(null);
                    }
                };
                reader.readAsDataURL(midia);
            });
        }

        const items = listaNumeros.map(num => {
            const msgAleatoria = mensagensValidas[Math.floor(Math.random() * mensagensValidas.length)];
            return {
                number: num.trim(),
                message: msgAleatoria,
                media: dadosMidia,
                minDelay: delayMinimo,
                maxDelay: delayMaximo
            };
        });

        socket.emit("send_mass", { items });
    };

    const importarGrupo = (groupId: string) => {
        socket.emit('request_group_participants', { groupId, excludeAdmins: excluirAdmins });
        setModalImportacaoAberto(false);
    };

    const resetarProgresso = () => {
        setEnviando(false);
        setProgresso({ total: 0, enviadas: 0, falhas: 0 });
        setNumeros("");
        setMensagens(["", "", ""]);
        setMidia(null);
    }

    return {
        numeros, setNumeros,
        mensagens, setMensagens,
        indiceMensagemSelecionada, setIndiceMensagemSelecionada,
        midia, setMidia,
        delayMinimo, setDelayMinimo,
        delayMaximo, setDelayMaximo,
        modalImportacaoAberto, setModalImportacaoAberto,
        excluirAdmins, setExcluirAdmins,
        enviando,
        progresso,
        logs,
        contagemRegressiva,
        iniciarEnvio,
        importarGrupo,
        resetarProgresso,
        feedbackImportacao,
        setFeedbackImportacao
    };
}
