import { AIService } from '../../services/aiService.js';
import { RegexService } from '../../services/regexService.js';
import { ContextService } from '../../services/contextService.js';
import { computeRecall } from './recall.js';

export async function runEvaluation({ ai = new AIService(), regex = new RegexService(), context = new ContextService(), fetchFile = fetch, userAgent = navigator.userAgent, timeoutMs = 120000, onProgress = () => {} } = {}) {
    const dataset = await (await fetchFile('./dataset.json')).json();
    const cases = [];
    for (const entry of dataset.cases) {
        onProgress(`Revisando ${entry.file} (${cases.length + 1}/${dataset.cases.length})...`);
        const code = await (await fetchFile(`../../${entry.file}`)).text();
        const rules = await context.getContext(entry.language);
        let timer;
        let aiIssues;
        try {
            aiIssues = await Promise.race([
                ai.reviewCode(code, entry.language, rules),
                new Promise((_, reject) => {
                    timer = setTimeout(() => {
                        ai.abort?.();
                        reject(new Error(`${entry.file}: tempo limite da IA excedido.`));
                    }, timeoutMs);
                })
            ]);
        } finally {
            clearTimeout(timer);
        }
        const regexIssues = regex.run(code, entry.language);
        cases.push({
            file: entry.file,
            ai: computeRecall(entry.expected, aiIssues),
            combined: computeRecall(entry.expected, [...aiIssues, ...regexIssues]),
            actual: aiIssues.map(({ category, line, problem }) => ({ category, line, problem }))
        });
    }
    const total = cases.reduce((sum, item) => sum + item.ai.total, 0);
    const aiFound = cases.reduce((sum, item) => sum + item.ai.found, 0);
    const combinedFound = cases.reduce((sum, item) => sum + item.combined.found, 0);
    return {
        date: new Date().toISOString(), userAgent, total,
        aiRecall: total ? aiFound / total : 1,
        combinedRecall: total ? combinedFound / total : 1,
        cases
    };
}
