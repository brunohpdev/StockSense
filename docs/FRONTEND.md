# Desenvolvimento do front-end e histórico Git

## Base do repositório

Execute na raiz StockSense, não dentro de backend. Crie no GitHub um repositório público vazio chamado `stocksense` (sem README automático). Antes de publicar, rode o backend e `mvn test`.

```powershell
git init
git add .
git status
git commit -m "chore: add initial backend MVP"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/stocksense.git
git push -u origin main
```

A base foi gerada com auxílio de IA. Não invente commits retroativos; cada commit abaixo deve refletir uma implementação que você realmente realizou e verificou.

## Primeiro commit do front-end

Confirme `node -v` e `npm -v`. Use uma versão LTS do Node compatível com o Vite escolhido. Na raiz:

```powershell
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
npm run dev
```

Abra o endereço indicado pelo Vite, normalmente `http://localhost:5173`. Depois:

```powershell
npm run build
cd ..
git add frontend
git status
git commit -m "feat(frontend): initialize React TypeScript application"
git push
```

## Próximos commits (um de cada vez, depois de testar)

| Commit sugerido | Entrega real |
|---|---|
| `feat(frontend): add navigation and application layout` | Menu lateral, cabeçalho, rotas e layout responsivo |
| `feat(frontend): integrate REST API client` | URL configurável e tratamento de erros HTTP |
| `feat(auth): implement login and protected routes` | Login, token em memória, expiração e logout; proteção de rotas |
| `feat(dashboard): display sales and stock metrics` | Cards, gráfico e alertas com dados reais da API |
| `feat(categories): implement category management` | Listagem, cadastro, edição e exclusão |
| `feat(products): implement product management` | Listagem, filtros, cadastro, edição, inativação e reativação |
| `feat(stock): implement inventory movements` | Entrada, saída e histórico de movimentações |
| `feat(sales): implement sales checkout and history` | Carrinho, registro da venda e histórico |
| `feat(users): add admin user management` | Gestão de contas ADMIN/OPERATOR |
| `test(frontend): add component and integration tests` | Testes de interface e chamadas à API simuladas |
| `docs: document application setup and screenshots` | README, prints reais, demonstração e instruções |

Use `git diff`, `npm run build` e `git status` antes de cada commit. O arquivo `frontend/.env.example` poderá conter `VITE_API_URL=http://localhost:8080/api`; não guarde senhas ou JWT em variáveis VITE (são públicas no navegador). Nunca versione `.env` real, `node_modules` ou `target`.

## Sugestão de estrutura futura

```text
frontend/src/
├── components/
├── layouts/
├── pages/
├── services/        # cliente HTTP
├── contexts/        # autenticação
├── types/           # contrato TypeScript da API
└── App.tsx
```

O front-end ainda não foi gerado de propósito: será implementado pelo usuário em etapas.
