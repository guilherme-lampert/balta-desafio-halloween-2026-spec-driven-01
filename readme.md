<img width="100%" alt="Halloween 2026" src="https://baltaio.blob.core.windows.net/static/images/v4/challenges/halloween-2026/banner.jpg" />

## 🎃 Halloween - Desafio 1

Oi, eu sou o [seu nome aqui] e este é o espaço onde compartilho minha jornada de aprendizado durante o desafio **Halloween 2026**, realizado pelo [balta.io](https://balta.io). 👻

Aqui você vai encontrar projetos, exercícios e códigos que estou desenvolvendo durante o desafio.

> ⚠️ **Não use em produção.** Este é um projeto lúdico, feito apenas para aprender Spec-Driven Development. As senhas são guardadas em texto puro, sem criptografia, e não há autenticação, limite de requisições nem outros recursos de segurança.

### Sobre este desafio
Neste desafio o objetivo é consolidar os fundamentos do Spec Driven Development, criando uma constituição, especificação, planejamento e tarefas manualmente para serem implementadas pela IA posteriormente.

#### O que foi implementado
- [Listar detalhes da implementação]

Neste processo eu aprendi:
* ✅

## Como rodar e testar

Pré-requisito: Node.js 26.15.0 ou superior na linha 26.

```bash
npm install
npm run start
```

A API sobe em `http://localhost:3000`. O banco SQLite é criado em `data/passwords.sqlite`. Para mudar a porta ou o caminho do banco, use as variáveis de ambiente `PORT` e `DB_PATH`.

Endpoints:

```bash
# Gera uma senha (o corpo é opcional; length vai de 16 a 128, padrão 16)
curl -X POST http://localhost:3000/passwords \
  -H "Content-Type: application/json" -d '{"length": 20}'

# Consulta uma senha pelo id devolvido na geração
curl http://localhost:3000/passwords/<id>
```

Testes:

| Comando | O que faz |
|---|---|
| `npm test` | Roda os testes unitários e os de integração |
| `npm run test:unit` | Só os unitários |
| `npm run test:integration` | Só os de integração |
| `npm run test:cov` | Todos os testes, com relatório de cobertura em `coverage/` |

Outros comandos: `npm run build` (compila), `npm run lint` (oxlint) e `npm run format` (Prettier).

A especificação, o plano e as tarefas estão em [`specs/`](specs/).

## Bagde
<img src="https://baltaio.blob.core.windows.net/static/images/v4/challenges/halloween-2026/01.png" width="200" />

## Problema
--

## Sobre o Halloween 2026
O desafio **Halloween 2026** consiste em implementar implementar o modelo Spec Driven Development de ponta a ponta, criando apps completas com IA.

### Veja meu progresso no desafio
[Incluir link para o repositório central]
