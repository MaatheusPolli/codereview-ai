export const SEVERITIES = ['critical', 'medium', 'low'];
export const REVIEW_CATEGORIES = ['Security', 'Bugs', 'Performance', 'Standards', 'Logic', 'Architecture', 'General'];

const STORAGE_KEY = 'severity_settings_v1';
const DEFAULT_SETTINGS = Object.freeze({
    Security: 'critical',
    Bugs: 'critical',
    Performance: 'medium',
    Standards: 'low',
    Logic: 'medium',
    Architecture: 'medium',
    General: 'medium'
});

/** Persiste a prioridade desejada para cada categoria de achado. */
export class SeveritySettingsService {
    constructor(storage = globalThis.localStorage) {
        this.storage = storage;
    }

    getSettings() {
        try {
            const saved = JSON.parse(this.storage?.getItem(STORAGE_KEY) || '{}');
            return this._normalizeSettings(saved);
        } catch {
            return { ...DEFAULT_SETTINGS };
        }
    }

    saveSettings(settings) {
        const normalized = this._normalizeSettings(settings);
        this.storage?.setItem(STORAGE_KEY, JSON.stringify(normalized));
        return normalized;
    }

    resetSettings() {
        this.storage?.removeItem(STORAGE_KEY);
        return { ...DEFAULT_SETTINGS };
    }

    applyToIssues(issues) {
        const settings = this.getSettings();
        const order = { critical: 0, medium: 1, low: 2 };
        return issues.map(issue => ({
            ...issue,
            severity: settings[this._normalizeCategory(issue.category)] || issue.severity
        })).sort((a, b) =>
            (order[a.severity] ?? 3) - (order[b.severity] ?? 3) ||
            (Number(a.line) || 0) - (Number(b.line) || 0)
        );
    }

    _normalizeSettings(settings) {
        const source = settings && typeof settings === 'object' ? settings : {};
        return REVIEW_CATEGORIES.reduce((result, category) => {
            result[category] = SEVERITIES.includes(source[category])
                ? source[category]
                : DEFAULT_SETTINGS[category];
            return result;
        }, {});
    }

    _normalizeCategory(category) {
        const value = String(category || '').trim().toLowerCase();
        return REVIEW_CATEGORIES.find(item => item.toLowerCase() === value) || 'General';
    }
}
