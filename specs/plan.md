# Plano técnico

## Contexto

Este plano descreve **como** implementar o [spec.md](spec.md) (Gerador de Senhas Fortes) dentro das regras da [constitution.md](constitution.md).

O que precisa ser entregue:

- Uma API com dois endpoints: um que **gera e armazena** uma senha forte (RF-01 a RF-04) e outro que **consulta** uma senha pelo identificador (RF-05, RF-06).
- Erros claros para entrada inválida e senha não encontrada (RF-07).
- Testes unitários para as regras de negócio e testes de integração para os endpoints (Q-03, Q-04, Q-05).

Restrições herdadas:

- Stack fixada na constituição: Node.js 26, NestJS 12 (ESM), TypeScript strict, SQLite, TypeORM, class-validator, Vitest, Supertest, oxlint e Prettier (S-01 a S-08).
- Projeto de aprendizado: sem criptografia nem autenticação (RN-10, Fora de escopo).

## Arquitetura

O projeto NestJS fica na raiz do repositório: `package.json`, `src/` e `test/`. Há um único módulo de funcionalidade, `passwords`, e uma pasta `common/` para o que é transversal.

```
src/
  main.ts                         # sobe a aplicação (usa configureApp)
  app.module.ts                   # importa TypeOrmModule e PasswordsModule
  app.setup.ts                    # configureApp(): ValidationPipe + filtro ProblemDetails
  config/
    app.config.ts                 # lê variáveis de ambiente com valores padrão (A-07)
  database/
    database.options.ts           # opções do TypeORM compartilhadas (entidades, migrações);
                                  # cria a pasta do DB_PATH se não existir (D-14)
    migrations/
      1765224000000-create-passwords-table.ts   # cria a tabela passwords (D-03)
  common/
    filters/
      problem-details.filter.ts   # converte qualquer exceção em ProblemDetails
  passwords/
    passwords.module.ts
    passwords.controller.ts       # POST /passwords, GET /passwords/:id
    passwords.service.ts          # caso de uso: gerar+salvar, buscar
    password-generator.ts         # regra de negócio pura (RN-01 a RN-07)
    password-rules.ts             # constantes: tamanhos e grupos de caracteres
    entities/
      password.entity.ts
    dto/
      create-password.dto.ts      # entrada: length?
      password-response.dto.ts    # saída: id, password, createdAt
test/                             # todos os testes ficam aqui (D-16)
  unit/                           # espelha a estrutura de src/
    passwords/
      password-generator.spec.ts
      passwords.service.spec.ts
  integration/                    # peças reais juntas
    http/                         # via requisições HTTP; um arquivo por recurso
      passwords.int-spec.ts
    database/                     # banco + migrações, sem HTTP
      migrations.int-spec.ts      # migrações aplicadas = entidade (R-03)
data/                             # criada em tempo de execução, fora do git (D-14)
  passwords.sqlite
```

Fluxo de uma requisição (A-01):

```
HTTP → ValidationPipe → PasswordsController → PasswordsService → PasswordGenerator (regra)
                                                     └──────────→ Repository<PasswordEntity> → SQLite
Exceção em qualquer ponto → ProblemDetailsFilter → resposta application/problem+json
```

- O controller só recebe o DTO, chama o service e devolve o DTO de saída (A-02, A-03).
- O `PasswordGenerator` não conhece HTTP nem banco. É testado isoladamente (A-04, Q-03).
- O service converte a entidade em `PasswordResponseDto` antes de devolvê-la (A-05).

## Decisões

Cada decisão traz a justificativa e a origem.

- **D-01: Gerar o projeto com o Nest CLI 12 na raiz do repositório, como projeto ESM e sem prompts.** Comando:

  ```bash
  npx @nestjs/cli@12 new passwords-api --directory . --type esm \
    --package-manager npm --strict --skip-git --no-observe --skip-skills --no-interactive
  ```

  Justificativa de cada parte:
  - **ESM (`--type esm`)**: é o padrão do NestJS 12, e todos os pacotes do core agora são publicados como ESM. Nesse modo o CLI gera o projeto com **Vitest** (testes) e **oxlint** (lint) já configurados (S-07, Q-02).
  - **`--strict`**: liga o `strict` do TypeScript (S-02).
  - **`--package-manager npm`**: atende S-08.
  - **`--skip-git`**: o repositório já existe.
  - **`--no-observe`**: o NestJS Observe é instrumentação de observabilidade, que está fora do escopo e adicionaria dependências sem justificativa (A-08).
  - **`--skip-skills`**: não gera arquivos de skills para agentes, mantendo o repositório só com o que a constituição pede.
  - **`--no-interactive`**: o resultado não depende de respostas digitadas na hora, então qualquer pessoa ou agente que rodar o comando obtém o mesmo projeto.

  Depois de gerar:
  - O `.gitignore` ignora `node_modules`, `data/` (D-14), `dist/` (saída do build), `coverage/` (relatório de cobertura, D-17) e `*.tsbuildinfo` (cache do compilador). O modelo original do repositório, voltado a .NET, foi removido por não se aplicar a este projeto.
  - O `README.md` gerado pelo CLI é removido. Ele é só o modelo do Nest e conflita com o `readme.md` do desafio: em sistemas que não diferenciam maiúsculas de minúsculas (Windows, macOS), os dois não podem coexistir.
  - O `AGENTS.md` gerado pelo CLI (mesmo com `--skip-skills`) é removido. Ele contradiz a constituição (testes ao lado do código, contra C-09; script `test:e2e`, contra D-17) e recomenda o NestJS Observe, fora do escopo. Agentes leem esse arquivo automaticamente; a fonte de verdade deste projeto é a pasta `specs/`.
  - O pacote `@nestjs/mau` e o script `deploy` gerados pelo CLI são removidos. Servem para publicar na nuvem da Nest, o que está fora do escopo (A-08).
  - O `AppController` e o `AppService` gerados pelo CLI (`GET /` respondendo `Hello World!`) são removidos, e o `AppModule` deixa de registrá-los. São só exemplo do modelo do Nest, não atendem nenhum requisito da spec e não fazem parte da Arquitetura deste plano. Como só foram identificados depois de o `AppModule` passar a importar o `PasswordsModule`, a remoção é feita numa tarefa própria (T-18), e não na T-01.

- **D-01b: Usar o Prettier que o CLI já gera.**
  O `nest new` instalou `prettier`, criou o `.prettierrc` e o script `npm run format`, o que atende C-07 sem dependência nova. Basta conferir a configuração e formatar o projeto.

- **D-02: Usar o driver `better-sqlite3` no TypeORM (`type: 'better-sqlite3'`).**
  É síncrono, rápido e suporta `:memory:`, necessário para testes isolados (S-04, Q-11). O TypeORM tem suporte oficial a ele. Alternativa descartada: `sqlite3`, que é assíncrono e mais lento, sem ganho para este caso.

- **D-03: O esquema do banco é criado e evoluído somente por migrações do TypeORM, com `synchronize: false` em todos os ambientes.**
  - Migrações deixam cada mudança de esquema versionada, revisável no código e reproduzível. Isso evita que o TypeORM altere ou apague colunas sozinho quando a entidade muda. A regra S-05 também prevê que SQL só existe dentro de migrações.
  - As migrações rodam automaticamente ao subir a aplicação (`migrationsRun: true`), inclusive nos testes com `:memory:`. Assim os testes usam exatamente o mesmo esquema da aplicação real (Q-11).
  - Entidades e migrações são registradas pela classe (`entities: [PasswordEntity]`, `migrations: [CreatePasswordsTable...]`), nunca por glob. Isso evita os problemas de carregamento em ESM (R-07).
  - A primeira migração (`create-passwords-table`) é escrita à mão, com `up` (`CREATE TABLE`) e `down` (`DROP TABLE`). Gerá-la pela CLI do TypeORM exigiria um executor de TypeScript (`ts-node` ou `tsx`) só para isso, ou seja, uma dependência nova sem ganho real para uma única tabela (A-08). O risco de a migração escrita à mão divergir da entidade é tratado em R-03.
  - Como o projeto não vai para produção e não há dados a preservar, uma mudança na entidade **edita a migração existente** em vez de criar uma nova. Depois disso, o arquivo do banco local (`DB_PATH`) é apagado e a aplicação sobe de novo, recriando o esquema do zero. Toda mudança na entidade e a edição da migração correspondente ficam no mesmo commit, e o teste de R-03 garante que as duas continuam iguais.

- **D-04: Gerar a senha com `crypto.randomInt` do Node.js (módulo nativo `node:crypto`).**
  É um gerador criptograficamente seguro e não adiciona dependência (A-08). `Math.random` foi descartado por ser previsível.

- **D-05: Algoritmo de geração (RN-04, RN-06, RN-07, CB-10).**
  1. Sortear 1 caractere de cada grupo: maiúsculas, minúsculas, dígitos e especiais. Isso garante RN-04 mesmo com 16 caracteres.
  2. Completar até o tamanho pedido sorteando da união dos quatro grupos.
  3. Embaralhar o resultado com Fisher–Yates, usando `crypto.randomInt`. Isso garante RN-07.

  Como os grupos não contêm espaço, RN-05 é garantida por construção. Mesmo assim, ela é coberta por teste.

- **D-06: As constantes de regra ficam em um único arquivo (`password-rules.ts`).**
  `MIN_LENGTH = 16`, `DEFAULT_LENGTH = 16`, `MAX_LENGTH = 128` e os quatro grupos de caracteres (RN-01 a RN-04). Tanto o DTO quanto o gerador usam essas constantes, assim a regra não fica duplicada.

- **D-07: Validar o tamanho em duas camadas.**
  - No DTO, com `@IsOptional() @IsInt() @Min(16) @Max(128)`, que devolve 400 com o motivo (CB-04 a CB-06, Q-06).
  - No `PasswordGenerator`, que lança erro se receber um tamanho fora da faixa. A regra de negócio não pode depender só da camada HTTP (A-04).

- **D-08: Não usar `ValidationPipe` com conversão implícita de tipos.**
  O pipe é configurado com `transform: true` e `whitelist: true`, mas sem `enableImplicitConversion`. Assim `"16"` (texto) e `16.5` são recusados como inválidos (CB-06), em vez de convertidos silenciosamente.

- **D-09: Validar o identificador da consulta com `ParseUUIDPipe({ version: '4' })`.**
  Um formato inválido vira 400 antes de chegar ao service (CB-07, C-05).

- **D-10: O identificador (UUID v4) é gerado pelo service com `crypto.randomUUID()`.**
  Ele não é gerado pelo banco nem pelo TypeORM. Isso deixa explícito que o servidor cria o ID (RN-08), não depende do driver e facilita o teste unitário.

- **D-11: `createdAt` é gerado pelo service (`new Date().toISOString()`) e salvo como texto ISO 8601 UTC.**
  O SQLite não tem tipo de data nativo e o TypeORM pode perder milissegundos na conversão. Guardar o texto exato garante que gerar e consultar devolvam a mesma data (CA-06).

- **D-12: Implementar um filtro global de exceções (`ProblemDetailsFilter`) que responde no formato RFC 9457 com `Content-Type: application/problem+json`.**
  O NestJS não oferece ProblemDetails nativamente, e a constituição exige esse formato (Q-06, Q-07, Q-08). O filtro faz o seguinte:
  - `BadRequestException` → 400, com `detail` resumido e a extensão `errors: string[]` contendo as mensagens de validação.
  - `NotFoundException` → 404.
  - Outras `HttpException` → mantêm o status original.
  - Qualquer outro erro → 500, com `detail` genérico e sem stack trace. O erro é registrado no log do servidor.

  Isso é feito sem biblioteca externa (A-08).

- **D-13: Centralizar a configuração dos pipes e do filtro em `configureApp(app)` (`app.setup.ts`).**
  `main.ts` e os testes de integração HTTP chamam a mesma função. Assim os testes de integração exercitam exatamente o mesmo comportamento da aplicação real (Q-04, Q-05).

- **D-14: Configuração por variáveis de ambiente lidas em `config/app.config.ts`, sem `@nestjs/config`.**
  - `PORT`: padrão `3000`.
  - `DB_PATH`: padrão `data/passwords.sqlite`. Nos testes é `:memory:`.

  São só duas variáveis, então `process.env` com valor padrão em um único lugar resolve (A-07) sem nova dependência (A-08).

  Sobre a pasta do banco:
  - `data/` entra no `.gitignore`, pois o banco local é gerado em tempo de execução e não deve ser versionado.
  - O `better-sqlite3` cria o arquivo do banco, mas **não cria pastas**. Num clone novo, `data/` não existe, e a aplicação falharia ao subir (Q-10).
  - Por isso, `database.options.ts` cria a pasta antes de abrir a conexão, com `mkdirSync(dirname(DB_PATH), { recursive: true })`, sempre que `DB_PATH` não for `:memory:`. Isso funciona para qualquer caminho informado em `DB_PATH`, não só para o padrão. Usa só o módulo nativo `node:fs`, sem dependência nova (A-08).
  - Alternativa descartada: versionar `data/.gitkeep`. É mais simples, mas só cobre o caminho padrão.

- **D-15: O service injeta o `Repository<PasswordEntity>` do TypeORM diretamente, sem repositório customizado.**
  As operações são só "inserir" e "buscar por id", que o repositório padrão já oferece. Um repositório próprio seria uma camada sem regra (A-01 continua atendida: Controller → Service → Repositório).

- **D-16: Todos os testes ficam em `test/`, separados em `test/unit/` e `test/integration/` (com `http/` e `database/`), e nenhum teste fica dentro de `src/`.**
  - `src/` contém só código da aplicação (S-09), o que facilita ler a estrutura e garante que nenhum teste vá parar no build.
  - `test/unit/` espelha a estrutura de `src/`: o teste de `src/passwords/password-generator.ts` fica em `test/unit/passwords/password-generator.spec.ts`. Assim é fácil achar o teste de cada arquivo e ver qual arquivo ainda não tem teste (Q-03).
  - `test/integration/` reúne os testes que juntam peças reais:
    - `http/` sobe a aplicação inteira em memória, com o SQLite `:memory:` e as migrações reais, e faz requisições com Supertest. Há um arquivo por recurso (`passwords.int-spec.ts` cobre `/passwords`), porque esses testes verificam comportamento de ponta a ponta da API, não um arquivo específico.
    - `database/` testa o banco e as migrações sem HTTP. Espelha `src/database/`.
  - Usamos o nome "integração" em vez do "e2e" do Nest: esses testes rodam a aplicação dentro do processo do teste, sem o processo real nem rede, então "integração" é o termo mais preciso. Isso também deixa o vocabulário igual ao da constituição (Q-04, Q-05).
  - A configuração gerada pelo CLI espera testes unitários dentro de `src/` e pode incluir um teste de exemplo `test/app.e2e-spec.ts`. Ela é ajustada conforme D-17, e o teste de exemplo e o script `test:e2e` gerados são removidos.
  - Os testes importam o código de `src/` por caminho relativo (ex.: `../../../src/passwords/password-generator.js`).

- **D-17: Scripts de teste separados por tipo, mais um script de cobertura.**
  - O `vitest.config.ts` define dois projetos do Vitest (`test.projects`), cada um com `extends: true` para herdar a configuração da raiz (por exemplo, a resolução de caminhos do `tsconfig`). O `vitest.config.e2e.ts` gerado pelo CLI é removido:
    - `unit`, que inclui `test/unit/**/*.spec.ts`;
    - `integration`, que inclui `test/integration/**/*.int-spec.ts`.
  - Scripts no `package.json`:

    | Script | Comando | O que faz |
    |---|---|---|
    | `test` | `vitest run` | Roda unitários e integração, sem cobertura (Q-09) |
    | `test:unit` | `vitest run --project unit` | Só os unitários |
    | `test:integration` | `vitest run --project integration` | Só os de integração (Q-09) |
    | `test:cov` | `vitest run --coverage` | Unitários e integração, com relatório de cobertura em `coverage/` |

  - O `test:cov` e o pacote `@vitest/coverage-v8` vêm do CLI, então não há dependência nova (A-08). Como o `vitest run` sem `--project` roda os dois projetos, a cobertura considera todos os testes. A cobertura mede `src/**` (`coverage.include`), para que arquivos sem nenhum teste também apareçam no relatório.
  - Não há meta mínima de cobertura: a constituição exige testes por regra de negócio e por endpoint (Q-03 a Q-05), não uma porcentagem.
  - Os scripts `test:watch` e `test:debug` gerados pelo CLI são mantidos, por serem só atalhos de desenvolvimento.

### Dependências adicionadas (A-08)

Além do que o `nest new` já instala:

| Pacote | Motivo |
|---|---|
| `@nestjs/typeorm`, `typeorm` | Acesso a dados exigido pela constituição (S-05) |
| `better-sqlite3`, `@types/better-sqlite3` | Driver SQLite (S-04, D-02) |
| `class-validator`, `class-transformer` | Validação da entrada via `ValidationPipe` (S-06, D-07, D-08). Continuam suportados no NestJS 12; o Standard Schema é uma alternativa, não um substituto |

## Modelo de dados

Tabela `passwords` (entidade `PasswordEntity`):

| Coluna | Tipo SQLite | Restrições | Origem |
|---|---|---|---|
| `id` | `varchar(36)` | chave primária, UUID v4 gerado pelo service | RN-08, D-10 |
| `value` | `varchar(128)` | não nulo; senha em texto puro | RF-03, RN-03, RN-10 |
| `created_at` | `varchar(24)` | não nulo; ISO 8601 UTC (`2026-12-08T19:51:00.000Z`) | RF-04, D-11 |

- Não há operação de atualização nem exclusão (RN-09).
- Na API a coluna `value` aparece como `password`. O nome interno evita ambiguidade com o nome da entidade.

## Contratos

Todas as respostas de erro usam `Content-Type: application/problem+json` (D-12).

### `POST /passwords`: gerar senha (RF-01 a RF-04)

**Requisição** (corpo opcional):

```json
{ "length": 20 }
```

| Campo | Tipo | Obrigatório | Regra |
|---|---|---|---|
| `length` | inteiro | não | entre 16 e 128; padrão 16 |

**201 Created**:

```json
{
  "id": "3f1c2b9e-8a4d-4c6e-9b1a-2d7e5f0a1c3b",
  "password": "aK9#mQ2!xZ7@pL4$vR1%",
  "createdAt": "2026-12-08T19:51:00.000Z"
}
```

**400 Bad Request** (CB-04, CB-05, CB-06):

```json
{
  "type": "about:blank",
  "title": "Bad Request",
  "status": 400,
  "detail": "A requisição contém dados inválidos.",
  "instance": "/passwords",
  "errors": ["length must not be less than 16"]
}
```

### `GET /passwords/:id`: consultar senha (RF-05, RF-06)

**200 OK**: mesmo corpo do 201 acima.

**400 Bad Request**: `id` não é um UUID v4 (CB-07).

```json
{
  "type": "about:blank",
  "title": "Bad Request",
  "status": 400,
  "detail": "Validation failed (uuid v4 is expected)",
  "instance": "/passwords/abc"
}
```

**404 Not Found**: UUID válido, mas inexistente (CB-08).

```json
{
  "type": "about:blank",
  "title": "Not Found",
  "status": 404,
  "detail": "Senha com id '3f1c2b9e-8a4d-4c6e-9b1a-2d7e5f0a1c3b' não encontrada.",
  "instance": "/passwords/3f1c2b9e-8a4d-4c6e-9b1a-2d7e5f0a1c3b"
}
```

### Mapa critério de aceite → teste

| Critério | Tipo de teste | Onde |
|---|---|---|
| CA-01, CA-02 | integração HTTP | `test/integration/http/passwords.int-spec.ts` |
| CA-03, CA-04 | unitário (vários tamanhos, repetido N vezes) | `test/unit/passwords/password-generator.spec.ts` |
| CA-05 | integração HTTP (inclui conferir que nada foi salvo) | `test/integration/http/passwords.int-spec.ts` |
| CA-06, CA-07, CA-08 | integração HTTP | `test/integration/http/passwords.int-spec.ts` |
| CA-09 | unitário + integração HTTP | `test/unit/passwords/passwords.service.spec.ts`, `test/integration/http/passwords.int-spec.ts` |
| Esquema = entidade (D-03, R-03) | integração de banco | `test/integration/database/migrations.int-spec.ts` |

## Riscos

- **R-01: O `better-sqlite3` é um módulo nativo e pode falhar ao instalar** em algumas máquinas (falta de binário pré-compilado ou de ferramentas de build).
  *Mitigação:* usar Node.js 26 LTS (S-01) e uma versão do `better-sqlite3` que publique binários prontos para ele. Se falhar, trocar para o driver `sqlite3`. Essa troca afeta só a configuração do TypeORM (D-02).

- **R-02: Testes de aleatoriedade podem dar falso positivo.** Uma única geração pode cumprir as regras por sorte.
  *Mitigação:* os testes de CA-03 e CA-04 geram muitas senhas (ex.: 1000) em tamanhos variados (16, 17, 64, 128) e verificam cada uma.

- **R-03: A migração escrita à mão pode divergir da entidade** (D-03): por exemplo, uma coluna com nome ou tipo diferente. O erro só aparece em tempo de execução.
  *Mitigação:* um teste de integração aplica as migrações num banco `:memory:` e confere que `dataSource.driver.createSchemaBuilder().log()` não retorna nenhuma query pendente. Se o esquema criado pelas migrações não bater com a entidade, o teste falha.

- **R-04: Senhas guardadas em texto puro** (RN-10).
  *Mitigação:* risco aceito e documentado na spec. O README deve avisar que o projeto não é para produção.

- **R-05: Diferenças entre a mensagem padrão do NestJS e o formato ProblemDetails** podem escapar em algum erro não previsto.
  *Mitigação:* o filtro é global e captura qualquer exceção (D-12), e há testes de integração HTTP para 400 e 404 em cada endpoint (Q-05).

- **R-06: Divergência entre a validação do DTO e a do gerador** (D-07).
  *Mitigação:* ambos leem as mesmas constantes de `password-rules.ts` (D-06).

- **R-07: Compatibilidade de TypeORM e `@nestjs/typeorm` com projeto ESM no NestJS 12.** A documentação do NestJS 12 não diz nada específico sobre o `@nestjs/typeorm`, e o TypeORM tem histórico de problemas com ESM, como carregar entidades por glob e importações circulares.
  *Mitigação:*
  - Registrar a entidade pela classe (`entities: [PasswordEntity]`), nunca por glob.
  - Há uma única entidade, sem relações.
  - Se a integração não funcionar, gerar o projeto com `--type cjs`. Nesse caso o CLI usa Jest em vez de Vitest, o que exige atualizar a regra S-07 da constituição.

- **R-08: Versão mínima do Node.js.** O CLI do NestJS 12 (`nest new`, `nest generate`) exige Node.js 22.22.3+, 24.15+ ou 26+. Uma versão mais antiga falha ao gerar o projeto. O projeto usa Node.js 26.15.0 (S-01), que atende esse mínimo.
  *Mitigação:* a versão é fixada em S-01 e no `engines` do `package.json`. Confira com `node --version` antes de rodar o D-01.
