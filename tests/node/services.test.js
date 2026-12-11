import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RegexService } from '../../services/regexService.js';
import { LanguageDetectorService } from '../../services/languageDetectorService.js';

test('LanguageDetector usa a extensao quando conhecida', async () => {
    const detector = new LanguageDetectorService();
    assert.equal(await detector.detect('Form1.pas', ''), 'pascal');
    assert.equal(await detector.detect('app.ts', ''), 'javascript');
    assert.equal(await detector.detect('query.sql', ''), 'sql');
    assert.equal(await detector.detect('server.py', ''), 'python');
    assert.equal(await detector.detect('main.go', ''), 'go');
    assert.equal(await detector.detect('lib.rs', ''), 'rust');
});

test('LanguageDetector usa heuristica de conteudo sem extensao', async () => {
    const detector = new LanguageDetectorService();
    assert.equal(await detector.detect('arquivo', 'SELECT * FROM users'), 'sql');
});

test('LanguageDetector reconhece Python, Go e Rust pelo conteudo', async () => {
    const detector = new LanguageDetectorService();
    assert.equal(await detector.detect('arquivo', 'def process(value):\n    return value'), 'python');
    assert.equal(await detector.detect('arquivo', 'package main\nfunc main() {}'), 'go');
    assert.equal(await detector.detect('arquivo', 'fn main() { let mut count = 0; }'), 'rust');
});

test('LanguageDetector cai em javascript por padrao', async () => {
    const detector = new LanguageDetectorService();
    assert.equal(await detector.detect('arquivo.txt', 'texto qualquer'), 'javascript');
});

test('RegexService detecta bloco except vazio em Pascal', () => {
    const results = new RegexService().run('try PerformAction; except end;', 'pascal');
    assert.equal(results.length, 1);
    assert.equal(results[0].severity, 'critical');
});

test('RegexService detecta eval em JavaScript', () => {
    const results = new RegexService().run('eval("alert(1)");', 'javascript');
    assert.ok(results.some(r => r.severity === 'critical'));
});
