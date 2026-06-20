// Main entry point for the e-commerce catalog application
import { initRouter } from './modules/router.js';
import { initUI } from './modules/ui.js';

document.addEventListener('DOMContentLoaded', () => {
    console.log("E-commerce catalog initializing...");
    initUI();
    initRouter();
});
