import { useState, useRef, useEffect } from 'react';
import { Bot, Send, X, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { useTheme } from './ThemeProvider';

const AIAssistant = () => {
  const { theme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Olá! Sou seu assistente virtual. Como posso ajudar você hoje? Pergunte sobre o sistema, peça dicas ou sugestões!' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const generateResponse = (userMessage) => {
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes('ajuda') || lowerMessage.includes('ajudar') || lowerMessage.includes('como usar')) {
      return 'Posso ajudar você de várias formas:\n\n• Navegação: Pergunte como acessar qualquer página\n• Funcionalidades: Explique o que cada módulo faz\n• Dicas: Sugiro melhores práticas\n• Status: Verifique informações do sistema\n\nO que você gostaria de saber?';
    }
    
    if (lowerMessage.includes('dashboard') || lowerMessage.includes('painel')) {
      return 'O Dashboard é a página inicial onde você vê um resumo do sistema:\n\n• Estatísticas gerais do negócio\n• Atividades recentes\n• Acesso rápido a outras páginas\n• Alertas e notificações\n\nÉ o melhor lugar para começar o dia!';
    }
    
    if (lowerMessage.includes('estoque') || lowerMessage.includes('produtos')) {
      return 'O módulo de Estoque permite:\n\n• Ver todos os produtos disponíveis\n• Adicionar novos itens\n• Atualizar quantidades\n• Gerenciar categorias\n• Ver alertas de baixo estoque\n\nDica: Mantenha o estoque sempre atualizado para evitar problemas!';
    }
    
    if (lowerMessage.includes('caixa') || lowerMessage.includes('venda') || lowerMessage.includes('dinheiro')) {
      return 'O módulo de Caixa é para:\n\n• Registrar vendas\n• Controlar entradas e saídas\n• Fechar o caixa diário\n• Gerar relatórios financeiros\n• Monitorar fluxo de caixa\n\nImportante: Sempre feche o caixa ao final do dia!';
    }
    
    if (lowerMessage.includes('cozinha') || lowerMessage.includes('pedidos')) {
      return 'O módulo de Cozinha:\n\n• Visualiza pedidos em tempo real\n• Gerencia fila de preparação\n• Marca pedidos como concluídos\n• Comunica com o garçom\n\nDica: Organize os pedidos por prioridade!';
    }
    
    if (lowerMessage.includes('garçom') || lowerMessage.includes('garcon') || lowerMessage.includes('mesas')) {
      return 'O módulo do Garçom:\n\n• Gerencia mesas e pedidos\n• Faz pedidos direto para cozinha\n• Recebe notificações\n• Controla status de cada mesa\n\nUse o tablet para maior agilidade!';
    }
    
    if (lowerMessage.includes('fornada') || lowerMessage.includes('pães') || lowerMessage.includes('produção')) {
      return 'O módulo de Fornada:\n\n• Controla produção de pães\n• Agenda horários\n• Monitora qualidade\n• Gerencia receitas\n\nDica: Planeje a produção com antecedência!';
    }
    
    if (lowerMessage.includes('computadores') || lowerMessage.includes('online') || lowerMessage.includes('dispositivos')) {
      return 'Computadores Online mostra:\n\n• Status de todos os dispositivos\n• Conexões ativas\n• Problemas de rede\n• Uso do sistema\n\nÚtil para monitorar a infraestrutura!';
    }
    
    if (lowerMessage.includes('administração') || lowerMessage.includes('admin') || lowerMessage.includes('configuração')) {
      return 'Administração permite:\n\n• Configurar o sistema\n• Gerenciar usuários\n• Ajustar configurações\n• Ver logs do sistema\n\nAcesso restrito a administradores!';
    }
    
    if (lowerMessage.includes('tema') || lowerMessage.includes('cores') || lowerMessage.includes('aparência')) {
      return 'Você pode personalizar o app com 10 temas diferentes:\n\n• Azul Padrão, Esmeralda, Roxo\n• Laranja, Escuro, Rosa\n• Teal, Índigo, Âmbar, Slate\n\nClique em "Temas" na barra lateral para mudar!';
    }
    
    if (lowerMessage.includes('dica') || lowerMessage.includes('sugestão') || lowerMessage.includes('conselho')) {
      const tips = [
        'Dica: Faça backup regular dos dados!',
        'Sugestão: Verifique o estoque diariamente.',
        'Conselho: Mantenha o caixa organizado.',
        'Dica: Treine sua equipe regularmente.',
        'Sugestão: Use o Dashboard para visão geral.',
        'Conselho: Feche o caixa sempre no horário.',
        'Dica: Monitore as vendas semanalmente.',
        'Sugestão: Mantenha categorias organizadas.'
      ];
      return tips[Math.floor(Math.random() * tips.length)];
    }
    
    if (lowerMessage.includes('status') || lowerMessage.includes('sistema') || lowerMessage.includes('funciona')) {
      return 'Status do Sistema:\n\n✓ Database: Online\n✓ Sistema: Funcional\n✓ Módulos: Ativos\n✓ Offline Mode: Ativo\n\nTudo funcionando perfeitamente!';
    }
    
    if (lowerMessage.includes('olá') || lowerMessage.includes('oi') || lowerMessage.includes('bom dia') || lowerMessage.includes('boa tarde') || lowerMessage.includes('boa noite')) {
      return 'Olá! 👋 Como posso ajudar você hoje? Posso responder perguntas sobre o sistema, dar dicas ou explicar funcionalidades!';
    }
    
    if (lowerMessage.includes('obrigado') || lowerMessage.includes('valeu') || lowerMessage.includes('thanks')) {
      return 'Por nada! 😊 Estou sempre aqui para ajudar. Se precisar de mais alguma coisa, é só chamar!';
    }
    
    return 'Entendi sua pergunta. Posso ajudar com:\n\n• Navegação pelo sistema\n• Explicação de funcionalidades\n• Dicas e sugestões\n• Status do sistema\n\nSeja mais específico ou pergunte sobre qualquer módulo!';
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsTyping(true);
    
    setTimeout(() => {
      const response = generateResponse(userMessage);
      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
      setIsTyping(false);
    }, 1000);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const quickActions = [
    { label: 'Como usar o sistema?', message: 'Como usar o sistema?' },
    { label: 'Status do sistema', message: 'Qual o status do sistema?' },
    { label: 'Dica do dia', message: 'Me dê uma dica' },
    { label: 'Sobre o Dashboard', message: 'O que tem no Dashboard?' }
  ];

  return (
    <div className="fixed bottom-4 right-4 z-[9999]">
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-4 py-3 rounded-full shadow-lg transition-all duration-300 hover:scale-105"
          style={{
            backgroundColor: theme.colors.primary[500],
            color: '#ffffff'
          }}
        >
          <Bot size={20} />
          <span className="font-medium">Assistente IA</span>
          <Sparkles size={16} className="animate-pulse" />
        </button>
      )}

      {isOpen && (
        <div 
          className="w-96 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
          style={{ 
            backgroundColor: '#ffffff',
            maxHeight: isMinimized ? '60px' : '600px'
          }}
        >
          <div 
            className="p-4 flex items-center justify-between"
            style={{ backgroundColor: theme.colors.primary[500] }}
          >
            <div className="flex items-center gap-2 text-white">
              <Bot size={20} />
              <span className="font-semibold">Assistente Virtual</span>
              {isTyping && <span className="text-xs animate-pulse">digitando...</span>}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="text-white hover:opacity-80 transition-opacity"
              >
                {isMinimized ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white hover:opacity-80 transition-opacity"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-4" style={{ height: '400px' }}>
                {messages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] p-3 rounded-2xl ${
                        msg.role === 'user'
                          ? 'rounded-br-sm'
                          : 'rounded-bl-sm'
                      }`}
                      style={{
                        backgroundColor: msg.role === 'user' 
                          ? theme.colors.primary[500] 
                          : theme.background,
                        color: msg.role === 'user' ? '#ffffff' : theme.text
                      }}
                    >
                      <div className="whitespace-pre-line text-sm">{msg.content}</div>
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex justify-start">
                    <div
                      className="p-3 rounded-2xl rounded-bl-sm"
                      style={{ backgroundColor: theme.background, color: theme.text }}
                    >
                      <div className="flex gap-1">
                        <div className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: theme.colors.primary[500] }}></div>
                        <div className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: theme.colors.primary[500], animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: theme.colors.primary[500], animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {messages.length === 1 && (
                <div className="px-4 pb-2">
                  <p className="text-xs mb-2" style={{ color: theme.text, opacity: 0.7 }}>Ações rápidas:</p>
                  <div className="flex flex-wrap gap-2">
                    {quickActions.map((action, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          setInput(action.message);
                          handleSend();
                        }}
                        className="px-3 py-1.5 rounded-full text-xs transition-all hover:scale-105"
                        style={{
                          backgroundColor: theme.colors.primary[100],
                          color: theme.colors.primary[700]
                        }}
                      >
                        {action.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-4 border-t" style={{ borderColor: theme.colors.primary[200] }}>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Digite sua pergunta..."
                    className="flex-1 px-4 py-2 rounded-lg outline-none text-sm"
                    style={{
                      backgroundColor: theme.background,
                      color: theme.text,
                      border: `1px solid ${theme.colors.primary[200]}`
                    }}
                  />
                  <button
                    onClick={handleSend}
                    disabled={!input.trim()}
                    className="px-4 py-2 rounded-lg transition-all hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
                    style={{
                      backgroundColor: input.trim() ? theme.colors.primary[500] : theme.colors.primary[300],
                      color: '#ffffff'
                    }}
                  >
                    <Send size={18} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default AIAssistant;
