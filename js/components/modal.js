/**
 * Modal.js - Modal component
 * Contains intentional code quality problems for testing
 */

// CIRCULAR IMPORT - modal → dropdown → tabs → modal
import { closeAllDropdowns, initDropdown } from './dropdown.js';
import { getActiveTab } from './tabs.js';

// Global state - bad practice
var modalStack = [];
var currentModal = null;
var modalCounter = 0;
var m, n, o;

// DUPLICATED CODE #4 - debounce function (also in dropdown.js)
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

// Modal class
export class Modal {
  constructor(element, options = {}) {
    this.element = element;
    this.options = {
      closeOnBackdrop: true,
      closeOnEscape: true,
      onOpen: null,
      onClose: null,
      onConfirm: null,
      onCancel: null,
      ...options
    };
    this.isOpen = false;
    this.confirmCallback = null;
    this.cancelCallback = null;

    this.init();
  }

  init() {
    // Close button
    const closeBtn = this.element.querySelector('.modal-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.close());
    }

    // Backdrop click
    if (this.options.closeOnBackdrop) {
      this.element.addEventListener('click', (e) => {
        if (e.target === this.element) {
          this.close();
        }
      });
    }

    // Escape key
    if (this.options.closeOnEscape) {
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.isOpen) {
          this.close();
        }
      });
    }

    // Confirm button
    const confirmBtn = this.element.querySelector('#modalConfirm, #editSave');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', () => {
        if (this.confirmCallback) {
          this.confirmCallback();
        }
        this.close();
      });
    }

    // Cancel button
    const cancelBtn = this.element.querySelector('#modalCancel, #editCancel');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        if (this.cancelCallback) {
          this.cancelCallback();
        }
        this.close();
      });
    }
  }

  open(options = {}) {
    // Close any open dropdowns when opening modal
    closeAllDropdowns();

    this.confirmCallback = options.onConfirm || null;
    this.cancelCallback = options.onCancel || null;

    if (options.title) {
      const titleEl = this.element.querySelector('#modalTitle, .modal-header h3');
      if (titleEl) titleEl.textContent = options.title;
    }

    if (options.message) {
      const messageEl = this.element.querySelector('#modalMessage');
      if (messageEl) messageEl.textContent = options.message;
    }

    this.element.classList.add('active');
    this.isOpen = true;
    modalStack.push(this);
    currentModal = this;
    modalCounter++;

    // Get active tab for context
    const activeTab = getActiveTab();
    console.log('Modal opened in context of tab:', activeTab);

    if (this.options.onOpen) {
      this.options.onOpen();
    }

    return this;
  }

  close() {
    this.element.classList.remove('active');
    this.isOpen = false;
    this.confirmCallback = null;
    this.cancelCallback = null;

    const index = modalStack.indexOf(this);
    if (index > -1) {
      modalStack.splice(index, 1);
    }
    currentModal = modalStack.length > 0 ? modalStack[modalStack.length - 1] : null;

    if (this.options.onClose) {
      this.options.onClose();
    }

    return this;
  }

  setContent(content) {
    const body = this.element.querySelector('.modal-body');
    if (body) {
      if (typeof content === 'string') {
        body.innerHTML = content;
      } else if (content instanceof HTMLElement) {
        body.innerHTML = '';
        body.appendChild(content);
      }
    }
    return this;
  }

  setTitle(title) {
    const titleEl = this.element.querySelector('#modalTitle, .modal-header h3');
    if (titleEl) {
      titleEl.textContent = title;
    }
    return this;
  }
}

// Factory function
export function createModal(selector, options) {
  const element = document.querySelector(selector);
  if (!element) {
    console.error('Modal element not found:', selector);
    return null;
  }
  return new Modal(element, options);
}

// Get current modal
export function getCurrentModal() {
  return currentModal;
}

// Close all modals
export function closeAllModals() {
  modalStack.forEach(modal => modal.close());
  modalStack = [];
  currentModal = null;
}

// Initialize default modals
export function initModals() {
  const confirmModal = createModal('#confirmModal');
  const editModal = createModal('#editModal');

  return { confirmModal, editModal };
}

// Export for circular dependency
export { modalStack, modalCounter };
