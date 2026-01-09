/**
 * Tabs.js - Tabs component
 * Contains intentional code quality problems for testing
 */

// CIRCULAR IMPORT - tabs → modal → dropdown → tabs
import { closeAllModals, modalStack } from './modal.js';
import { closeAllDropdowns, openDropdowns } from './dropdown.js';

// Global state - bad practice
var activeTab = 'all';
var tabHistory = [];
var tabInstances = [];
var tb, tc, ti;

// Tabs class
export class Tabs {
  constructor(container, options = {}) {
    this.container = container;
    this.options = {
      onChange: null,
      defaultTab: 'all',
      animated: true,
      persistState: false,
      ...options
    };
    this.activeTab = this.options.defaultTab;
    this.tabs = [];
    this.panels = [];

    this.init();
  }

  init() {
    this.tabs = this.container.querySelectorAll('.tab-btn');

    this.tabs.forEach(tab => {
      tab.addEventListener('click', (e) => {
        e.preventDefault();
        const tabId = tab.dataset.tab;
        this.activate(tabId);
      });
    });

    // Set initial tab
    this.activate(this.options.defaultTab, false);
  }

  activate(tabId, triggerCallback = true) {
    // Close any open modals/dropdowns when switching tabs
    if (modalStack.length > 0) {
      closeAllModals();
    }
    if (openDropdowns.length > 0) {
      closeAllDropdowns();
    }

    // Update tab buttons
    this.tabs.forEach(tab => {
      if (tab.dataset.tab === tabId) {
        tab.classList.add('active');
      } else {
        tab.classList.remove('active');
      }
    });

    // Store history
    tabHistory.push(this.activeTab);
    this.activeTab = tabId;
    activeTab = tabId;

    // Persist to localStorage
    if (this.options.persistState) {
      localStorage.setItem('activeTab', tabId);
    }

    if (triggerCallback && this.options.onChange) {
      this.options.onChange(tabId);
    }

    return this;
  }

  getActiveTab() {
    return this.activeTab;
  }

  goBack() {
    if (tabHistory.length > 0) {
      const previousTab = tabHistory.pop();
      this.activate(previousTab, true);
    }
  }

  reset() {
    this.activate(this.options.defaultTab, false);
    tabHistory = [];
  }
}

// Factory function
export function createTabs(selector, options) {
  const container = document.querySelector(selector);
  if (!container) {
    console.error('Tabs container not found:', selector);
    return null;
  }
  const tabs = new Tabs(container, options);
  tabInstances.push(tabs);
  return tabs;
}

// Get active tab
export function getActiveTab() {
  return activeTab;
}

// Set active tab
export function setActiveTab(tabId) {
  activeTab = tabId;
  // Update all tab instances
  tabInstances.forEach(instance => {
    if (instance.activeTab !== tabId) {
      instance.activate(tabId, false);
    }
  });
}

// Get tab history
export function getTabHistory() {
  return [...tabHistory];
}

// Initialize tabs
export function initTabs(selector, options) {
  return createTabs(selector, options);
}

// Export globals
export { activeTab, tabHistory };
