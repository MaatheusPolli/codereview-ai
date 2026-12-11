/**
 * Metrica de recall para o conjunto de avaliacao (tests/eval/dataset.json).
 * Um achado esperado conta como encontrado se existir um achado da mesma
 * categoria a no maximo `tolerance` linhas da linha esperada. Cada achado
 * real so pode casar com um esperado.
 */
export function computeRecall(expected, actual, tolerance = 2) {
    const used = new Set();
    const perCategory = {};
    let found = 0;

    for (const exp of expected) {
        const stats = (perCategory[exp.category] ??= { expected: 0, found: 0 });
        stats.expected++;

        const idx = actual.findIndex((act, i) =>
            !used.has(i) &&
            String(act.category).toLowerCase() === String(exp.category).toLowerCase() &&
            Math.abs(Number(act.line) - exp.line) <= tolerance
        );

        if (idx !== -1) {
            used.add(idx);
            stats.found++;
            found++;
        }
    }

    const recall = expected.length === 0 ? 1 : found / expected.length;
    for (const cat of Object.keys(perCategory)) {
        const s = perCategory[cat];
        s.recall = s.expected === 0 ? 1 : s.found / s.expected;
    }
    return { recall, found, total: expected.length, perCategory };
}
