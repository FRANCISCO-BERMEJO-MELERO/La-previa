/** Número al azar en [0, 1), como `Math.random`. Se inyecta para poder probar con semilla. */
export type Random = () => number;

export function shuffled<T>(items: readonly T[], random: Random): T[] {
  return items
    .map((item) => ({ item, order: random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);
}
