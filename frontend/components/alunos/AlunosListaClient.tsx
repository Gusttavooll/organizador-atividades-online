"use client";

import { useState } from "react";
import { AlunoFormulario } from "@/components/alunos/AlunoFormulario";
import { AlunoLinha } from "@/components/alunos/AlunoLinha";
import { criarAluno, atualizarAluno, excluirAluno } from "@/lib/api/alunos";
import { filtrarAlunos } from "@/lib/utils/buscaAlunos";
import type { Aluno, AlunoAtualizacaoInput, AlunoInput } from "@/types/aluno";
import type { Turma } from "@/types/turma";

interface AlunosListaClientProps {
  alunosIniciais: Aluno[];
  turmas: Turma[];
}

export function AlunosListaClient({ alunosIniciais, turmas }: AlunosListaClientProps) {
  const [alunos, setAlunos] = useState<Aluno[]>(alunosIniciais);
  const [busca, setBusca] = useState("");
  const [emEdicao, setEmEdicao] = useState<ReadonlySet<string>>(new Set());
  const alunosVisiveis = filtrarAlunos(alunos, busca, emEdicao);

  function handleEdicaoChange(id: string, editando: boolean) {
    setEmEdicao((atual) => {
      const proximo = new Set(atual);
      if (editando) proximo.add(id);
      else proximo.delete(id);
      return proximo;
    });
  }

  async function handleCriar(input: AlunoInput) {
    const novoAluno = await criarAluno(input);
    setAlunos((atual) =>
      [...atual, novoAluno].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR")),
    );
  }

  async function handleSalvar(id: string, dados: AlunoAtualizacaoInput) {
    const alunoAtualizado = await atualizarAluno(id, dados);
    setAlunos((atual) =>
      atual
        .map((aluno) => (aluno.id === id ? alunoAtualizado : aluno))
        .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR")),
    );
  }

  async function handleExcluir(id: string) {
    await excluirAluno(id);
    setAlunos((atual) => atual.filter((aluno) => aluno.id !== id));
  }

  return (
    <div className="flex flex-col gap-8">
      <AlunoFormulario turmas={turmas} onCriar={handleCriar} />

      {alunos.length === 0 ? (
        <div className="rounded-xl border border-border bg-background-surface p-12 text-center">
          <p className="font-semibold text-foreground">Nenhum aluno cadastrado</p>
          <p className="mt-1 text-sm text-foreground-muted">
            Use o formulário acima para adicionar o primeiro aluno.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div role="search">
            <label
              htmlFor="busca-aluno"
              className="mb-1.5 block text-sm text-foreground-muted"
            >
              Buscar aluno
            </label>
            <input
              id="busca-aluno"
              type="search"
              className="w-full rounded-lg border border-border bg-background-surface px-3 py-2 text-sm text-foreground placeholder:text-foreground-muted focus:border-accent-soft focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-soft"
              value={busca}
              onChange={(event) => setBusca(event.target.value)}
              placeholder="Nome ou e-mail"
            />
            <p className="mt-1 text-xs text-foreground-muted" aria-live="polite">
              {alunosVisiveis.length} de {alunos.length} alunos
            </p>
          </div>

          {alunosVisiveis.length === 0 ? (
            <div className="rounded-xl border border-border bg-background-surface p-12 text-center">
              <p className="font-semibold text-foreground">Nenhum aluno encontrado</p>
              <p className="mt-1 text-sm text-foreground-muted">
                Nenhum nome ou e-mail contém &quot;{busca.trim()}&quot;.
              </p>
            </div>
          ) : (
            alunosVisiveis.map((aluno) => (
              <AlunoLinha
                key={aluno.id}
                aluno={aluno}
                turmas={turmas}
                onSalvar={handleSalvar}
                onExcluir={handleExcluir}
                onEdicaoChange={handleEdicaoChange}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}
