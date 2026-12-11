import { runEvaluation } from './evaluator.js';

const button = document.getElementById('run');
const status = document.getElementById('status');
const download = document.getElementById('download');
let latestResult;

download.addEventListener('click', () => {
    if (!latestResult) return;
    const blob = new Blob([JSON.stringify(latestResult, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'codereview-evaluation.json';
    link.click();
    URL.revokeObjectURL(url);
});

button.addEventListener('click', async () => {
    button.disabled = true;
    status.textContent = 'Executando...';
    try {
        latestResult = await runEvaluation({ onProgress: message => { status.textContent = message; } });
        status.textContent = JSON.stringify(latestResult, null, 2);
        download.disabled = false;
    } catch (error) {
        status.textContent = `Falha na avaliação: ${error.message}`;
    } finally {
        button.disabled = false;
    }
});
