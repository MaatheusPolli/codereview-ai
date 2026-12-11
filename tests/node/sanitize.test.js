import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escapeHTML, sanitizeSeverity } from '../../views/view.js';

test('escapeHTML neutraliza tags e atributos', () => {
    const out = escapeHTML('<img src=x onerror="alert(1)">');
    assert.equal(out, '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
    assert.ok(!out.includes('<'));
});

test('escapeHTML trata null/undefined como string vazia', () => {
    assert.equal(escapeHTML(null), '');
    assert.equal(escapeHTML(undefined), '');
});

test('sanitizeSeverity aceita apenas a enumeracao conhecida', () => {
    assert.equal(sanitizeSeverity('CRITICAL'), 'critical');
    assert.equal(sanitizeSeverity('medium'), 'medium');
    assert.equal(sanitizeSeverity('low'), 'low');
    assert.equal(sanitizeSeverity('x" onmouseover="alert(1)'), 'low');
    assert.equal(sanitizeSeverity(undefined), 'low');
});
