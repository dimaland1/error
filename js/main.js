/**
 * Main.js - Application entry point
 * Contains intentional code quality problems for testing
 */

// Imports from all modules
import { formatDate, processUserData, initializeApplication, processCompleteWorkflow, startDeepChain, getStatusMessage, parseUrlParams } from './utils.js';
import { helperFunction, fetchWithErrorHandling as helperFetch, deepClone, processAsyncOperations, buildCompleteReport } from './helpers.js';
import { getTasks, createTask, updateTask, deleteTask, toggleTaskStatus, searchTasks, filterTasks, validateEmail as apiValidateEmail } from './api.js';
import { validateTaskForm, validateCompleteTask, validateEmail } from './validation.js';
import { createModal, initModals, closeAllModals } from './components/modal.js';
import { createDropdown, closeAllDropdowns } from './components/dropdown.js';
import { createTabs, getActiveTab, setActiveTab } from './components/tabs.js';

// UNUSED IMPORTS - intentional
import axios from 'https://cdn.jsdelivr.net/npm/axios/dist/axios.min.js';
import _ from 'https://cdn.jsdelivr.net/npm/lodash-es@4.17.21/lodash.min.js';

// GLOBAL VARIABLES - bad practice
var tasks = [];
var currentFilter = 'all';
var searchQuery = '';
var selectedCategory = '';
var selectedPriority = '';
var taskToDelete = null;
var taskToEdit = null;
var appState = {};
var x, y, z, temp, data, result, value, item, index, count;

// DOM elements
let taskListEl, taskFormEl, searchInputEl, filterCategoryEl, filterPriorityEl;
let confirmModal, editModal, categoryDropdown, tabs;

// DUPLICATED CODE #3 - Fetch with error handling (also in helpers.js and api.js)
async function fetchWithErrorHandling(url, options = {}) {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    });

    if (!response.ok) {
      const error = new Error(`HTTP error! status: ${response.status}`);
      error.status = response.status;
      error.statusText = response.statusText;
      throw error;
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    console.error('Fetch error:', error.message);
    return { success: false, error: error.message, status: error.status };
  }
}

// Initialize application
async function init() {
  console.log('Initializing application...');

  // Get DOM elements
  taskListEl = document.getElementById('taskList');
  taskFormEl = document.getElementById('taskForm');
  searchInputEl = document.getElementById('searchInput');
  filterCategoryEl = document.getElementById('filterCategory');
  filterPriorityEl = document.getElementById('filterPriority');

  // Initialize components
  const modals = initModals();
  confirmModal = modals.confirmModal;
  editModal = modals.editModal;

  categoryDropdown = createDropdown('#categoryDropdown', {
    placeholder: 'Catégorie',
    onSelect: (value) => {
      selectedCategory = value;
    }
  });

  tabs = createTabs('#tabsContainer', {
    defaultTab: 'all',
    onChange: (tabId) => {
      currentFilter = tabId;
      renderTasks();
    }
  });

  // Setup event listeners
  setupEventListeners();

  // Load initial tasks
  await loadTasks();

  // Initialize app state using complex function
  appState = initializeApplication(
    { apiKey: 'demo-key', baseUrl: 'https://api.example.com' },
    { id: '1', name: 'Demo User' },
    { notifications: true },
    { primaryColor: '#3498db' },
    { code: 'fr' },
    [], // plugins
    [], // extensions
    [], // modules
    [], // services
    []  // providers
  );

  console.log('Application initialized', appState);
}

// Setup event listeners
function setupEventListeners() {
  // Form submission
  taskFormEl.addEventListener('submit', handleFormSubmit);

  // Search
  searchInputEl.addEventListener('input', debounce(handleSearch, 300));

  // Filters
  filterCategoryEl.addEventListener('change', handleFilterChange);
  filterPriorityEl.addEventListener('change', handleFilterChange);

  // Edit modal events
  document.getElementById('editSave').addEventListener('click', handleEditSave);
  document.getElementById('editCancel').addEventListener('click', () => editModal.close());
}

// Debounce function (duplicated concept)
function debounce(func, wait) {
  let timeout;
  return function(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
}

// Load tasks from API
async function loadTasks() {
  const response = await getTasks();
  if (response.success) {
    tasks = response.data;
    renderTasks();
  }
}

// HIGH CYCLOMATIC COMPLEXITY - Render tasks with many conditions
function renderTasks() {
  if (!taskListEl) return;

  let filteredTasks = [...tasks];

  // Apply tab filter
  if (currentFilter === 'active') {
    filteredTasks = filteredTasks.filter(t => t.status === 'active');
  } else if (currentFilter === 'completed') {
    filteredTasks = filteredTasks.filter(t => t.status === 'completed');
  }

  // Apply search
  if (searchQuery) {
    filteredTasks = filteredTasks.filter(t =>
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }

  // Apply category filter
  if (selectedCategory) {
    filteredTasks = filteredTasks.filter(t => t.category === selectedCategory);
  }

  // Apply priority filter
  if (selectedPriority) {
    filteredTasks = filteredTasks.filter(t => t.priority === parseInt(selectedPriority));
  }

  // Render HTML
  taskListEl.innerHTML = filteredTasks.map(task => createTaskHTML(task)).join('');

  // Attach event listeners to task elements
  attachTaskEventListeners();
}

// Create task HTML
function createTaskHTML(task) {
  const priorityClass = task.priority >= 4 ? 'high' : task.priority >= 3 ? 'medium' : 'low';
  const completedClass = task.status === 'completed' ? 'completed' : '';
  const formattedDate = task.dueDate ? formatDate(task.dueDate) : '';

  return `
    <li class="task-item ${completedClass}" data-id="${task.id}">
      <input type="checkbox" class="task-checkbox" ${task.status === 'completed' ? 'checked' : ''}>
      <div class="task-content">
        <div class="task-title">${task.title}</div>
        <div class="task-description">${task.description}</div>
        <div class="task-meta">
          <span class="task-category">${task.category}</span>
          <span class="task-priority ${priorityClass}">Priorité: ${task.priority}</span>
          ${formattedDate ? `<span class="task-due-date">Échéance: ${formattedDate}</span>` : ''}
        </div>
      </div>
      <div class="task-actions">
        <button class="btn-edit" data-action="edit">Modifier</button>
        <button class="btn-delete" data-action="delete">Supprimer</button>
      </div>
    </li>
  `;
}

// Attach event listeners to task elements
function attachTaskEventListeners() {
  // Checkboxes
  taskListEl.querySelectorAll('.task-checkbox').forEach(checkbox => {
    checkbox.addEventListener('change', handleToggleStatus);
  });

  // Edit buttons
  taskListEl.querySelectorAll('[data-action="edit"]').forEach(btn => {
    btn.addEventListener('click', handleEditClick);
  });

  // Delete buttons
  taskListEl.querySelectorAll('[data-action="delete"]').forEach(btn => {
    btn.addEventListener('click', handleDeleteClick);
  });
}

// Handle form submission
async function handleFormSubmit(e) {
  e.preventDefault();

  const formData = {
    title: document.getElementById('taskTitle').value,
    description: document.getElementById('taskDescription').value,
    category: selectedCategory || 'other',
    priority: document.getElementById('taskPriority').value,
    dueDate: document.getElementById('taskDueDate').value
  };

  // Validate form
  const validation = validateTaskForm(formData);
  if (!validation.valid) {
    alert('Erreurs de validation: ' + Object.values(validation.errors).join(', '));
    return;
  }

  // Create task
  const response = await createTask(validation.data);
  if (response.success) {
    tasks.push(response.data);
    renderTasks();
    taskFormEl.reset();
    if (categoryDropdown) {
      categoryDropdown.reset();
    }
    selectedCategory = '';
  }
}

// Handle search
function handleSearch(e) {
  searchQuery = e.target.value;
  renderTasks();
}

// Handle filter change
function handleFilterChange() {
  selectedCategory = filterCategoryEl.value;
  selectedPriority = filterPriorityEl.value;
  renderTasks();
}

// Handle toggle status
async function handleToggleStatus(e) {
  const taskItem = e.target.closest('.task-item');
  const taskId = taskItem.dataset.id;

  const response = await toggleTaskStatus(taskId);
  if (response.success) {
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    if (taskIndex > -1) {
      tasks[taskIndex] = response.data;
      renderTasks();
    }
  }
}

// Handle edit click
function handleEditClick(e) {
  const taskItem = e.target.closest('.task-item');
  const taskId = taskItem.dataset.id;
  const task = tasks.find(t => t.id === taskId);

  if (task) {
    taskToEdit = task;
    document.getElementById('editTaskId').value = task.id;
    document.getElementById('editTaskTitle').value = task.title;
    document.getElementById('editTaskDescription').value = task.description;
    document.getElementById('editTaskDueDate').value = task.dueDate || '';

    editModal.open();
  }
}

// Handle edit save
async function handleEditSave() {
  if (!taskToEdit) return;

  const updates = {
    title: document.getElementById('editTaskTitle').value,
    description: document.getElementById('editTaskDescription').value,
    dueDate: document.getElementById('editTaskDueDate').value
  };

  const response = await updateTask(taskToEdit.id, updates);
  if (response.success) {
    const taskIndex = tasks.findIndex(t => t.id === taskToEdit.id);
    if (taskIndex > -1) {
      tasks[taskIndex] = response.data;
      renderTasks();
    }
    editModal.close();
    taskToEdit = null;
  }
}

// Handle delete click
function handleDeleteClick(e) {
  const taskItem = e.target.closest('.task-item');
  const taskId = taskItem.dataset.id;
  const task = tasks.find(t => t.id === taskId);

  if (task) {
    taskToDelete = task;
    confirmModal.open({
      title: 'Confirmer la suppression',
      message: `Êtes-vous sûr de vouloir supprimer "${task.title}" ?`,
      onConfirm: handleDeleteConfirm
    });
  }
}

// Handle delete confirm
async function handleDeleteConfirm() {
  if (!taskToDelete) return;

  const response = await deleteTask(taskToDelete.id);
  if (response.success) {
    tasks = tasks.filter(t => t.id !== taskToDelete.id);
    renderTasks();
    taskToDelete = null;
  }
}

// LONG FUNCTION - Complex task processing with many responsibilities (100+ lines)
export function processTasksComprehensively(taskList, userPrefs, systemSettings, filterConfig, sortConfig, groupConfig, paginationConfig, outputFormat, cacheConfig, loggingConfig) {
  // BAD PRACTICE: 10 parameters
  console.log('Starting comprehensive task processing...');

  // Step 1: Validate inputs
  if (!taskList || !Array.isArray(taskList)) {
    console.error('Invalid task list');
    return null;
  }

  // Step 2: Apply user preferences
  let processedTasks = taskList.map(task => {
    let t = { ...task };

    if (userPrefs) {
      if (userPrefs.defaultPriority && !t.priority) {
        t.priority = userPrefs.defaultPriority;
      }
      if (userPrefs.defaultCategory && !t.category) {
        t.category = userPrefs.defaultCategory;
      }
      if (userPrefs.autoComplete && t.dueDate) {
        const dueDate = new Date(t.dueDate);
        const today = new Date();
        if (dueDate < today && t.status !== 'completed') {
          t.overdue = true;
        }
      }
    }

    return t;
  });

  // Step 3: Apply system settings
  if (systemSettings) {
    if (systemSettings.maxTasks) {
      processedTasks = processedTasks.slice(0, systemSettings.maxTasks);
    }
    if (systemSettings.excludeCompleted) {
      processedTasks = processedTasks.filter(t => t.status !== 'completed');
    }
    if (systemSettings.onlyPriority) {
      processedTasks = processedTasks.filter(t => t.priority >= systemSettings.minPriority);
    }
  }

  // Step 4: Apply filters
  if (filterConfig) {
    if (filterConfig.status) {
      processedTasks = processedTasks.filter(t => t.status === filterConfig.status);
    }
    if (filterConfig.category) {
      processedTasks = processedTasks.filter(t => t.category === filterConfig.category);
    }
    if (filterConfig.priority) {
      processedTasks = processedTasks.filter(t => t.priority === filterConfig.priority);
    }
    if (filterConfig.dateRange) {
      const { start, end } = filterConfig.dateRange;
      processedTasks = processedTasks.filter(t => {
        if (!t.dueDate) return false;
        const dueDate = new Date(t.dueDate);
        return dueDate >= new Date(start) && dueDate <= new Date(end);
      });
    }
    if (filterConfig.search) {
      const searchLower = filterConfig.search.toLowerCase();
      processedTasks = processedTasks.filter(t =>
        t.title.toLowerCase().includes(searchLower) ||
        t.description.toLowerCase().includes(searchLower)
      );
    }
  }

  // Step 5: Apply sorting
  if (sortConfig) {
    processedTasks.sort((a, b) => {
      let valA = a[sortConfig.field];
      let valB = b[sortConfig.field];

      if (sortConfig.field === 'dueDate') {
        valA = valA ? new Date(valA).getTime() : Infinity;
        valB = valB ? new Date(valB).getTime() : Infinity;
      }

      if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
      if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }

  // Step 6: Apply grouping
  let groupedTasks = {};
  if (groupConfig && groupConfig.field) {
    processedTasks.forEach(task => {
      const groupKey = task[groupConfig.field] || 'ungrouped';
      if (!groupedTasks[groupKey]) {
        groupedTasks[groupKey] = [];
      }
      groupedTasks[groupKey].push(task);
    });
  } else {
    groupedTasks['all'] = processedTasks;
  }

  // Step 7: Apply pagination
  if (paginationConfig) {
    const { page, perPage } = paginationConfig;
    const start = (page - 1) * perPage;
    const end = start + perPage;

    Object.keys(groupedTasks).forEach(key => {
      groupedTasks[key] = groupedTasks[key].slice(start, end);
    });
  }

  // Step 8: Format output
  let output;
  if (outputFormat === 'flat') {
    output = Object.values(groupedTasks).flat();
  } else if (outputFormat === 'grouped') {
    output = groupedTasks;
  } else if (outputFormat === 'summary') {
    output = {
      totalGroups: Object.keys(groupedTasks).length,
      totalTasks: Object.values(groupedTasks).flat().length,
      groups: Object.keys(groupedTasks).map(key => ({
        name: key,
        count: groupedTasks[key].length
      }))
    };
  } else {
    output = groupedTasks;
  }

  // Step 9: Apply caching
  if (cacheConfig && cacheConfig.enabled) {
    const cacheKey = JSON.stringify({ filterConfig, sortConfig, groupConfig, paginationConfig });
    localStorage.setItem(cacheKey, JSON.stringify(output));
  }

  // Step 10: Log results
  if (loggingConfig && loggingConfig.enabled) {
    console.log('Task processing complete:');
    console.log('- Total tasks processed:', taskList.length);
    console.log('- Tasks after filtering:', Object.values(groupedTasks).flat().length);
    console.log('- Groups created:', Object.keys(groupedTasks).length);
  }

  return output;
}

// COMPLEX CALL GRAPH - Main orchestration function calling many others
export function orchestrateTaskManagement(input, config) {
  // Step 1
  const validated = validateInputData(input);
  // Step 2
  const transformed = transformInputData(validated);
  // Step 3
  const enriched = enrichTaskData(transformed);
  // Step 4
  const normalized = normalizeTaskData(enriched);
  // Step 5
  const filtered = filterTaskData(normalized, config);
  // Step 6
  const sorted = sortTaskData(filtered, config);
  // Step 7
  const grouped = groupTaskData(sorted, config);
  // Step 8
  const paginated = paginateTaskData(grouped, config);
  // Step 9
  const formatted = formatTaskOutput(paginated);
  // Step 10
  const cached = cacheTaskResult(formatted);
  // Step 11
  const logged = logTaskOperation(cached);
  // Step 12
  const notified = notifyTaskComplete(logged);

  return notified;
}

function validateInputData(data) { return { ...data, validated: true }; }
function transformInputData(data) { return { ...data, transformed: true }; }
function enrichTaskData(data) { return { ...data, enriched: true }; }
function normalizeTaskData(data) { return { ...data, normalized: true }; }
function filterTaskData(data, config) { return { ...data, filtered: true }; }
function sortTaskData(data, config) { return { ...data, sorted: true }; }
function groupTaskData(data, config) { return { ...data, grouped: true }; }
function paginateTaskData(data, config) { return { ...data, paginated: true }; }
function formatTaskOutput(data) { return { ...data, formatted: true }; }
function cacheTaskResult(data) { return { ...data, cached: true }; }
function logTaskOperation(data) { console.log('Operation logged'); return data; }
function notifyTaskComplete(data) { return { ...data, notified: true }; }

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', init);

// Export for testing
export { tasks, currentFilter, searchQuery, loadTasks, renderTasks };
