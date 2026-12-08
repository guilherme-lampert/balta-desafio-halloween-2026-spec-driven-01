# Gerador de Senhas Fortes

## Problema

Criar senhas fortes "na mão" é lento e as pessoas tendem a repetir padrões fáceis de adivinhar: palavras comuns, datas, sequências curtas. Além disso, quando uma senha é gerada por uma ferramenta, ela costuma se perder depois. Não há como recuperá-la sem copiar e guardar em outro lugar na hora.

## Objetivo

Oferecer um serviço que:

1. Gera, sob demanda, senhas que sempre atendem a um padrão mínimo de força.
2. Guarda cada senha gerada e devolve um identificador único para ela.
3. Permite consultar depois uma senha gerada, informando apenas esse identificador.

> Este é um projeto lúdico, apenas para aprender Spec-Driven Development. Não deve ser usado em produção.

## Usuários

- **Consumidor do serviço**: uma pessoa ou sistema que precisa de uma senha forte e quer poder recuperá-la depois. Não há distinção de perfis nem autenticação: qualquer consumidor pode gerar e consultar senhas.

## Histórias

- **H-01**: Como consumidor, quero pedir uma nova senha forte para não ter que criá-la manualmente.
- **H-02**: Como consumidor, quero receber um identificador junto com a senha gerada para poder encontrá-la depois.
- **H-03**: Como consumidor, quero consultar uma senha informando seu identificador para recuperá-la quando precisar.
- **H-04**: Como consumidor, quero ser avisado claramente quando informo um identificador inválido ou inexistente para saber o que corrigir.

## Requisitos funcionais

- **RF-01**: O serviço deve permitir solicitar a geração de uma nova senha. (H-01)
- **RF-02**: O consumidor pode, opcionalmente, informar o tamanho desejado da senha. Se não informar, usa o tamanho padrão. (H-01)
- **RF-03**: Toda senha gerada deve ser armazenada antes de ser devolvida ao consumidor. (H-02)
- **RF-04**: Ao gerar uma senha, o serviço deve devolver a senha, seu identificador único e a data e hora de criação. (H-02)
- **RF-05**: O serviço deve permitir consultar uma senha armazenada a partir do seu identificador. (H-03)
- **RF-06**: A consulta deve devolver a senha, seu identificador e a data e hora de criação. (H-03)
- **RF-07**: O serviço deve informar o motivo do erro, de forma clara, quando a solicitação for inválida ou a senha não for encontrada. (H-04)

## Regras de negócio

- **RN-01**: A senha deve ter **no mínimo 16 caracteres**.
- **RN-02**: O tamanho padrão da senha, quando não informado, é **16 caracteres**.
- **RN-03**: O tamanho máximo permitido é **128 caracteres**.
- **RN-04**: A senha deve conter **pelo menos um** caractere de cada grupo:
  - letra maiúscula (`A-Z`);
  - letra minúscula (`a-z`);
  - dígito (`0-9`);
  - caractere especial, do conjunto: `! @ # $ % ^ & * ( ) - _ = + [ ] { } ; : , . ? /`
- **RN-05**: A senha **não pode conter espaços em branco** de nenhum tipo (espaço, tabulação, quebra de linha).
- **RN-06**: A senha só pode conter caracteres dos quatro grupos definidos em RN-04.
- **RN-07**: A posição dos caracteres de cada grupo deve ser aleatória. A senha não pode seguir uma ordem fixa como "maiúsculas primeiro, depois minúsculas...".
- **RN-08**: Cada senha gerada recebe um identificador único universal (GUID), criado pelo serviço e nunca informado pelo consumidor.
- **RN-09**: Uma senha armazenada não pode ser alterada nem apagada pelo consumidor.
- **RN-10**: A senha é armazenada como foi gerada, sem criptografia. Isso é aceitável apenas por ser um projeto de aprendizado.

## Casos de borda

- **CB-01**: Tamanho não informado → gera senha com 16 caracteres (RN-02).
- **CB-02**: Tamanho igual a 16 → gera normalmente (limite inferior aceito).
- **CB-03**: Tamanho igual a 128 → gera normalmente (limite superior aceito).
- **CB-04**: Tamanho menor que 16 (ex.: 15, 0 ou negativo) → solicitação recusada como entrada inválida.
- **CB-05**: Tamanho maior que 128 → solicitação recusada como entrada inválida.
- **CB-06**: Tamanho não numérico ou fracionário (ex.: `"abc"`, `16.5`) → solicitação recusada como entrada inválida.
- **CB-07**: Consulta com identificador em formato inválido (ex.: `123`, `abc`) → solicitação recusada como entrada inválida.
- **CB-08**: Consulta com identificador em formato válido, mas que não existe → informa que a senha não foi encontrada.
- **CB-09**: Duas gerações seguidas → produzem identificadores diferentes e, com altíssima probabilidade, senhas diferentes.
- **CB-10**: Geração com o tamanho mínimo de 16 → a senha ainda contém pelo menos um caractere de cada grupo (RN-04).

## Fora de escopo

- Autenticação, autorização ou controle de quem gerou cada senha.
- Criptografia ou hash das senhas armazenadas.
- Listar todas as senhas armazenadas.
- Editar ou excluir senhas.
- Expiração automática de senhas.
- Personalizar quais grupos de caracteres entram na senha (ex.: "sem caracteres especiais").
- Receber uma senha do consumidor para avaliar se ela é forte.
- Interface visual: o serviço é consumido apenas por chamadas diretas.
- Limite de requisições, auditoria e outros recursos de segurança de produção.

## Critérios de aceite

- **CA-01**: Dado que nenhum tamanho foi informado, quando eu solicito uma senha, então recebo uma senha com exatamente 16 caracteres, seu identificador e a data de criação. (RF-01, RF-04, RN-02)
- **CA-02**: Dado um tamanho válido entre 16 e 128, quando eu solicito uma senha, então recebo uma senha com exatamente esse tamanho. (RF-02, RN-01, RN-03)
- **CA-03**: Para qualquer senha gerada, ela contém ao menos uma letra maiúscula, uma minúscula, um dígito e um caractere especial do conjunto permitido. (RN-04)
- **CA-04**: Para qualquer senha gerada, ela não contém nenhum espaço em branco nem caracteres fora dos grupos permitidos. (RN-05, RN-06)
- **CA-05**: Dado um tamanho menor que 16, maior que 128 ou que não seja um número inteiro, quando eu solicito uma senha, então a solicitação é recusada como entrada inválida, com o motivo, e nada é armazenado. (RF-07, CB-04, CB-05, CB-06)
- **CA-06**: Dada uma senha gerada, quando eu consulto pelo identificador recebido, então recebo a mesma senha, o mesmo identificador e a mesma data de criação. (RF-03, RF-05, RF-06)
- **CA-07**: Dado um identificador em formato inválido, quando eu consulto, então a solicitação é recusada como entrada inválida, com o motivo. (RF-07, CB-07)
- **CA-08**: Dado um identificador em formato válido que não existe, quando eu consulto, então sou informado de que a senha não foi encontrada. (RF-07, CB-08)
- **CA-09**: Dadas duas solicitações de geração seguidas, então os identificadores devolvidos são diferentes. (RN-08, CB-09)
