# Arfoonex Backend

Sistema modular de gestão empresarial com arquitetura **incremental**. Cada empresa possui seu próprio banco de dados SQLite isolado, e o sistema cresce conforme as necessidades do negócio.

## Filosofia de Desenvolvimento

### Princípios Fundamentais

1. **Comece Simples** - Implemente apenas o essencial, cresça conforme necessário
2. **Desenvolvimento Incremental** - Adicione funcionalidades quando forem necessárias
3. **Módulos Isolados** - Cada tipo de negócio tem seu próprio módulo independente
4. **Bancos de Dados por Empresa** - Cada empresa tem seu banco isolado

### Por que essa Abordagem?

- **Evita código não utilizado** - Não crie funcionalidades antes de serem necessárias
- **Fácil manutenção** - Menos código = menos bugs
- **Foco no essencial** - Priorize funcionalidades que agregam valor real
- **Escalabilidade controlada** - Adicione complexidade quando necessário

## Arquitetura Atual

### Estrutura Incremental

```
backend/
├── src/
│   ├── database/
│   │   ├── connection-manager.ts    # Gerenciamento de conexões
│   │   ├── schema.ts                # Schema base do banco master
│   │   └── modules/                 # Módulos por tipo de negócio
│   │       └── padaria.ts          # Módulo Padaria (único ativo)
│   ├── services/                    # Lógica de negócio (apenas essencial)
│   │   ├── auth-service.ts         # Autenticação
│   │   └── company-service.ts      # Gestão de empresas
│   ├── controllers/                 # Controladores HTTP (apenas essencial)
│   │   ├── auth-controller.ts       # Autenticação
│   │   └── company-controller.ts    # Empresas
│   ├── repositories/                # Acesso a dados (apenas essencial)
│   │   ├── auth-repository.ts      # Autenticação
│   │   └── company-repository.ts   # Empresas
│   ├── middleware/                  # Middlewares organizados por categoria
│   ├── scripts/                     # Scripts de migração e manutenção
│   ├── types/                       # Tipos TypeScript (apenas essencial)
│   └── index.ts                    # Entry point
├── data/
│   ├── master/                     # Banco de dados master
│   │   └── system.db              # Usuários, empresas, categorias
│   └── companies/                  # Bancos de dados por empresa
│       └── [user_id]_[random_id]   # Banco específico da empresa
└── frontend/                       # Interface web
```

## Funcionalidades Implementadas

### 1. Sistema de Autenticação
- Registro de usuários
- Login com JWT
- Middleware de autenticação
- Roles: admin, manager, employee

### 2. Sistema de Empresas
- Criação de empresas
- Seleção de categoria (Padaria)
- Banco de dados isolado por empresa
- Schema específico por categoria

### 3. Sistema de Categorias
- 376 categorias pré-definidas
- Apenas "Padaria" ativa atualmente
- Filtragem por status active

### 4. Módulo Padaria
- Tabelas: products, categories, customers, orders, order_items
- Tabelas: cash_registers, cash_transactions, stock_movements
- Banco de dados criado automaticamente ao criar empresa

## Como Expandir o Sistema

### Adicionar Novo Tipo de Negócio

**Passo 1: Criar Schema do Módulo**
```typescript
// src/database/modules/restaurante.ts
export const restauranteSchema = {
  mesas: `CREATE TABLE IF NOT EXISTS mesas (...)`,
  comandas: `CREATE TABLE IF NOT EXISTS comandas (...)`,
};

export function initializeRestauranteDatabase(db: Database.Database): void {
  Object.values(restauranteSchema).forEach((schema) => {
    db.exec(schema);
  });
}
```

**Passo 2: Ativar Categoria**
```bash
# Executar script de migração para ativar "Restaurante"
npx ts-node -e "import('./src/scripts/migrate-categories-active').then(m => m.migrateCategoriesActive())"
```

**Passo 3: Criar Services e Controllers (se necessário)**
```typescript
// src/services/restaurante-service.ts
export class RestauranteService {
  // Lógica específica para restaurantes
}
```

**Passo 4: Adicionar Rotas (se necessário)**
```typescript
// src/routes/restaurante-routes.ts
router.get('/mesas', getMesas);
router.post('/mesas', createMesa);
```

## Scripts de Migração

### Executar Migrações (uma vez)
```bash
npx ts-node run-migrations.ts
```

### Resetar Usuários (quando necessário)
```bash
npx ts-node -e "import('./src/scripts/reset-master-users').then(m => m.resetMasterUsers())"
```

## Instalação

```bash
# Instalar dependências
npm install

# Copiar arquivo de ambiente
copy .env.example .env

# Configurar variáveis de ambiente no .env
PORT=3000
NODE_ENV=development
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
DATABASE_DIR=./data
LOG_LEVEL=info
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## Execução

```bash
# Modo desenvolvimento (com hot-reload)
npm run dev

# Compilar para produção
npm run build

# Executar em produção
npm start
```

## API Endpoints

### Autenticação
- `POST /api/auth/register` - Registrar usuário
- `POST /api/auth/login` - Login

### Empresas
- `GET /api/companies/:id` - Buscar empresa
- `POST /api/companies` - Criar empresa

### Categorias
- `GET /api/company-categories` - Listar categorias ativas

### Health Check
- `GET /api/health` - Status do servidor

## Tecnologias

- **Node.js** - Runtime JavaScript
- **Express** - Framework web
- **TypeScript** - Tipagem estática
- **SQLite** - Banco de dados
- **better-sqlite3** - Driver SQLite síncrono
- **JWT** - Autenticação
- **bcryptjs** - Hash de senhas
- **Winston** - Logging
- **Zod** - Validação de dados
- **Helmet** - Segurança HTTP
- **CORS** - Cross-origin resource sharing
- **express-rate-limit** - Rate limiting

## Segurança

- Senhas hash com bcrypt
- Tokens JWT com expiração
- Rate limiting por IP
- Helmet para headers de segurança
- Validação de dados com Zod
- Escopo de dados por empresa
- CORS configurado

## Escalabilidade

### Horizontal
- Cada empresa tem seu próprio banco de dados
- Pode distribuir bancos em diferentes servidores
- Stateless - pode escalar com load balancer

### Vertical
- SQLite otimizado para leitura
- Conexões em pool
- Cache de conexões por empresa

## Próximos Passos

### Curto Prazo
- [ ] Implementar funcionalidades do módulo Padaria
- [ ] Criar interface para gestão de produtos
- [ ] Implementar dashboard básico

### Médio Prazo
- [ ] Adicionar módulo Restaurante
- [ ] Implementar funcionalidades específicas por categoria
- [ ] Criar interfaces modulares

### Longo Prazo
- [ ] Adicionar mais tipos de negócio
- [ ] Implementar relatórios específicos por categoria
- [ ] Criar sistema de plugins

## Notas Importantes

- **O sistema cresce incrementalmente** - Não crie funcionalidades antes de serem necessárias
- **Módulos são isolados** - Cada tipo de negócio tem seu próprio schema
- **Bancos de dados são isolados** - Cada empresa tem seu banco
- **Categorias controlam funcionalidades** - Apenas categorias ativas são exibidas
- **Adicione complexidade quando necessário** - Comece simples, cresça conforme demanda

## License

MIT
