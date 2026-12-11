import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.md': 'text/plain', '.json': 'application/json', '.svg': 'image/svg+xml' };
const chrome = process.env.CHROME_BIN || [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'
].find(existsSync);

if (!chrome) throw new Error('Chrome não encontrado. Defina CHROME_BIN com o caminho do executável.');

const server = createServer(async (request, response) => {
    try {
        const path = resolve(root, '.' + decodeURIComponent(new URL(request.url, 'http://localhost').pathname));
        if (path !== root && !path.startsWith(root + sep)) {
            response.writeHead(403).end();
            return;
        }
        const body = await readFile(path);
        response.writeHead(200, { 'Content-Type': mime[extname(path)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        response.end(body);
    } catch {
        response.writeHead(404).end();
    }
});

const profile = mkdtempSync(resolve(tmpdir(), 'codereview-smoke-'));
try {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const url = `http://127.0.0.1:${server.address().port}/tests/browser/smoke.html`;
    const args = [
        '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-gpu-sandbox',
        '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
        '--disable-features=UseSkiaRenderer', `--user-data-dir=${profile}`,
        '--virtual-time-budget=12000', '--dump-dom', url
    ];
    const output = await new Promise((resolveOutput, reject) => {
        const child = spawn(chrome, args, { windowsHide: true });
        let stdout = '';
        let stderr = '';
        const timeout = setTimeout(() => { child.kill(); reject(new Error('Chrome não concluiu o teste em 30 segundos.')); }, 30000);
        child.stdout.on('data', chunk => { stdout += chunk; });
        child.stderr.on('data', chunk => { stderr += chunk; });
        child.on('error', error => { clearTimeout(timeout); reject(error); });
        child.on('close', () => { clearTimeout(timeout); resolveOutput({ stdout, stderr }); });
    });
    if (!output.stdout.includes('PASS: revisão, resultado, exportações e navegação')) {
        throw new Error(output.stdout.match(/FAIL at[^<]*/)?.[0] || output.stderr.slice(-800) || 'Teste do navegador não passou.');
    }
    process.stdout.write('PASS: revisão, resultado, exportações e navegação no Chrome headless\n');
} finally {
    await new Promise(resolve => server.close(resolve));
    if (profile.startsWith(resolve(tmpdir()) + sep)) rmSync(profile, { recursive: true, force: true });
}
