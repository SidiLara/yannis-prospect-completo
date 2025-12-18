"use client";
import { useState, useEffect } from "react";
import { Loader2, AlertCircle, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";
import { socket } from "@/services/socket";

// Componentes
import { ListaDeConversas } from "@/components/Chat/ListaDeConversas";
import { JanelaChat } from "@/components/Chat/Janela";
import { BarraLateral } from "@/components/Layout/BarraLateral";
import { LogsAtividade } from "@/components/Layout/LogsAtividade";
import { ModalImportacao } from "@/components/Campanha/ModalImportacao";
import { FormularioCampanha } from "@/components/Campanha/Formulario";
import { ProgressoCampanha } from "@/components/Campanha/Progresso";
import { ModalConfirmacao } from "@/components/Interface/ModalConfirmacao";
import { Calendario } from "@/components/Agenda/Calendario";

// Hooks
import { useConexaoSocketComUI } from "@/hooks/useConexaoSocket";
import { useGerenciadorChats } from "@/hooks/useGerenciadorChats";
import { useGerenciadorCampanha } from "@/hooks/useGerenciadorCampanha";

type ModoVisao = 'DASHBOARD' | 'CHATS' | 'AGENDA';

export default function Home() {
  const [modoVisao, setModoVisaoState] = useState<ModoVisao>('DASHBOARD');

  // Wrapper para atualizar URL/Histórico ao mudar de visão
  const setModoVisao = (novaVisao: ModoVisao) => {
    setModoVisaoState(novaVisao);
    // Adiciona estado ao histórico para permitir botão voltar
    window.history.pushState({ view: novaVisao, chat: null }, '', `#${novaVisao.toLowerCase()}`);
  };

  const { status, qrCode, modalReiniciarAberto, setModalReiniciarAberto, solicitarReinicio, confirmarReinicio } = useConexaoSocketComUI();
  const { chats, idChatAtivo, selecionarChat: selecionarChatOriginal, mensagensAtivas, enviarMensagem } = useGerenciadorChats();
  const campanha = useGerenciadorCampanha();

  // Wrapper para selecionar chat com histórico
  const selecionarChat = (chatId: string | null) => {
    selecionarChatOriginal(chatId);
    if (chatId) {
      window.history.pushState({ view: 'CHATS', chat: chatId }, '', `#chat/${chatId}`);
    } else {
      // Se voltando para a lista, volta para URL base da visão
      // window.history.pushState({ view: 'CHATS', chat: null }, '', '#chats');
    }
  };

  // Efeito para lidar com botão Voltar (PopState) e Refresh (Hash Recovery)
  useEffect(() => {
    // 1. Recuperar estado pelo Hash (Refresh)
    const hash = window.location.hash;
    let visaoInicial: ModoVisao = 'DASHBOARD';
    let chatInicial: string | null = null;

    if (hash === '#agenda') {
      visaoInicial = 'AGENDA';
    } else if (hash.startsWith('#chat/')) {
      visaoInicial = 'CHATS';
      chatInicial = hash.replace('#chat/', '');
    } else if (hash === '#chats') {
      visaoInicial = 'CHATS';
    }

    // Aplica o estado recuperado
    setModoVisaoState(visaoInicial);
    if (chatInicial) {
      selecionarChatOriginal(chatInicial);
    }

    // Atualiza o history atual para ter o state correto (importante para o voltar funcionar depois)
    window.history.replaceState(
      { view: visaoInicial, chat: chatInicial },
      '',
      hash || '#dashboard'
    );

    const handlePopState = (event: PopStateEvent) => {
      const state = event.state;
      if (state) {
        if (state.view) setModoVisaoState(state.view);
        if (state.chat !== undefined) selecionarChatOriginal(state.chat);
      } else {
        // Fallback se não tiver estado
        setModoVisaoState('DASHBOARD');
        selecionarChatOriginal(null);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Calcular porcentagem de progresso
  const porcentagem = campanha.progresso.total > 0
    ? Math.round(((campanha.progresso.enviadas + campanha.progresso.falhas) / campanha.progresso.total) * 100)
    : 0;

  const estaCompleto = campanha.progresso.enviadas + campanha.progresso.falhas >= campanha.progresso.total && campanha.progresso.total > 0;

  return (
    <div className="flex h-[100dvh] w-full bg-background overflow-hidden font-sans">
      <div className={cn(
        "z-30",
        // No mobile: esconde a barra se estiver na visão de chat com um chat aberto
        (modoVisao === 'CHATS' && idChatAtivo) ? "hidden md:block" : "block"
      )}>
        <BarraLateral
          vistaAtiva={modoVisao}
          setVistaAtiva={setModoVisao}
          aoReiniciar={solicitarReinicio}
        />
      </div>

      {modoVisao === 'DASHBOARD' && (
        <div className="flex-1 flex overflow-hidden bg-slate-50 dark:bg-slate-950 pb-[70px] md:pb-0">
          <div className="flex-1 flex flex-col min-w-[320px] max-w-5xl mx-auto w-full">
            {/* Header */}
            <div className="h-20 px-8 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Campanha</h1>
                <p className="text-sm text-muted-foreground">Gerenciamento de disparos</p>
              </div>

              <div className="flex items-center gap-4">
                <div className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold ring-1 ring-inset uppercase tracking-wide",
                  (status === 'PRONTO' || status === 'READY')
                    ? "bg-green-50 text-green-700 ring-green-600/20"
                    : "bg-red-50 text-red-700 ring-red-600/10"
                )}>
                  <div className={cn("w-2 h-2 rounded-full", (status === 'PRONTO' || status === 'READY') ? "bg-green-600" : "bg-red-600")} />
                  {status}
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-8 pb-8 scrollbar-hide">
              <div className="flex flex-col gap-6">
                {(status !== 'READY' && status !== 'PRONTO') && (
                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 flex items-center gap-6 animate-in fade-in slide-in-from-top-4">
                    <div className="h-28 w-28 shrink-0 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center p-2">
                      {qrCode ? (
                        <img src={qrCode} className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal" />
                      ) : (
                        <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
                      )}
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Conexão Pendente</h3>
                      <p className="text-slate-500 text-sm max-w-md">
                        Escaneie o QR Code com seu WhatsApp para ativar o sistema.
                        Vá em <span className="font-medium text-slate-700 dark:text-slate-300">Configurações {'>'} Aparelhos Conectados</span>.
                      </p>
                    </div>
                  </div>
                )}

                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col md:flex-row h-auto min-h-[500px]">
                  {!campanha.enviando ? (
                    <FormularioCampanha
                      numeros={campanha.numeros} setNumeros={campanha.setNumeros}
                      mensagens={campanha.mensagens} setMensagens={campanha.setMensagens}
                      indiceMensagemSelecionada={campanha.indiceMensagemSelecionada} setIndiceMensagemSelecionada={campanha.setIndiceMensagemSelecionada}
                      midia={campanha.midia} setMidia={campanha.setMidia}
                      minDelay={campanha.delayMinimo} setMinDelay={campanha.setDelayMinimo}
                      maxDelay={campanha.delayMaximo} setMaxDelay={campanha.setDelayMaximo}
                      aoEnviar={campanha.iniciarEnvio}
                      aoAbrirImportacao={() => campanha.setModalImportacaoAberto(true)}
                      status={status}
                    />
                  ) : (
                    <ProgressoCampanha
                      progresso={campanha.progresso}
                      porcentagem={porcentagem}
                      contagemRegressiva={campanha.contagemRegressiva}
                      aoResetar={campanha.resetarProgresso}
                      estaCompleto={estaCompleto}
                    />
                  )}

                  <div className="w-full md:w-72 bg-slate-50 dark:bg-slate-950/50 border-l border-slate-100 dark:border-slate-800 p-8 hidden md:block">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" /> Dicas de Uso
                    </h4>
                    <ul className="space-y-4 text-sm text-slate-500 leading-relaxed">
                      <li className="flex gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-300 mt-2 shrink-0" />
                        Mantenha o delay acima de 10s para evitar bloqueios.
                      </li>
                      <li className="flex gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-300 mt-2 shrink-0" />
                        O WhatsApp Web deve permanecer conectado no celular.
                      </li>
                      <li className="flex gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-300 mt-2 shrink-0" />
                        Você pode acompanhar o log detalhado no painel à direita.
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <LogsAtividade logs={campanha.logs} />
        </div>
      )}

      {modoVisao === 'AGENDA' && (
        <div className="flex-1 flex flex-col overflow-hidden pb-[70px] md:pb-0">
          <Calendario
            chats={chats}
            aoIrParaConversa={(chatId) => {
              selecionarChat(chatId);
              setModoVisao('CHATS');
            }}
          />
        </div>
      )}

      {modoVisao === 'CHATS' && (
        <div className="flex-1 flex overflow-hidden">
          <div className={cn(
            "w-full md:w-80 border-r border-border bg-background flex flex-col",
            idChatAtivo ? "hidden md:flex" : "flex",
            // Adiciona padding bottom apenas se estiver no mobile (md:pb-0 remove no desktop)
            "pb-[70px] md:pb-0"
          )}>
            <ListaDeConversas
              chats={chats}
              activeChatId={idChatAtivo || undefined}
              onSelectChat={selecionarChat}
              onRefresh={() => socket.emit('request_chats')}
              onAddToCampaign={(idsSelecionados) => {
                const novosNumeros = idsSelecionados.map(id => id.split('@')[0]).join('\n');
                campanha.setNumeros(prev => prev ? `${prev}\n${novosNumeros}` : novosNumeros);
                setModoVisao('DASHBOARD');
              }}
            />
          </div>

          <div className={cn(
            "flex-1 flex flex-col bg-background relative",
            !idChatAtivo ? "hidden md:flex" : "flex"
          )}>
            {idChatAtivo ? (
              <JanelaChat
                idChat={idChatAtivo}
                nomeChat={chats.find(c => c.id === idChatAtivo)?.name || idChatAtivo.split('@')[0]}
                mensagens={mensagensAtivas}
                aoAtualizar={() => socket.emit('request_messages', { chatId: idChatAtivo })}
                aoEnviar={enviarMensagem}
                socket={socket}
                aoVoltar={() => selecionarChat(null)}
              />
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground gap-4 bg-muted/10">
                <div className="p-6 rounded-full bg-muted/20">
                  <Smartphone className="w-12 h-12 opacity-30" />
                </div>
                <p>Selecione uma conversa para começar.</p>
              </div>
            )}
          </div>
        </div>
      )}

      <ModalImportacao
        aberto={campanha.modalImportacaoAberto}
        aoFechar={() => campanha.setModalImportacaoAberto(false)}
        chats={chats}
        excluirAdmins={campanha.excluirAdmins}
        setExcluirAdmins={campanha.setExcluirAdmins}
        aoImportar={campanha.importarGrupo}
      />

      <ModalConfirmacao
        aberto={!!campanha.feedbackImportacao?.aberto}
        aoFechar={() => campanha.setFeedbackImportacao(null)}
        titulo={campanha.feedbackImportacao?.titulo || ''}
        mensagem={campanha.feedbackImportacao?.mensagem || ''}
        tipo={campanha.feedbackImportacao?.tipo || 'info'}
      />

      <ModalConfirmacao
        aberto={modalReiniciarAberto}
        aoFechar={() => setModalReiniciarAberto(false)}
        titulo="Reiniciar Conexão?"
        mensagem="Isso irá desconectar a sessão atual do WhatsApp. Tem certeza que deseja continuar?"
        tipo="pergunta"
        textoBotaoConfirmar="Sim, Reiniciar"
        aoConfirmar={confirmarReinicio}
      />
    </div>
  );
}
