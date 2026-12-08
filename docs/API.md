# Contrato da API — v0.1.0

Base local: `http://localhost:8080/api`. JSON em `Content-Type: application/json`. Exceto health e login, todas as rotas exigem JWT em `Authorization: Bearer <token>`. ADMIN pode gerenciar cadastros; OPERATOR pode consultar, movimentar estoque e vender. Ambos podem visualizar indicadores.

| Método | Rota | Permissão | Resultado |
|---|---|---|---|
| GET | /health | Pública | 200 |
| POST | /auth/login | Pública | 200 |
| GET | /auth/me | Autenticado | 200 |
| GET | /users | ADMIN | 200 |
| POST | /users | ADMIN | 201 |
| GET | /categories | Autenticado | 200 |
| POST | /categories | ADMIN | 201 |
| PUT | /categories/{id} | ADMIN | 200 |
| DELETE | /categories/{id} | ADMIN | 204, 409 se vinculada |
| GET | /products | Autenticado | 200 |
| GET | /products/{id} | Autenticado | 200 |
| POST | /products | ADMIN | 201 |
| PUT | /products/{id} | ADMIN | 200 |
| DELETE | /products/{id} | ADMIN | 200, inativa sem apagar |
| PUT | /products/{id}/activate | ADMIN | 200 |
| GET | /stock/alerts | Autenticado | 200 |
| GET | /stock/movements | Autenticado | 200 |
| POST | /stock/movements | Autenticado | 201 |
| GET | /sales | Autenticado | 200 |
| GET | /sales/{id} | Autenticado | 200 |
| POST | /sales | Autenticado | 201 |
| GET | /dashboard | Autenticado | 200 |

## Login

POST `/auth/login`

```json
{"email":"admin@stocksense.local","password":"DemoStock123!"}
```

Resposta: `token` (string), `tokenType` (Bearer), `expiresIn` (segundos, 3600), `user` (`id`, `name`, `email`, `role`). O token expira em 1 hora. GET `/auth/me` devolve o usuário. Não há cadastro público; ADMIN cria contas por POST `/users` com `name`, `email`, `password` (10 a 72 bytes) e `role` (`ADMIN` ou `OPERATOR`).

## Categorias

POST `/categories` ou PUT `/categories/{id}`:

```json
{"name":"Informática","description":"Acessórios e computadores"}
```

Resposta: `id`, `name`, `description`. GET retorna array.

## Produtos

POST `/products` ou PUT `/products/{id}`:

```json
{"name":"Teclado USB","sku":"TEC-001","categoryId":1,"price":120.00,"minStock":5}
```

Produto novo começa com estoque zero. O saldo não é editado diretamente; use movimentações. Resposta ilustrativa:

```json
{"id":4,"name":"Teclado USB","sku":"TEC-001","categoryId":1,"categoryName":"Eletrônicos","price":120.00,"quantity":0,"minStock":5,"active":true,"stockStatus":"OUT_OF_STOCK"}
```

`stockStatus`: `OK`, `LOW` (quantidade positiva menor ou igual ao mínimo), `OUT_OF_STOCK`. GET `/products?search=tec&active=true&categoryId=1` aceita filtros opcionais. DELETE inativa, PUT `/products/{id}/activate` reativa. SKU é normalizado para maiúsculas e permanece único mesmo quando inativo.

## Estoque

POST `/stock/movements`:

```json
{"productId":4,"kind":"IN","quantity":20,"reason":"Recebimento de fornecedor"}
```

`kind`: `IN` (entrada) ou `OUT` (saída manual). `SALE` é reservado ao servidor. Quantidade inteira positiva. Inativos não recebem entrada nem são vendidos; saída manual é permitida. Resposta: `id`, `productId`, `productName`, `kind`, `quantity`, `balance`, `reason`, `createdAt` (ISO 8601 UTC), `userId`, `saleId` (nulo em ajustes manuais). GET `/stock/movements?productId=4` lista até 100 movimentos recentes, filtro opcional. GET `/stock/alerts` lista produtos ativos com estoque igual ou inferior ao mínimo.

## Vendas

POST `/sales`:

```json
{"items":[{"productId":4,"quantity":2}]}
```

Não envie valores monetários: o servidor usa o preço atual e calcula o total. Itens repetidos são agrupados. A venda inteira é rejeitada se um item não puder ser vendido. Resposta ilustrativa:

```json
{"id":2,"createdAt":"2026-12-08T14:00:00Z","total":240.00,"userId":1,"items":[{"productId":4,"productName":"Teclado USB","quantity":2,"unitPrice":120.00,"subtotal":240.00}]}
```

GET `/sales` retorna até 100 vendas recentes; GET `/sales/{id}` detalha uma venda. Cancelamentos e devoluções não fazem parte deste MVP.

## Dashboard

GET `/dashboard`: `activeProducts` (número), `lowStockProducts` (número), `monthlySales` (número), `monthlyRevenue` (decimal), `dailyRevenue` (array de `{date: "YYYY-MM-DD", revenue: number}`), `alerts` (array de produtos). Mês corrente, fuso America/Sao_Paulo. O gráfico cobre os dias do mês até hoje.

## Erros

400: dados/formato inválido; 401: autenticação inválida/ausente; 403: permissão insuficiente; 404: não encontrado; 409: duplicidade, estoque insuficiente ou restrição de negócio.

Erros tratados pelo controller têm formato `{"timestamp":"...","status":409,"message":"Estoque insuficiente...","fields":{}}`. Erros do filtro de autenticação/autorização podem ter corpo vazio; o front deve tratar também pelo status.

## Escopo

Contrato projetado para o MVP. A confirmar executando localmente; não inclui previsão de demanda, fornecedores, exportações ou integração com pagamentos. Não há paginação completa nesta versão.
