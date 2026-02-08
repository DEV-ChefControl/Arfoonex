# Arfoonex Backend

API backend para o sistema Arfoonex.

## Tecnologias

- **Node.js** - Runtime
- **Express** - Framework web
- **PostgreSQL** - Banco de dados
- **JWT** - Autenticação
- **Helmet** - Segurança
- **CORS** - Cross-origin

## Instalação

```bash
npm install
```

## Configuração

1. Copie `.env.example` para `.env`
2. Configure as variáveis de ambiente
3. Configure o banco de dados

```bash
cp .env.example .env
```

## Estrutura

```
backend/
├── src/
│   ├── config/        # Configurações
│   ├── controllers/   # Controladores
│   ├── models/        # Modelos de dados
│   ├── routes/        # Rotas da API
│   ├── middleware/    # Middleware
│   ├── services/      # Serviços de negócio
│   ├── utils/         # Utilitários
│   └── server.js      # Ponto de entrada
├── uploads/           # Arquivos enviados
└── tests/             # Testes
```

## Desenvolvimento

```bash
npm run dev
```

## Produção

```bash
npm start
```

## API Endpoints

### Autenticação
- `POST /api/auth/register` - Registro
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout

### Usuários
- `GET /api/users` - Listar usuários
- `GET /api/users/:id` - Buscar usuário
- `PUT /api/users/:id` - Atualizar usuário
- `DELETE /api/users/:id` - Deletar usuário

### Produtos
- `GET /api/produtos` - Listar produtos
- `GET /api/produtos/:id` - Buscar produto
- `POST /api/produtos` - Criar produto
- `PUT /api/produtos/:id` - Atualizar produto
- `DELETE /api/produtos/:id` - Deletar produto

## Segurança

- Helmet para headers de segurança
- Rate limiting para prevenir abuso
- CORS configurado
- JWT para autenticação
- Validação de dados

## Licença

MIT
