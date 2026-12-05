type ClassValue = string | number | false | null | undefined;

export function cn(...values: ClassValue[]): string {
  return values.filter(Boolean).join(" ");
}

// ERRO PROPOSITAL para testar o CI (não fazer merge)
export const testeCi: any = 1;
