# i-organize - Sistema de Gestão Offline

Sistema completo de gestão para restaurantes e padarias que funciona 100% offline, com suporte para todos os setores do negócio.

## Funcionalidades

### 📊 Dashboard
- Visão geral de todos os setores
- Estatísticas em tempo real
- Acesso rápido às principais funções
- Status do sistema

### 📦 Estoque
- Cadastro de produtos
- Gestão de categorias
- Controle de quantidade e preços
- Busca e filtragem
- Edição e exclusão de produtos

### 💰 Caixa
- Registro de vendas
- Múltiplos métodos de pagamento (dinheiro, cartão, PIX)
- Cálculo automático de troco
- Histórico completo de vendas
- Estatísticas diárias e mensais

### 🍳 Cozinha
- Gestão de pedidos
- Controle de status (pendente, preparando, pronto, entregue)
- Informações de cliente e observações
- Interface visual para acompanhamento

### 👥 Administração
- Gestão de funcionários
- Controle de cargos e salários
- Geração de relatórios gerenciais
- Estatísticas de equipe

### 🔥 Fornada
- Cadastro de receitas
- Controle de produções
- Gestão de tempo e temperatura
- Acompanhamento do processo de produção

## Instalação

### Pré-requisitos
- Node.js (v18 ou superior)
- npm ou yarn

### Passos

1. Clone ou baixe o projeto

2. Instale as dependências:
```bash
npm install
```

3. Execute em modo de desenvolvimento:
```bash
npm run electron:dev
```

4. Para criar o executável:
```bash
npm run electron:build
```

## Uso

### Primeiro Acesso
Ao abrir o aplicativo pela primeira vez, o sistema criará automaticamente:
- Banco de dados IndexedDB local
- Categorias padrão de produtos (Pães, Bolos, Bebidas, Lanches, Ingredientes)

### Navegação
Use a barra lateral para navegar entre os diferentes setores:
- **Dashboard**: Visão geral do sistema
- **Estoque**: Gerencie seus produtos e categorias
- **Caixa**: Registre vendas e pagamentos
- **Cozinha**: Acompanhe pedidos em tempo real
- **Administração**: Gerencie funcionários e relatórios
- **Fornada**: Controle produções e receitas

### Funcionamento Offline
O sistema funciona 100% offline:
- Todos os dados são salvos localmente no navegador usando IndexedDB
- Não requer conexão com internet
- Dados persistem entre sessões

## Tecnologias Utilizadas

- **Electron**: Aplicativo desktop
- **React**: Interface do usuário
- **Vite**: Build tool
- **TailwindCSS**: Estilização
- **Lucide React**: Ícones
- **IndexedDB**: Armazenamento local

## Estrutura do Projeto

```
ARFOONEX/
├── electron/
│   └── main.js          # Configuração do Electron
├── src/
│   ├── components/
│   │   └── Sidebar.jsx  # Barra lateral de navegação
│   ├── db/
│   │   └── indexedDB.js # Serviço de banco de dados
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Estoque.jsx
│   │   ├── Caixa.jsx
│   │   ├── Cozinha.jsx
│   │   ├── Administracao.jsx
│   │   └── Fornada.jsx
│   ├── App.jsx          # Componente principal
│   ├── main.jsx         # Entry point
│   └── index.css        # Estilos globais
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## Desenvolvimento

### Adicionar Novas Funcionalidades
1. Crie novos componentes em `src/components/`
2. Adicione novas páginas em `src/pages/`
3. Atualize o `Sidebar.jsx` para incluir navegação
4. Adicione novas tabelas no `indexedDB.js` se necessário

### Estilização
O sistema usa TailwindCSS. Para customizar:
- Edite `tailwind.config.js` para cores e temas
- Adicione classes Tailwind nos componentes

## Backup dos Dados

Como o sistema usa IndexedDB local, recomendamos:
- Exportar periodicamente os dados importantes
- Fazer backup do perfil do navegador onde o app é executado

## Suporte

Para dúvidas ou problemas, verifique:
1. Se o Node.js está instalado corretamente
2. Se todas as dependências foram instaladas
3. Se não há conflitos com outras aplicações

## Licença

Este projeto é fornecido como está para uso pessoal e comercial.

## Versão

v1.0.0 - Versão inicial com todos os módulos funcionais
