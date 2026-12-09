# Constituição do projeto

Regras que valem para qualquer funcionalidade deste projeto. Toda regra aqui precisa ser verificável olhando o código, rodando um comando ou lendo o plano. Se não dá para dizer "cumpriu" ou "não cumpriu", não é regra.

## Stack

- S-01: Runtime Node.js 26 LTS, na versão 26.15.0 ou superior dentro da linha 26. A versão é fixada no campo `engines` do `package.json` (`>=26.15.0 <27`).
- S-02: Linguagem TypeScript com `strict: true` no `tsconfig.json`.
- S-03: Framework NestJS 12, com projeto em módulos ES (ESM).
- S-04: Banco de dados SQLite, em arquivo local para execução e em memória (`:memory:`) para testes.
- S-05: Acesso a dados via TypeORM (`@nestjs/typeorm`). Nenhum SQL escrito à mão fora de migrações.
- S-06: Validação de entrada via `class-validator` + `class-transformer` com `ValidationPipe` global.
- S-07: Testes com Vitest (unitários e integração) e Supertest (requisições HTTP nos testes de integração).
- S-08: Gerenciador de pacotes npm; o `package-lock.json` é versionado.
- S-09: Todo o código da aplicação vive dentro da pasta `src/`.

## Arquitetura

Arquitetura em camadas, organizada por módulo de funcionalidade (feature module do NestJS):

```
src/
  app.module.ts
  main.ts
  common/              # filtros, pipes e utilitários compartilhados
  <modulo>/            # ex.: passwords/
    <modulo>.module.ts
    <modulo>.controller.ts   # camada HTTP
    <modulo>.service.ts      # regra de negócio / caso de uso
    <modulo>.repository.ts   # acesso a dados (opcional, pode usar Repository<T> do TypeORM)
    entities/                # entidades do banco
    dto/                     # contratos de entrada e saída
test/
  unit/                # testes unitários, espelhando a estrutura de src/
  integration/         # testes de integração
    http/              # via requisições HTTP, um arquivo por recurso
    database/          # banco + migrações, sem HTTP
```

- A-01: O fluxo é sempre Controller → Service → Repositório. Nenhuma camada pula outra.
- A-02: Controller não acessa banco diretamente: não injeta `Repository`, `DataSource` nem `EntityManager`.
- A-03: Controller não contém regra de negócio: apenas recebe o DTO, chama o service e devolve a resposta.
- A-04: Regras de negócio (ex.: geração e validação de senha) ficam no service ou em classes puras chamadas por ele, sem dependência de HTTP (`Request`, `Response`, decorators HTTP).
- A-05: Entidades do banco não são retornadas diretamente pela API; a resposta usa um DTO de saída.
- A-06: Toda dependência é recebida por injeção de dependência do NestJS (nada de `new` em services/repositórios dentro de outras classes).
- A-07: Configurações (caminho do banco, porta) vêm de variáveis de ambiente, com valor padrão definido em um único lugar.
- A-08: Nenhuma dependência nova (pacote npm) entra sem justificativa escrita na seção "Decisões" do `plan.md`.
- A-09: O esquema do banco só é alterado por migrações; `synchronize` é proibido em qualquer ambiente.

## Qualidade

- Q-01: O projeto compila (`npm run build`) sem erros e sem warnings.
- Q-02: O lint com oxlint (`npm run lint`) passa sem erros.
- Q-03: Toda regra de negócio tem ao menos um teste unitário.
- Q-04: Todo endpoint tem ao menos um teste de integração do caminho feliz.
- Q-05: Todo endpoint tem ao menos um teste de integração para cada resposta de erro documentada (ex.: 400, 404).
- Q-06: Erro de validação de entrada sempre retorna HTTP 400 no formato ProblemDetails (RFC 9457: `type`, `title`, `status`, `detail`, `instance`).
- Q-07: Recurso não encontrado sempre retorna HTTP 404 no formato ProblemDetails.
- Q-08: Erros não tratados retornam HTTP 500 em ProblemDetails, sem expor stack trace no corpo da resposta.
- Q-09: Todos os testes passam (`npm test` e `npm run test:integration`) antes de qualquer commit na `main`.
- Q-10: A aplicação sobe (`npm run start`) sem erros no console.
- Q-11: Testes não dependem de ordem de execução nem de estado deixado por outro teste (banco em memória recriado por suíte).

## Convenções

- C-01: Código (nomes de classes, métodos, variáveis, arquivos) em inglês. Documentação em `specs/` em português.
- C-02: Arquivos em `kebab-case` com sufixo do tipo do NestJS: `.controller.ts`, `.service.ts`, `.module.ts`, `.entity.ts`, `.dto.ts`, `.spec.ts`, `.int-spec.ts`.
- C-03: Classes em `PascalCase`; métodos e variáveis em `camelCase`; constantes globais em `UPPER_SNAKE_CASE`.
- C-04: Rotas em inglês, no plural e em `kebab-case` (ex.: `/passwords`, `/passwords/:id`).
- C-05: Identificadores públicos de recursos são GUID/UUID v4, validados na entrada (`ParseUUIDPipe` ou equivalente).
- C-06: Respostas de criação retornam HTTP 201; consultas bem-sucedidas retornam HTTP 200.
- C-07: Formatação automática com Prettier; o código commitado está formatado (`npm run format` não gera diff).
- C-08: Proibido uso de `any` explícito (regra `typescript/no-explicit-any` do oxlint ativa como erro).
- C-09: Nenhum teste fica dentro de `src/`. Testes unitários ficam em `test/unit/`, espelhando o caminho do arquivo testado em `src/` (`*.spec.ts`). Testes de integração ficam em `test/integration/` (`*.int-spec.ts`): os que fazem requisições HTTP em `test/integration/http/`, um arquivo por recurso; os de banco, sem HTTP, em `test/integration/database/`.
- C-10: Mensagens de commit seguem Conventional Commits (`feat:`, `fix:`, `test:`, `docs:`, `chore:`, `refactor:`).
- C-11: Proibido usar barrel files: nenhum arquivo em `src/` ou `test/` reexporta o que outro arquivo define (`export * from`, `export { ... } from`). Todo import aponta para o arquivo que define o símbolo (ex.: `../passwords/entities/password.entity.js`, nunca `../passwords/index.js`).

## Governança

- G-01: A ordem de trabalho é sempre: constituição → `spec.md` → `plan.md` → `tasks.md` → implementação. Nada é implementado sem estar em uma tarefa.
- G-02: Toda tarefa do `tasks.md` referencia sua origem (requisito, regra ou decisão) e tem um critério de "concluída quando" verificável.
- G-03: Cada implementação cobre apenas uma tarefa por vez; arquivos fora do escopo da tarefa não são alterados.
- G-04: Em conflito entre documentos, vale a precedência: constituição > spec > plan > tasks.
- G-05: Mudança de comportamento exige atualizar primeiro o `spec.md` (e, se necessário, `plan.md` e `tasks.md`) antes do código.
- G-06: Alterações nesta constituição são feitas em commit próprio (`docs: constitution ...`), com a justificativa na mensagem do commit.
- G-07: Uma tarefa só é marcada como concluída quando o build passa, todos os testes passam e o critério de "concluída quando" foi atendido.
