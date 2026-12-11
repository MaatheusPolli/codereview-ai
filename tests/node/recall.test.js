import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { computeRecall } from '../eval/recall.js';

const dataset = JSON.parse(readFileSync(fileURLToPath(new URL('../eval/dataset.json', import.meta.url)), 'utf8'));

test('dataset de avaliacao tem casos com achados esperados validos', () => {
    assert.ok(dataset.cases.length > 0);
    for (const c of dataset.cases) {
        assert.ok(c.file && c.language);
        assert.ok(c.expected.length > 0);
        for (const e of c.expected) {
            assert.ok(['Security', 'Logic', 'Standards', 'Performance'].includes(e.category));
            assert.ok(Number.isInteger(e.line) && e.line > 0);
        }
    }
});

test('computeRecall conta achados dentro da tolerancia e categoria', () => {
    const expected = [{ category: 'Security', line: 10 }, { category: 'Logic', line: 20 }];
    const actual = [{ category: 'security', line: 11 }, { category: 'Logic', line: 50 }];
    const r = computeRecall(expected, actual);
    assert.equal(r.found, 1);
    assert.equal(r.recall, 0.5);
    assert.equal(r.perCategory.Security.recall, 1);
    assert.equal(r.perCategory.Logic.recall, 0);
});

test('computeRecall nao reutiliza o mesmo achado para dois esperados', () => {
    const expected = [{ category: 'Security', line: 10 }, { category: 'Security', line: 11 }];
    const actual = [{ category: 'Security', line: 10 }];
    assert.equal(computeRecall(expected, actual).found, 1);
});
