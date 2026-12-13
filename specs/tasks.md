# Tarefas

Tarefas derivadas do [plan.md](plan.md), dentro das regras da [constitution.md](constitution.md).

Regras para executar (da constituição):

- Uma tarefa por vez, na ordem da coluna "Depende de". Arquivos fora do escopo da tarefa não são alterados (G-03).
- Toda regra de negócio sai da tarefa com teste unitário (Q-03). Todo endpoint sai com testes de integração do caminho feliz e de cada erro (Q-04, Q-05).
- Além do critério da coluna "Concluída quando", toda tarefa só termina com `npm run build` sem erros nem warnings, `npm run lint` sem erros e todos os testes existentes passando (G-07, Q-01, Q-02, Q-09).
- Dependência npm só entra na tarefa que a usa, e só se estiver na tabela "Dependências adicionadas" do plano (A-08).

| ID | Tarefa | Origem | Depende de | Concluída quando |
|---|---|---|---|---|
| T-01 | **(Humano)** Gerar o projeto com o comando do D-01 e fazer os ajustes de "Depois de gerar": `.gitignore`, remoção do `README.md`, do `AGENTS.md`, do `@nestjs/mau` e do script `deploy` | D-01, D-14, S-03, S-08, S-09, A-08 | | `npm run build` e `npm run lint` passam; `.gitignore` contém `data/`, `dist/`, `coverage/` e `*.tsbuildinfo`; `README.md` e `AGENTS.md` não existem; `@nestjs/mau` e o script `deploy` não estão no `package.json`; `package-lock.json` existe |
| T-02 | Fixar `engines.node` em `>=26.15.0 <27` no `package.json`, conferir `strict: true` no `tsconfig.json` e ativar `typescript/no-explicit-any` como erro no oxlint | S-01, S-02, C-08 | T-01 | Os três itens estão presentes nos arquivos; um `any` explícito colocado de propósito faz `npm run lint` falhar (e é removido depois) |
| T-03 | Conferir o `.prettierrc` e o script `format` gerados pelo CLI; formatar o projeto | D-01b, C-07 | T-01 | `npm run format` roda e, rodado de novo, não gera diff |
| T-04 | Configurar o Vitest com os projetos `unit` e `integration` e a cobertura em `src/**`; criar os scripts `test:unit` e `test:integration` e ajustar `test` e `test:cov` conforme D-17. Remover os testes de exemplo, o script `test:e2e` e o `vitest.config.e2e.ts` gerados pelo CLI | D-16, D-17, C-09 | T-01 | `vitest.config.ts` define os dois projetos com os padrões de arquivo da D-17; os scripts `test`, `test:unit`, `test:integration` e `test:cov` existem e `test:e2e` não; `vitest.config.e2e.ts` não existe; não há teste dentro de `src/` |
| T-05 | Criar `src/config/app.config.ts` com `PORT` (padrão `3000`) e `DB_PATH` (padrão `data/passwords.sqlite`); `main.ts` passa a usar a `PORT` desse arquivo no `app.listen` | D-14, A-07 | T-01 | É o único arquivo em `src/` que lê `process.env` |
| T-06 | Criar `src/passwords/password-rules.ts` com `MIN_LENGTH`, `DEFAULT_LENGTH`, `MAX_LENGTH` e os quatro grupos de caracteres | D-06, RN-01 a RN-04, RN-06 | T-04 | Teste unitário confere os valores 16/16/128, que o grupo de especiais é exatamente o da RN-04 e que nenhum grupo contém espaço em branco |
| T-07 | Criar `PasswordGenerator` com a validação do tamanho: lança erro para tamanho fora de 16–128 ou não inteiro | D-07, RN-01, RN-03, A-04 | T-06 | Teste unitário: 15, 129, 0, -1 e 16.5 lançam erro; 16 e 128 não lançam |
| T-08 | Implementar a geração no `PasswordGenerator`: 1 de cada grupo, completa até o tamanho, embaralha com Fisher–Yates usando `crypto.randomInt`; sem tamanho, usa o padrão | D-04, D-05, RN-02, RN-04 a RN-07, CB-01 a CB-03, CB-10 | T-07 | Teste unitário gera 1000 senhas em cada tamanho (16, 17, 64, 128) e confere tamanho exato, um caractere de cada grupo, nenhum espaço e nenhum caractere fora dos grupos; sem tamanho, a senha tem 16 (CA-01, CA-03, CA-04, R-02) |
| T-09 | Criar `ProblemDetailsFilter` global: 400 com `errors`, 404, outras `HttpException` com o status original, qualquer outro erro como 500 sem stack trace (com log no servidor); `Content-Type: application/problem+json` | D-12, Q-06, Q-07, Q-08 | T-04 | Teste unitário cobre os quatro casos e confere os campos `type`, `title`, `status`, `detail`, `instance` e o content type |
| T-10 | Criar `configureApp(app)` em `src/app.setup.ts` com o `ValidationPipe` global (`transform: true`, `whitelist: true`, sem conversão implícita) e o filtro da T-09; `main.ts` usa `configureApp`. Instalar `class-validator` e `class-transformer` | D-08, D-13, S-06, A-07 | T-05, T-09 | `npm run start` sobe sem erros; `GET /rota-inexistente` responde 404 em ProblemDetails |
| T-11 | Criar `PasswordEntity`, a migração `create-passwords-table` (com `up` e `down`) e `src/database/database.options.ts` (driver `better-sqlite3`, `synchronize: false`, `migrationsRun: true`, entidade e migração registradas pela classe, criação da pasta do `DB_PATH` quando não for `:memory:`). Instalar `@nestjs/typeorm`, `typeorm`, `better-sqlite3` e `@types/better-sqlite3` | D-02, D-03, D-11, D-14, Modelo de dados, S-04, S-05, A-09, R-07 | T-05, T-04 | Teste `test/integration/database/migrations.int-spec.ts`: aplica as migrações em `:memory:` e `createSchemaBuilder().log()` não retorna nenhuma query pendente (R-03) |
| T-12 | Importar o `TypeOrmModule` no `AppModule` usando as opções da T-11 | D-02, D-03, D-14, Q-10 | T-10, T-11 | Com a pasta `data/` apagada, `npm run start` sobe sem erros e cria `data/passwords.sqlite` com a tabela `passwords` |
| T-13 | Criar `PasswordResponseDto` e o método `create(length?)` do `PasswordsService`: gera o id com `crypto.randomUUID()`, o `createdAt` com `new Date().toISOString()` e a senha com o `PasswordGenerator`; salva pelo `Repository<PasswordEntity>`; devolve o DTO | RF-01 a RF-04, RN-08, D-10, D-11, D-15, A-05, A-06 | T-08, T-11 | Teste unitário (repositório falso): o id é UUID v4; o `createdAt` é ISO 8601; o repositório é chamado antes do retorno; o retorno é um `PasswordResponseDto`, não a entidade; duas chamadas dão ids diferentes (CA-09) |
| T-14 | Criar o método `findById(id)` do `PasswordsService`: devolve o `PasswordResponseDto` ou lança `NotFoundException` | RF-05, RF-06, CB-08, A-05 | T-13 | Teste unitário (repositório falso): id existente devolve o DTO com os mesmos dados; id inexistente lança `NotFoundException` |
| T-15 | Criar `CreatePasswordDto` (`length` opcional, validado com as constantes da T-06), `PasswordsController` com `POST /passwords` e `PasswordsModule`; importar o módulo no `AppModule` | RF-01, RF-02, RF-07, D-07, C-04, C-06, A-02, A-03 | T-12, T-13 | Testes em `test/integration/http/passwords.int-spec.ts` (com `configureApp` e `DB_PATH=:memory:`): sem corpo → 201 com senha de 16 (CA-01); `length` 16, 20 e 128 → 201 com esse tamanho (CA-02); duas chamadas → ids diferentes (CA-09); `length` 15, 129, `"16"`, `"abc"` e 16.5 → 400 em ProblemDetails, e nada é salvo (CA-05) |
| T-16 | Adicionar `GET /passwords/:id` ao `PasswordsController`, com `ParseUUIDPipe({ version: '4' })` | RF-05, RF-06, RF-07, D-09, C-05, C-06 | T-14, T-15 | Testes no mesmo arquivo da T-15: id gerado no POST → 200 com a mesma senha, id e `createdAt` (CA-06); `abc` → 400 em ProblemDetails (CA-07); UUID v4 válido inexistente → 404 em ProblemDetails (CA-08) |
| T-17 | Verificação final e README: adicionar ao README o aviso de que o projeto não é para produção e como rodar e testar | Definição de pronto, Q-01, Q-02, Q-09, Q-10, C-07, C-11, R-04 | T-02, T-03, T-16, T-18 | `npm run build`, `npm run lint` e `npm test` passam; `npm run format` não gera diff; `grep -rnE "export (\*|\{[^}]*\}) from" src test` não encontra nada (C-11); com `data/` apagada, `npm run start` sobe sem erros e os dois endpoints respondem; o README tem o aviso |
| T-18 | Remover `src/app.controller.ts` e `src/app.service.ts` gerados pelo CLI e tirá-los do `AppModule` | D-01, A-08 | T-15 | Os dois arquivos não existem; `grep -rn -e AppController -e AppService src test` não encontra nada; `GET /` responde 404 em ProblemDetails |

## Rastreabilidade

Cada critério de aceite da spec é verificado por pelo menos uma tarefa:

| Critério | Tarefa(s) |
|---|---|
| CA-01 | T-08, T-15 |
| CA-02 | T-15 |
| CA-03, CA-04 | T-08 |
| CA-05 | T-15 |
| CA-06, CA-07, CA-08 | T-16 |
| CA-09 | T-13, T-15 |
