import { describe, expect, it } from "vitest";

import { alunoFormSchema, novoAlunoSchema } from "@/lib/validations/aluno";
import { observacaoProfessorSchema } from "@/lib/validations/entrega";

describe("novoAlunoSchema", () => {
  it("aceita um aluno válido e remove espaços das pontas", () => {
    const r = novoAlunoSchema.parse({
      nome: "  Maria Silva  ",
      email: " maria@escola.com ",
      turmaId: "t1",
    });
    expect(r).toEqual({ nome: "Maria Silva", email: "maria@escola.com", turmaId: "t1" });
  });

  it("recusa e-mail inválido", () => {
    const r = novoAlunoSchema.safeParse({ nome: "Maria", email: "maria", turmaId: "t1" });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0]?.message).toBe("E-mail inválido.");
  });

  it("exige turma no cadastro", () => {
    const r = novoAlunoSchema.safeParse({ nome: "Maria", email: "m@e.com", turmaId: "" });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0]?.message).toBe("Selecione uma turma.");
  });
});

describe("alunoFormSchema", () => {
  it("permite editar o aluno deixando-o sem turma", () => {
    const r = alunoFormSchema.safeParse({
      nome: "Maria",
      email: "m@e.com",
      turmaId: null,
      observacao: null,
    });
    expect(r.success).toBe(true);
  });
});

describe("observacaoProfessorSchema", () => {
  it("recusa observação com mais de 2000 caracteres", () => {
    const r = observacaoProfessorSchema.safeParse({ observacao: "x".repeat(2001), status: "lido" });
    expect(r.success).toBe(false);
  });

  it("recusa status desconhecido", () => {
    const r = observacaoProfessorSchema.safeParse({ observacao: "ok", status: "aprovado" });
    expect(r.success).toBe(false);
  });
});
