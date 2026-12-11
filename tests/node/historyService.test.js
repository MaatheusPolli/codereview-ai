import { test } from 'node:test';
import assert from 'node:assert/strict';
import { indexedDB } from 'fake-indexeddb';
import { HistoryService } from '../../services/historyService.js';

test('historico persiste uma revisao e calcula analytics sem guardar o arquivo inteiro', async () => {
    globalThis.indexedDB = indexedDB;
    const service = new HistoryService();
    service.dbName = `CodeReviewDB-test-${Date.now()}`;
    const code = 'x'.repeat(300);
    await service.saveReview('example.js', 'javascript', [
        { severity: 'critical', problem: 'eval' },
        { severity: 'low', problem: 'style' }
    ], code);
    const history = await service.getHistory();
    const analytics = await service.getAnalytics();
    assert.equal(history.length, 1);
    assert.equal(history[0].filename, 'example.js');
    assert.equal(history[0].codeSnippet.length, 200);
    assert.deepEqual(history[0].issueCount, { critical: 1, medium: 0, low: 1 });
    assert.equal(analytics.totalReviews, 1);
    assert.equal(analytics.totalIssues, 2);
    service.db.close();
});
