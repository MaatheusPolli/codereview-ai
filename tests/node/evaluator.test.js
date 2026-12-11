import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runEvaluation } from '../eval/evaluator.js';

test('avaliacao calcula recall da IA e combinado em todos os casos', async () => {
    const dataset = { cases: [
        { file: 'a.js', language: 'javascript', expected: [{ category: 'Security', line: 1 }] },
        { file: 'b.js', language: 'javascript', expected: [{ category: 'Bugs', line: 2 }] }
    ] };
    const fetchFile = async path => path === './dataset.json'
        ? { json: async () => dataset }
        : { text: async () => path };
    const result = await runEvaluation({
        fetchFile, userAgent: 'test',
        context: { getContext: async () => 'rules' },
        ai: { reviewCode: async code => code.includes('a.js') ? [{ category: 'Security', line: 1, problem: 'x' }] : [] },
        regex: { run: code => code.includes('b.js') ? [{ category: 'Bugs', line: 2 }] : [] }
    });
    assert.equal(result.total, 2);
    assert.equal(result.aiRecall, 0.5);
    assert.equal(result.combinedRecall, 1);
    assert.equal(result.cases.length, 2);
});

test('avaliacao informa o arquivo e aborta se o modelo nao responder', async () => {
    const dataset = { cases: [{ file: 'a.js', language: 'javascript', expected: [] }] };
    let aborted = 0;
    await assert.rejects(runEvaluation({
        fetchFile: async path => path === './dataset.json'
            ? { json: async () => dataset } : { text: async () => 'code' },
        userAgent: 'test', timeoutMs: 10,
        context: { getContext: async () => '' },
        ai: { reviewCode: async () => new Promise(() => {}), abort: () => { aborted++; } },
        regex: { run: () => [] }
    }), /a\.js.*tempo/i);
    assert.equal(aborted, 1);
});
