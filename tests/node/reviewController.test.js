import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ReviewController } from '../../controllers/reviewController.js';

test('falha da IA aparece na interface e nao cria historico', async () => {
    const events = { errors: [], rendered: [], saved: 0 };
    const controller = new ReviewController(
        { reviewCode: async () => { throw new Error('A IA devolveu JSON inválido.'); } },
        { run: () => [] },
        { getContext: async () => '' },
        {},
        { saveReview: async () => { events.saved++; } },
        {
            getCode: () => 'eval(x)', getLanguage: () => 'javascript',
            clearResults() {}, setReviewButtonLoading() {},
            renderResults: results => events.rendered.push(results),
            showError: errors => events.errors.push(...errors)
        },
        { applyToIssues: issues => issues }
    );
    await controller.handleReview();
    assert.match(events.errors[0], /JSON inválido/);
    assert.equal(events.rendered.length, 0);
    assert.equal(events.saved, 0);
});

test('revisao integra regras, IA, preferencias, interface e historico', async () => {
    const events = { rendered: null, saved: null };
    const controller = new ReviewController(
        { reviewCode: async () => [{ category: 'Security', line: 1, problem: 'IA', severity: 'critical' }] },
        { run: () => [{ category: 'Bugs', line: 2, problem: 'Regra', severity: 'medium' }] },
        { getContext: async () => '# rules' }, {},
        { saveReview: async (...args) => { events.saved = args; } },
        {
            getCode: () => 'eval(x)', getLanguage: () => 'javascript',
            clearResults() {}, setReviewButtonLoading() {},
            renderResults: issues => { events.rendered = issues; }, showError() {}
        },
        { applyToIssues: issues => issues }
    );
    await controller.handleReview();
    assert.equal(events.rendered.length, 2);
    assert.equal(events.saved[2].length, 2);
    assert.equal(events.saved[3], 'eval(x)');
});

test('exportacao em PDF usa a impressao nativa do navegador', () => {
    let printed = 0;
    const previousWindow = globalThis.window;
    globalThis.window = { print: () => { printed++; } };
    try {
        const controller = new ReviewController({}, {}, {}, {}, {}, {
            getResults: () => [{ line: 1, severity: 'critical', category: 'Security', problem: 'eval' }]
        }, {});
        controller.handleExportPdf();
        assert.equal(printed, 1);
    } finally {
        globalThis.window = previousWindow;
    }
});
