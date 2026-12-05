# `.agents/`: agentes e skills do projeto

```
.agents/
  agents/revisor.md                     agente revisor de PR (só leitura)
  skills/revisao-organizador/SKILL.md   o que o revisor olha e o formato da saída
  sync.mjs                              copia agents/ e skills/ para .claude/
```

A fonte da verdade fica aqui, independente de ferramenta. O Claude Code
procura em `.claude/agents` e `.claude/skills`, então depois de editar algo
aqui rode, na raiz:

```bash
npm run agents:sync
```

## Revisor de PR

O `revisor` complementa o CI, não substitui: lint, type check, build e
testes já rodam no GitHub Actions. Ele procura o que esses sensores não pegam
(regras de negócio da Entrega, camadas, glossário, teste que não prova nada)
e não tem permissão de editar arquivos (`disallowedTools: Write, Edit`).

Fluxo:

```bash
gh pr create                                   # abre a PR
# no Claude Code:  @agent-revisor revise a PR #<n>   -> salva em revisao.md
gh pr comment <n> --body-file revisao.md       # posta a revisão
# depois: responda na PR com o seu resumo (aceitei / rejeitei / por quê)
```
