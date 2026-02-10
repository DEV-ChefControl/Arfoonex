# Guia de Desenvolvimento Incremental

## Princípios

### 1. Comece Simples
- Implemente apenas o essencial para funcionar
- Não adicione funcionalidades antes de serem necessárias
- Priorize funcionalidades que agregam valor imediato

### 2. Desenvolva Incrementalmente
- Adicione complexidade quando necessário
- Cresça o sistema conforme a demanda
- Refatore quando necessário, não antecipadamente

### 3. Módulos Isolados
- Cada tipo de negócio tem seu próprio módulo
- Módulos são independentes e podem ser adicionados/removidos
- Não crie dependências desnecessárias entre módulos

### 4. Bancos de Dados por Empresa
- Cada empresa tem seu banco isolado
- Schema específico por categoria
- Fácil backup e migração

## Fluxo de Desenvolvimento

### Etapa 1: Definir Escopo
**Perguntas:**
- Qual funcionalidade é essencial?
- Qual funcionalidade pode esperar?
- O que agrega valor imediato?

**Exemplo:**
- Essencial: Autenticação, criação de empresas, banco de dados por empresa
- Futuro: Gestão de produtos, pedidos, caixa
- Não necessário: Relatórios avançados, notificações

### Etapa 2: Implementar Essencial
- Crie apenas o necessário para funcionar
- Não adicione funcionalidades "por enquanto"
- Foque no MVP (Minimum Viable Product)

### Etapa 3: Testar e Validar
- Teste o essencial funcionando
- Valide com usuários reais
- Colete feedback antes de expandir

### Etapa 4: Expandir Conforme Necessidade
- Adicione funcionalidades quando solicitadas
- Priorize baseado em feedback
- Mantenha o código limpo e organizado

## Exemplo Prático: Adicionar Módulo Restaurante

### Passo 1: Criar Schema
```typescript
// src/database/modules/restaurante.ts
export const restauranteSchema = {
  mesas: `CREATE TABLE IF NOT EXISTS mesas (
    id TEXT PRIMARY KEY,
    company_id TEXT NOT NULL,
    numero INTEGER NOT NULL,
    lugares INTEGER DEFAULT 4,
    active INTEGER DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,

  comandas: `CREATE TABLE IF NOT EXISTS comandas (
    id TEXT PRIMARY KEY,
    mesa_id TEXT NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('aberta', 'fechada')),
    total REAL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`
};

export function initializeRestauranteDatabase(db: Database.Database): void {
  Object.values(restauranteSchema).forEach((schema) => {
    db.exec(schema);
  });
}
```

### Passo 2: Ativar Categoria
```typescript
// src/scripts/migrate-categories-active.ts
// Modificar para ativar "Restaurante"
db.prepare("UPDATE company_categories SET active = 1 WHERE name IN ('Padaria', 'Restaurante')").run();
```

### Passo 3: Criar Service (APENAS SE NECESSÁRIO)
```typescript
// src/services/restaurante-service.ts
export class RestauranteService {
  // Apenas crie se houver lógica de negócio específica
  // Se for apenas CRUD, use repository diretamente
}
```

### Passo 4: Criar Controller (APENAS SE NECESSÁRIO)
```typescript
// src/controllers/restaurante-controller.ts
export class RestauranteController {
  // Apenas crie se houver lógica específica
  // Se for simples, pode usar controller genérico
}
```

### Passo 5: Adicionar Rotas (APENAS SE NECESSÁRIO)
```typescript
// src/routes/restaurante-routes.ts
import { Router } from 'express';

const router = Router();

router.get('/mesas', getMesas);
router.post('/mesas', createMesa);

export default router;
```

### Passo 6: Integrar no Sistema
```typescript
// src/routes/index.ts
import restauranteRoutes from './restaurante-routes';
router.use('/restaurantes', restauranteRoutes);
```

## Quando NÃO Criar Arquivos

### NÃO crie Service se:
- É apenas CRUD simples
- Não há lógica de negócio específica
- Pode usar repository diretamente

### NÃO crie Controller se:
- É apenas CRUD simples
- Pode usar controller genérico
- Não há validação específica

### NÃO crie Rotas se:
- Funcionalidade não é exposta via API
- É apenas interna
- Pode usar rotas genéricas

## Checklist Antes de Adicionar Funcionalidade

- [ ] Esta funcionalidade é essencial agora?
- [ ] Existe demanda real para isso?
- [ ] Pode ser adicionada depois sem quebrar nada?
- [ ] Vou manter o código limpo e organizado?
- [ ] Documentei adequadamente?

## Evitar

### ❌ Antes (Anti-pattern)
```typescript
// Criar tudo de uma vez
// services/product-service.ts
// services/order-service.ts
// services/cash-service.ts
// Mesmo que não sejam usados
```

### ✅ Depois (Correto)
```typescript
// Criar apenas o necessário
// services/company-service.ts (usado)
// services/auth-service.ts (usado)
// Adicionar outros quando necessário
```

## Manutenção

### Refatoração
- Refatore quando o código ficar complexo
- Não antecipe refatoração
- Foque em funcionalidades que agregam valor

### Limpeza
- Remova código não utilizado
- Mantenha o projeto limpo
- Documente decisões de arquitetura

## Conclusão

O desenvolvimento incremental garante:
- Menos código = menos bugs
- Foco no essencial
- Fácil manutenção
- Escalabilidade controlada

**Lembre-se:** Comece simples, cresça conforme necessidade.
