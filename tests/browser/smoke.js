const result = document.getElementById('result');
let stage = 'initial';
let frame;
const waitFor = async (predicate, timeout = 10000) => {
    const until = Date.now() + timeout;
    while (Date.now() < until) {
        if (predicate()) return;
        await new Promise(resolve => setTimeout(resolve, 50));
    }
    throw new Error('Tempo esgotado aguardando a interface.');
};

try {
    const html = await (await fetch('../../index.html')).text();
    const mock = `<script>
        Object.defineProperty(window, 'LanguageModel', { configurable: true, value: {
            availability: async () => 'available',
            create: async () => ({
                prompt: async () => JSON.stringify([{
                    line: 1, category: 'Security', severity: 'critical',
                    problem: 'Uso de eval', originalLine: 'eval(x)',
                    suggestion: 'Evite eval.'
                }]),
                destroy() {}
            })
        } });
    <\/script>`;
    stage = 'iframe';
    frame = document.createElement('iframe');
    frame.style.width = '1200px';
    frame.style.height = '800px';
    frame.srcdoc = html.replace('<head>', `<head><base href="${location.origin}/">${mock}`);
    const loaded = new Promise(resolve => frame.addEventListener('load', resolve, { once: true }));
    document.body.appendChild(frame);
    await loaded;
    const app = frame.contentDocument;
    await waitFor(() => app.querySelector('#review-button') && app.querySelector('#code-editor'));
    stage = 'model mock';
    await waitFor(() => frame.contentWindow.LanguageModel);
    stage = 'review';
    const editor = app.querySelector('#code-editor');
    editor.value = 'eval(x)';
    editor.dispatchEvent(new Event('input', { bubbles: true }));
    app.querySelector('#review-button').click();
    await waitFor(() => app.querySelector('.issue-card'));
    stage = 'history';
    if (![...app.querySelectorAll('.issue-card')].some(card => card.textContent.includes('Uso de eval'))) throw new Error('Achado da IA não exibido.');
    if (app.querySelector('#export-btn').disabled) throw new Error('Exportação Markdown indisponível.');
    if (app.querySelector('#export-pdf-btn').disabled) throw new Error('Exportação PDF indisponível.');
    app.querySelector('[data-tab="history"]').click();
    if (!app.querySelector('[data-tab="history"]').classList.contains('active')) throw new Error('Aba de histórico não abriu.');
    result.textContent = 'PASS: revisão, resultado, exportações e navegação';
} catch (error) {
    result.textContent = `FAIL at ${stage}: ${error.stack || error.message}; disabled=${frame?.contentDocument?.querySelector('#review-button')?.disabled}; history=${frame?.contentDocument?.querySelector('#history-container')?.textContent}; model=${frame?.contentWindow?.LanguageModel?.create?.toString().slice(0, 70)}; frame=${frame?.contentDocument?.querySelector('#results-container')?.textContent?.slice(0, 1200)}`;
}
