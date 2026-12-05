import { describe, expect, it } from "vitest";

import { filtrarAlunos, normalizarTexto } from "@/lib/utils/buscaAlunos";
import type { Aluno } from "@/types/aluno";

function aluno(id: string, nome: string, email: string): Aluno {
  return { id, nome, email, turmaId: null, observacao: null };
}

const ALUNOS: Aluno[] = [
  aluno("1", "Ana Beatriz", "ana.b@escola.edu.br"),
  aluno("2", "João Pedro", "joao.pedro@escola.edu.br"),
  aluno("3", "Mariana Souza", "mari@outra.com"),
];

describe("normalizarTexto", () => {
  it("remove acentos, espaços nas pontas e deixa em minúsculas", () => {
    expect(normalizarTexto("  JOÃO Conceição ")).toBe("joao conceicao");
  });
});

describe("filtrarAlunos", () => {
  it("devolve a lista inteira, na mesma ordem, quando o termo é vazio ou só espaços", () => {
    expect(filtrarAlunos(ALUNOS, "")).toEqual(ALUNOS);
    expect(filtrarAlunos(ALUNOS, "   ")).toEqual(ALUNOS);
  });

  it("encontra pelo nome ignorando maiúsculas e acentos", () => {
    expect(filtrarAlunos(ALUNOS, "joão").map((a) => a.id)).toEqual(["2"]);
    expect(filtrarAlunos(ALUNOS, "JOAO").map((a) => a.id)).toEqual(["2"]);
  });

  it("encontra por parte do e-mail", () => {
    expect(filtrarAlunos(ALUNOS, "outra.com").map((a) => a.id)).toEqual(["3"]);
  });

  it("devolve todos os que batem, mantendo a ordem original", () => {
    expect(filtrarAlunos(ALUNOS, "ana").map((a) => a.id)).toEqual(["1", "3"]);
  });

  it("devolve lista vazia quando ninguém bate", () => {
    expect(filtrarAlunos(ALUNOS, "zé ninguém")).toEqual([]);
  });

  it("nunca esconde um aluno em edição, mesmo que ele não bata com a busca", () => {
    const emEdicao = new Set(["2"]);
    expect(filtrarAlunos(ALUNOS, "mari", emEdicao).map((a) => a.id)).toEqual(["2", "3"]);
    expect(filtrarAlunos(ALUNOS, "zé ninguém", emEdicao).map((a) => a.id)).toEqual(["2"]);
  });
});
