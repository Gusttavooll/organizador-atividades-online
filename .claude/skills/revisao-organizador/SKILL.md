---
name: revisao-organizador
description: Checklist de revisão de código do Organizador de Atividades Online (Next.js + FastAPI). Use ao revisar um diff ou uma PR deste repositório para achar o que lint, tipos e testes não pegam, como regra de negócio da Entrega violada, camada ou fronteira desrespeitada, nome fora do glossário e teste que não prova o comportamento novo, e para devolver os achados no formato padrão (bloqueia / sugestão / dúvida).
---

# Revisão do Organizador de Atividades Online

O CI já roda lint (ESLint, Ruff), type check (tsc, mypy), build, testes
(Vitest, pytest) e `npm audit`. **Não repita o que eles pegam**: estilo,
import não usado, tipo errado, teste vermelho. Esta revisão existe para o que
só uma leitura com contexto do projeto encontra.

Leia antes: `CLAUDE.md` (raiz) e o `CLAUDE.md` da pasta tocada
(`frontend/` ou `backend/`).

## O que olhar

### 1. Regras de negócio da Entrega (as que não podem quebrar)

- **Conteúdo original é sagrado.** `conteudo_original` (backend) /
  `conteudoOriginal` (frontend) nunca é alterado, truncado, "limpo" nem
  escondido. Classificação e enriquecimento acrescentam informação ao lado
  dele. Na interface, o professor sempre consegue ver o texto original
  (hoje: `EntregaCard` e a seção "Conteúdo original" do `EntregaDetalheModal`).
- **Aluno é identificado pelo e-mail, nunca escolhido à mão.** O webhook
  recebe só `email_aluno` + `disciplina_id` + `conteudo`. Qualquer mudança que
  faça o Apps Script ou o professor informar `aluno_id`/`turma_id` à mão, ou
  que filtre entregas "selecionando o aluno" no lugar da resolução por e-mail,
  bloqueia.
- **E-mail de aluno não aparece cru em log.** Use `mascarar_email`
  (`backend/app/core/masking.py`) em toda linha de log com e-mail.
- **Erro não vaza detalhe interno.** Service levanta
  `RecursoNaoEncontradoError` / `EmailJaCadastradoError`; o handler global
  transforma em 404/409. Nada de stack trace ou mensagem do Python na resposta.

### 2. Fronteiras e glossário

- **Backend em camadas, num sentido só:** `controllers → services →
  repositories`. Controller não importa repositório; service não importa
  schema nem levanta `HTTPException` (exceção permitida: `core/security.py` e
  `core/rate_limit.py`, que são dependências HTTP). Controller monta a
  resposta com a função de `views/`, não à mão. Dependência nova é ligada em
  `services/deps.py` ou `repositories/deps.py`.
- **Frontend:** lógica pura (filtrar, formatar, validar) fica em `lib/`
  (`lib/utils`, `lib/validations`), não espalhada no JSX, para poder ser
  testada sem navegador. Texto e cor de status/tipo só em
  `lib/utils/status.ts`. `'use client'` só no componente que tem
  interatividade de verdade, nunca na `page.tsx`. Cor por token do Tailwind
  (`bg-background-surface`, `text-foreground-muted`...), nunca hex solto.
- **Contrato front ↔ back 1:1:** campo novo ou renomeado em
  `backend/app/schemas` tem o par em `frontend/types` (`turma_id` ↔
  `turmaId`) e vice-versa.
- **Glossário:** os nomes do domínio são **Turma, Disciplina, Aluno,
  Entrega, Observação**, e os status `nao_lido`, `lido`, `corrigido`,
  `nao_corrigido`. Nome novo em inglês ou sinônimo (`student`, `class`,
  `submission`, `estudante`, `tarefa`) para o mesmo conceito é achado.
  Identificadores e textos de interface em português.

### 3. Teste que prova o comportamento novo

- Comportamento novo tem teste: frontend em `frontend/tests/*.test.ts`
  (Vitest), backend em `backend/tests/test_*.py` (pytest).
- O teste **falharia se a implementação quebrasse?** Desconfie de assert que
  só confere tamanho de lista, `toBeDefined`, `toBeTruthy` ou status HTTP sem
  olhar o corpo, quando o valor esperado é conhecido.
- Casos de borda do domínio cobertos quando fazem sentido: lista vazia,
  maiúsculas/minúsculas e acentos em nome e e-mail, espaços nas pontas, id
  inexistente (404), e-mail repetido (409).
- Verificador enfraquecido é sempre **bloqueia**: teste apagado ou com
  `.skip`/`.only`, `eslint-disable` / `# noqa` / `# type: ignore` sem
  justificativa, valor esperado trocado só para ficar verde, job do CI
  removido ou afrouxado.

## Como classificar cada achado

| Classe | Quando usar |
|---|---|
| **BLOQUEIA** | Quebra uma regra da seção 1, viola a direção das camadas, enfraquece verificador, ou o comportamento novo não tem nenhum teste. A PR não deveria entrar assim. |
| **SUGESTÃO** | Melhora real mas não obrigatória: nome fora do glossário, lógica que caberia em `lib/`, caso de borda que vale testar, duplicação. |
| **DÚVIDA** | Você não tem certeza se é problema (depende de decisão de produto ou de contexto fora do diff). Formule como pergunta. |

Só reporte o que viu no código, com evidência. Na dúvida entre reportar ou
não, use **DÚVIDA** em vez de inventar um problema. Poucos achados certos
valem mais que muitos duvidosos.

## Formato da saída

Markdown, pronto para virar comentário de PR (`gh pr comment --body-file`):

```markdown
## Revisão do agente revisor — PR #<número>

**Escopo examinado:** <arquivos lidos e o que a PR faz, em 1–2 linhas>

### Achados

#### 1. [BLOQUEIA] `caminho/do/arquivo.ts:42` — título curto
- **Problema:** o que está errado, citando o trecho.
- **Por que importa:** qual regra do projeto (seção 1, 2 ou 3) e o que
  quebra para quem (professor, aluno, quem mantém o código).
- **Sugestão:** a correção mínima.

#### 2. [SUGESTÃO] ...

#### 3. [DÚVIDA] ...

### Resumo
<N> achados: <x> bloqueia, <y> sugestão, <z> dúvida.
**O que ficou fora desta revisão:** <o que você não conseguiu verificar>
```

Ordene do mais grave ao menos grave (BLOQUEIA, SUGESTÃO, DÚVIDA). Se não
houver achados, escreva "Sem achados" e liste o que foi examinado.
