import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { AIService, getLanguageModelFactory, MAX_INPUT_CHARS } from '../../services/aiService.js';

const saved = { LanguageModel: globalThis.LanguageModel, ai: globalThis.ai };

beforeEach(() => {
    delete globalThis.LanguageModel;
    delete globalThis.ai;
});

afterEach(() => {
    globalThis.LanguageModel = saved.LanguageModel;
    globalThis.ai = saved.ai;
});

test('getLanguageModelFactory prefere o global LanguageModel ao fallback window.ai', () => {
    const modern = { availability: async () => 'available' };
    const legacy = { availability: async () => 'no' };
    globalThis.ai = { languageModel: legacy };
    globalThis.LanguageModel = modern;
    assert.equal(getLanguageModelFactory(globalThis), modern);
});

test('getLanguageModelFactory usa window.ai como fallback legado', () => {
    const legacy = { availability: async () => 'available' };
    globalThis.ai = { languageModel: legacy };
    assert.equal(getLanguageModelFactory(globalThis), legacy);
});

test('getLanguageModelFactory retorna null sem nenhuma API', () => {
    assert.equal(getLanguageModelFactory(globalThis), null);
});

test('reviewCode devolve issues normalizadas a partir do JSON do modelo', async () => {
    const response = '[{"line": 3, "originalLine": "eval(x)", "severity": "critical", "category": "Security", "problem": "Uso de eval", "suggestion": "Evite eval."}]';
    let destroyed = false;
    globalThis.LanguageModel = {
        create: async () => ({
            prompt: async () => response,
            destroy: () => { destroyed = true; }
        })
    };

    const service = new AIService();
    const issues = await service.reviewCode('const a = 1;\nconst b = 2;\nconst c = eval(x);', 'javascript', '# regras');

    assert.equal(issues.length, 1);
    assert.equal(issues[0].line, 3);
    assert.equal(issues[0].severity, 'critical');
    assert.equal(issues[0].category, 'Security');
    assert.equal(destroyed, true);
});

test('reviewCode informa erro quando a Prompt API nao existe', async () => {
    const service = new AIService();
    await assert.rejects(service.reviewCode('x', 'javascript', ''), /Prompt API/);
});

test('reviewCode informa erro quando o modelo devolve JSON invalido', async () => {
    globalThis.LanguageModel = { create: async () => ({ prompt: async () => 'resposta invalida', destroy() {} }) };
    await assert.rejects(new AIService().reviewCode('x', 'javascript', ''), /JSON/);
});

test('reviewCode ajusta linhas dos blocos posteriores e encerra sessoes', async () => {
    const prompts = [];
    let destroyed = 0;
    globalThis.LanguageModel = { create: async () => ({
        prompt: async text => { prompts.push(text); return JSON.stringify([{line: 1, category: 'Bugs', problem: 'Falha', suggestion: 'Corrija'}]); },
        destroy: () => { destroyed++; }
    }) };
    const code = Array.from({length: 251}, (_, i) => `line ${i + 1}`).join('\n');
    const issues = await new AIService().reviewCode(code, 'javascript', '');
    assert.deepEqual(issues.map(issue => issue.line), [1, 221]);
    assert.equal(prompts.length, 2);
    assert.equal(destroyed, 2);
});

test('checkRequirements reporta ausencia da API', async () => {
    const errors = await new AIService().checkRequirements();
    assert.ok(Array.isArray(errors));
    assert.ok(errors.some(e => e.includes('APIs nativas')));
});

test('_extractJSON recupera JSON com texto ao redor', () => {
    const service = new AIService();
    const parsed = service._extractJSON('Aqui esta a revisao: [{"line": 1, "problem": "P"}] fim.');
    assert.deepEqual(parsed, [{ line: 1, problem: 'P' }]);
});

test('MAX_INPUT_CHARS e um limite positivo', () => {
    assert.ok(MAX_INPUT_CHARS > 0);
});
