import { describe, expect, it } from "vitest";

import { ApiError } from "@/lib/api/client";
import { cn } from "@/lib/utils/cn";
import { mensagemDeErro } from "@/lib/utils/erro";
import { getStatusMeta, getTipoLabel, STATUS_OPTIONS } from "@/lib/utils/status";

describe("cn", () => {
  it("junta as classes ignorando valores falsy", () => {
    expect(cn("a", false, null, undefined, "", "b")).toBe("a b");
  });
});

describe("mensagemDeErro", () => {
  it("explica que o backend está fora do ar quando a API não responde (status 0)", () => {
    expect(mensagemDeErro(new ApiError("qualquer", 0), "fallback")).toMatch(/backend/);
  });

  it("traduz 404 para 'Não encontrado.'", () => {
    expect(mensagemDeErro(new ApiError("Not Found", 404), "fallback")).toBe("Não encontrado.");
  });

  it("repassa a mensagem do backend nos demais erros da API", () => {
    expect(mensagemDeErro(new ApiError("E-mail já cadastrado.", 409), "fallback")).toBe(
      "E-mail já cadastrado.",
    );
  });

  it("usa o fallback para erros que não vieram da API", () => {
    expect(mensagemDeErro(new Error("boom"), "Falha ao salvar.")).toBe("Falha ao salvar.");
  });
});

describe("status e tipo de conteúdo", () => {
  it("toda opção de status tem rótulo e cor próprios", () => {
    const labels = STATUS_OPTIONS.map((s) => getStatusMeta(s).label);
    expect(new Set(labels).size).toBe(STATUS_OPTIONS.length);
    for (const s of STATUS_OPTIONS) {
      expect(getStatusMeta(s).colorClass).toMatch(/^bg-status-/);
    }
  });

  it("rotula cada tipo de conteúdo detectado", () => {
    expect(getTipoLabel("github")).toBe("GitHub");
    expect(getTipoLabel("drive")).toBe("Documento/PDF");
    expect(getTipoLabel("texto")).toBe("Texto livre");
  });
});
