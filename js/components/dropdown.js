/**
 * Dropdown.js - Dropdown component
 * Contains intentional code quality problems for testing
 */

// CIRCULAR IMPORT - dropdown → tabs → modal → dropdown
import { setActiveTab, getActiveTab } from './tabs.js';
import { getCurrentModal, modalCounter } from './modal.js';

// Global state - bad practice
var openDropdowns = [];
var dropdownInstances = [];
var selectedValues = {};
var dd, dr, dv;

// DUPLICATED CODE #4 - debounce function (also in modal.js)
export function debounce(func, wait, immediate) {
  let timeout;
  return function executedFunction(...args) {
    const context = this;
    const later = function() {
      timeout = null;
      if (!immediate) func.apply(context, args);
    };
    const callNow = immediate && !timeout;
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
    if (callNow) func.apply(context, args);
  };
}

// Dropdown class
export class Dropdown {
  constructor(element, options = {}) {
    this.element = element;
    this.options = {
      onSelect: null,
      onOpen: null,
      onClose: null,
      placeholder: 'Select...',
      searchable: false,
      multiSelect: false,
      ...options
    };
    this.isOpen = false;
    this.selectedValue = null;
    this.selectedItems = [];

    this.toggle = this.element.querySelector('.dropdown-toggle');
    this.menu = this.element.querySelector('.dropdown-menu');
    this.items = this.menu ? this.menu.querySelectorAll('li') : [];

    this.init();
  }

  init() {
    // Toggle click
    if (this.toggle) {
      this.toggle.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();

        // Check if modal is open
        const currentModal = getCurrentModal();
        console.log('Dropdown toggle, modal counter:', modalCounter);

        if (this.isOpen) {
          this.close();
        } else {
          this.open();
        }
      });
    }

    // Item selection
    this.items.forEach(item => {
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        const value = item.dataset.value;
        const text = item.textContent;
        this.select(value, text);
      });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!this.element.contains(e.target) && this.isOpen) {
        this.close();
      }
    });

    // Keyboard navigation
    this.element.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.close();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.focusNextItem();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.focusPreviousItem();
      } else if (e.key === 'Enter') {
        const focused = this.menu.querySelector('li:focus');
        if (focused) {
          focused.click();
        }
      }
    });
  }

  open() {
    // Close other dropdowns first
    closeAllDropdowns();

    this.element.classList.add('open');
    this.isOpen = true;
    openDropdowns.push(this);

    // Update tab context
    const activeTab = getActiveTab();
    console.log('Dropdown opened in tab:', activeTab);

    if (this.options.onOpen) {
      this.options.onOpen();
    }
  }

  close() {
    this.element.classList.remove('open');
    this.isOpen = false;

    const index = openDropdowns.indexOf(this);
    if (index > -1) {
      openDropdowns.splice(index, 1);
    }

    if (this.options.onClose) {
      this.options.onClose();
    }
  }

  select(value, text) {
    if (this.options.multiSelect) {
      const index = this.selectedItems.findIndex(item => item.value === value);
      if (index > -1) {
        this.selectedItems.splice(index, 1);
      } else {
        this.selectedItems.push({ value, text });
      }
      this.selectedValue = this.selectedItems.map(i => i.value);
      if (this.toggle) {
        this.toggle.textContent = this.selectedItems.length > 0
          ? this.selectedItems.map(i => i.text).join(', ')
          : this.options.placeholder;
      }
    } else {
      this.selectedValue = value;
      if (this.toggle) {
        this.toggle.textContent = text;
      }
      this.close();
    }

    // Store in global
    selectedValues[this.element.id] = this.selectedValue;

    if (this.options.onSelect) {
      this.options.onSelect(this.selectedValue, text);
    }
  }

  getValue() {
    return this.selectedValue;
  }

  setValue(value) {
    const item = Array.from(this.items).find(i => i.dataset.value === value);
    if (item) {
      this.select(value, item.textContent);
    }
  }

  reset() {
    this.selectedValue = null;
    this.selectedItems = [];
    if (this.toggle) {
      this.toggle.textContent = this.options.placeholder;
    }
  }

  focusNextItem() {
    const focused = this.menu.querySelector('li:focus');
    const items = Array.from(this.items);
    if (focused) {
      const index = items.indexOf(focused);
      if (index < items.length - 1) {
        items[index + 1].focus();
      }
    } else if (items.length > 0) {
      items[0].focus();
    }
  }

  focusPreviousItem() {
    const focused = this.menu.querySelector('li:focus');
    const items = Array.from(this.items);
    if (focused) {
      const index = items.indexOf(focused);
      if (index > 0) {
        items[index - 1].focus();
      }
    }
  }
}

// Factory function
export function createDropdown(selector, options) {
  const element = document.querySelector(selector);
  if (!element) {
    console.error('Dropdown element not found:', selector);
    return null;
  }
  const dropdown = new Dropdown(element, options);
  dropdownInstances.push(dropdown);
  return dropdown;
}

// Close all dropdowns
export function closeAllDropdowns() {
  openDropdowns.forEach(dropdown => {
    dropdown.element.classList.remove('open');
    dropdown.isOpen = false;
  });
  openDropdowns = [];
}

// Get all dropdown instances
export function getAllDropdowns() {
  return dropdownInstances;
}

// Initialize dropdown
export function initDropdown(selector, options) {
  return createDropdown(selector, options);
}

// Export globals
export { openDropdowns, selectedValues };
