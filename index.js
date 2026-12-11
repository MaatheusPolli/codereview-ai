import { AIService } from './services/aiService.js';
import { RegexService } from './services/regexService.js';
import { ContextService } from './services/contextService.js';
import { LanguageDetectorService } from './services/languageDetectorService.js';
import { HistoryService } from './services/historyService.js';
import { SeveritySettingsService } from './services/severitySettingsService.js';
import { View } from './views/view.js';
import { ReviewController } from './controllers/reviewController.js';

(async function main() {
    // Initialize services and view
    const aiService = new AIService();
    const regexService = new RegexService();
    const contextService = new ContextService();
    const languageDetectorService = new LanguageDetectorService();
    const historyService = new HistoryService();
    const severitySettingsService = new SeveritySettingsService();
    const view = new View();
    
    // Initialize controller and setup event listeners
    const controller = new ReviewController(
        aiService, 
        regexService, 
        contextService, 
        languageDetectorService, 
        historyService,
        view,
        severitySettingsService
    );
    controller.setupEventListeners();

    // The availability check can wait for a model download. Keep the UI usable.
    aiService.checkRequirements().then(errors => {
        if (errors && !controller.isReviewing) view.showError(errors);
    }).catch(error => {
        console.warn('AI requirement check failed:', error);
        if (!controller.isReviewing) view.showError([`Prompt API check failed: ${error.message}`]);
    });

    console.log('CodeReview AI initialized successfully');
})();
