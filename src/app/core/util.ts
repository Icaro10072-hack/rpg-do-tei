/** Data local no formato AAAA-MM-DD (usada no limite diário e na loja). */
export function dataLocal(): string {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

/** Hash simples e estável: a loja do dia é sempre a mesma para o mesmo texto. */
export function hash(texto: string): number {
  let valor = 2166136261;
  for (let i = 0; i < texto.length; i++) {
    valor ^= texto.charCodeAt(i);
    valor = Math.imul(valor, 16777619);
  }
  return valor >>> 0;
}

export function escolherAleatorio<T>(lista: readonly T[]): T | null {
  return lista.length ? lista[Math.floor(Math.random() * lista.length)] : null;
}
