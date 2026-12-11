import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SeveritySettingsService } from '../../services/severitySettingsService.js';

function createStorage() {
    const values = new Map();
    return {
        getItem: key => values.get(key) || null,
        setItem: (key, value) => values.set(key, value),
        removeItem: key => values.delete(key)
    };
}

test('SeveritySettingsService usa prioridades padrao seguras', () => {
    const service = new SeveritySettingsService(createStorage());
    assert.deepEqual(service.getSettings(), {
        Security: 'critical', Bugs: 'critical', Performance: 'medium', Standards: 'low',
        Logic: 'medium', Architecture: 'medium', General: 'medium'
    });
});

test('SeveritySettingsService persiste somente severidades validas', () => {
    const service = new SeveritySettingsService(createStorage());
    const settings = service.saveSettings({ Security: 'low', Bugs: 'invalid' });
    assert.equal(settings.Security, 'low');
    assert.equal(settings.Bugs, 'critical');
    assert.equal(service.getSettings().Security, 'low');
});

test('SeveritySettingsService aplica configuracao por categoria sem alterar o achado', () => {
    const service = new SeveritySettingsService(createStorage());
    service.saveSettings({ Standards: 'critical', General: 'low' });
    const [standard, unknown] = service.applyToIssues([
        { category: 'standards', severity: 'medium', problem: 'x' },
        { category: 'Unknown', severity: 'critical', problem: 'y' }
    ]);
    assert.equal(standard.severity, 'critical');
    assert.equal(unknown.severity, 'low');
    assert.equal(standard.problem, 'x');
});
