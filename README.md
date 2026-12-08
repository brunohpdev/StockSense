# StockSense

Sistema de gestão de estoque e vendas para pequenos negócios. Projeto de portfólio em desenvolvimento.

**Estado atual:** código inicial do back-end MVP entregue; compilação e testes ainda precisam ser executados localmente. Front-end, IA, publicação em cloud e CI/CD são etapas futuras.

## Stack

Java 21 · Spring Boot 3.5.16 · Spring Data JPA · Spring Security (JWT/BCrypt) · Flyway · PostgreSQL 16 · H2 (apenas demonstração) · Maven · JUnit/MockMvc.

## Estrutura

```text
StockSense/
├── backend/              # API REST Java
├── docs/                 # contrato de API e plano do React
├── compose.yaml          # PostgreSQL local opcional
├── .env.example
├── .gitignore
└── README.md
```

Fluxo: `Controller → Service → Repository → PostgreSQL/H2`. DTOs definem o contrato JSON. Flyway versiona a estrutura do banco. Vendas e movimentações usam transações e bloqueio de produtos para proteger o saldo. O preço de venda é calculado no servidor; o nome e o preço unitário são preservados em cada item de venda.

## 1. Executar rapidamente (Windows / IntelliJ)

1. Extraia a pasta StockSense. Abra `StockSense/backend/pom.xml` como projeto no IntelliJ IDEA.
2. Selecione JDK 21 em **File → Project Structure → Project SDK**. Aguarde o Maven importar as dependências (necessita de internet).
3. Abra `StockSenseApplication.java` e crie/edite a configuração de execução em **Run → Edit Configurations**.
4. No campo **Program arguments**, coloque `--spring.profiles.active=demo`. Execute a classe principal.
5. Abra http://localhost:8080/api/health. Esperado: JSON com `status: ONLINE`.

Alternativa com Maven instalado, no PowerShell dentro de `backend`:

```powershell
mvn spring-boot:run "-Dspring-boot.run.profiles=demo"
```

Não há Maven Wrapper neste pacote; use o Maven integrado ao IntelliJ ou instale Maven 3.9.x.

O modo demo usa H2 em memória, com dados fictícios, apenas em `127.0.0.1`. Os dados e a chave JWT são reiniciados a cada execução. **Nunca use o perfil demo em produção.**

Credenciais exclusivas do modo demo: `admin@stocksense.local` / `DemoStock123!`.

## 2. Testar a API

Importe `docs/StockSense.postman_collection.json` no Postman. Execute **Login** primeiro; ele salva o token na coleção. Depois use **Listar produtos**, **Dashboard** e as demais requisições. Endpoints protegidos usam `Authorization: Bearer <token>`.

Consulte [contrato da API](docs/API.md) para todos os endpoints, campos, respostas e permissões.

## 3. Usar PostgreSQL persistente

Instale Docker Desktop (ou configure PostgreSQL manualmente). Na pasta raiz, copie `.env.example` para `.env`, escolha uma senha forte e rode:

```powershell
Copy-Item .env.example .env
# Edite .env antes de executar o comando abaixo.
docker compose up -d
```

Em um PowerShell separado, dentro de `backend`, configure as variáveis para o Java. Substitua os valores de exemplo por credenciais próprias. O `.env` do Compose não é carregado automaticamente pelo Spring Boot.

```powershell
$env:DB_URL = 'jdbc:postgresql://localhost:5432/stocksense'
$env:DB_USER = 'stocksense'
$env:DB_PASSWORD = 'SUA_SENHA_DO_POSTGRES'
$env:ADMIN_EMAIL = 'SEU_EMAIL'
$env:ADMIN_PASSWORD = 'SUA_SENHA_FORTE_DE_ADMIN'
# Gera uma chave criptograficamente aleatória para desenvolvimento:
$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$env:JWT_SECRET = [Convert]::ToBase64String($bytes)
$rng.Dispose()
mvn spring-boot:run
```

No IntelliJ, use as mesmas variáveis em **Run → Edit Configurations → Environment variables**, removendo o argumento do perfil demo. Mantenha a chave JWT persistente em um gerenciador de segredos para que tokens sobrevivam a reinícios. O primeiro administrador é criado quando a tabela de usuários está vazia; alterar as variáveis depois não altera a senha já gravada.

Flyway executa as migrations automaticamente. O perfil padrão valida o schema do PostgreSQL. O front-end local em `http://localhost:5173` é permitido pelo CORS; se usar outra origem, defina `CORS_ORIGINS`.

## 4. Testes e validação

```powershell
cd backend
mvn test
```

A suíte MockMvc inclui proteção de endpoints, login inválido, venda, rejeição de estoque insuficiente e validação de quantidade. Usa H2; testes reais de concorrência em PostgreSQL e revisão de segurança ficam para uma etapa posterior.

Este pacote não foi compilado nem executado no ambiente de geração: Maven e acesso ao repositório de dependências não estavam disponíveis. Faça o build local antes de considerá-lo funcional. Não é uma aplicação pronta para produção: faltam rate limiting de login, revogação/refresh de tokens, observabilidade, backups e outros controles de operação.

## 5. Próximas etapas

[Plano de commits do front-end](docs/FRONTEND.md). O React será desenvolvido a partir desta base. Mais tarde: previsão de demanda em Python/FastAPI com histórico real ou sintético identificado, testes em PostgreSQL, CI/CD e deploy.

## Créditos

Base inicial de back-end preparada com auxílio de IA. A autoria e as contribuições do desenvolvimento subsequente devem ser registradas de forma transparente no histórico do Git.
