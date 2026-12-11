import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

test('pagina principal usa apenas recursos locais existentes', () => {
    const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
    const html = readFileSync(resolve(root, 'index.html'), 'utf8');
    assert.doesNotMatch(html, /(?:src|href)=["']https?:\/\//i);
    for (const [, asset] of html.matchAll(/(?:src|href)=["']([^"']+\.(?:js|css))["']/g)) {
        assert.ok(existsSync(resolve(root, asset)), `Recurso ausente: ${asset}`);
    }
});
