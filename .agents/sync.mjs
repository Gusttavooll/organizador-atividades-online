#!/usr/bin/env node
// Copia .agents/skills/* e .agents/agents/* para .claude/, que é onde o
// Claude Code procura. A fonte da verdade é sempre .agents/: edite lá e rode
// `npm run agents:sync` de novo. Copia item a item (não substitui a pasta
// inteira) para não apagar o que só existe em .claude/, como a skill
// painel-professor-ui.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

for (const pasta of ["skills", "agents"]) {
  const origem = path.join(raiz, ".agents", pasta);
  if (!existsSync(origem)) continue;
  const destino = path.join(raiz, ".claude", pasta);
  mkdirSync(destino, { recursive: true });

  for (const item of readdirSync(origem)) {
    const alvo = path.join(destino, item);
    rmSync(alvo, { recursive: true, force: true });
    cpSync(path.join(origem, item), alvo, { recursive: true });
    console.log(`.claude/${pasta}/${item} <- .agents/${pasta}/${item}`);
  }
}
