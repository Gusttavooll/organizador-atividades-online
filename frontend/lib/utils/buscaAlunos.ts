import type { Aluno } from "@/types/aluno";

/** Minúsculas, sem acento e sem espaços nas pontas: "  José " -> "jose". */
export function normalizarTexto(texto: string): string {
  // NFD separa a letra do acento; \p{M} remove as marcas (acentos, cedilha).
  return texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

/**
 * Filtra a lista de alunos pelo termo digitado na busca, comparando com o
 * nome e o e-mail sem diferenciar maiúsculas nem acentos. Termo vazio
 * devolve a lista inteira, na mesma ordem.
 *
 * Alunos em `sempreVisiveis` (ids das linhas em edição) nunca são escondidos:
 * esconder a linha desmontaria o formulário e o professor perderia o que
 * digitou e ainda não salvou.
 */
export function filtrarAlunos(
  alunos: Aluno[],
  termo: string,
  sempreVisiveis: ReadonlySet<string> = new Set(),
): Aluno[] {
  const busca = normalizarTexto(termo);
  if (busca === "") return alunos;

  return alunos.filter(
    (aluno) =>
      sempreVisiveis.has(aluno.id) ||
      normalizarTexto(aluno.nome).includes(busca) ||
      normalizarTexto(aluno.email).includes(busca),
  );
}
