/**
 * API.js - API functions
 * Contains intentional code quality problems for testing
 */

// Simulated API endpoints (mock)
const API_BASE_URL = 'https://api.example.com';
const TASKS_ENDPOINT = '/tasks';
const USERS_ENDPOINT = '/users';

// Global state - bad practice
var apiCache = {};
var requestCount = 0;
var lastRequest = null;
var r, s, v;

// DUPLICATED CODE #2 - Email validation (also in validation.js)
export function validateEmail(email) {
  if (!email || typeof email !== 'string') {
    return { valid: false, error: 'Email is required' };
  }

  const trimmedEmail = email.trim().toLowerCase();

  if (trimmedEmail.length === 0) {
    return { valid: false, error: 'Email cannot be empty' };
  }

  if (trimmedEmail.length > 254) {
    return { valid: false, error: 'Email is too long' };
  }

  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

  if (!emailRegex.test(trimmedEmail)) {
    return { valid: false, error: 'Invalid email format' };
  }

  const [localPart, domain] = trimmedEmail.split('@');

  if (localPart.length > 64) {
    return { valid: false, error: 'Local part of email is too long' };
  }

  if (!domain.includes('.')) {
    return { valid: false, error: 'Domain must contain at least one dot' };
  }

  return { valid: true, email: trimmedEmail };
}

// DUPLICATED CODE #3 - Fetch with error handling (also in helpers.js and main.js)
export async function fetchWithErrorHandling(url, options = {}) {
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

// DUPLICATED CODE #5 - URL params parsing (also in utils.js)
export function parseUrlParams(url) {
  const params = {};
  const queryString = url.split('?')[1];
  if (queryString) {
    const pairs = queryString.split('&');
    for (let i = 0; i < pairs.length; i++) {
      const pair = pairs[i].split('=');
      const key = decodeURIComponent(pair[0]);
      const value = decodeURIComponent(pair[1] || '');
      params[key] = value;
    }
  }
  return params;
}

// Mock data storage
let mockTasks = [
  { id: '1', title: 'Première tâche', description: 'Description de la première tâche', status: 'active', category: 'work', priority: 3, dueDate: '2025-01-15', createdAt: '2025-01-01' },
  { id: '2', title: 'Deuxième tâche', description: 'Description de la deuxième tâche', status: 'completed', category: 'personal', priority: 2, dueDate: '2025-01-10', createdAt: '2025-01-02' },
  { id: '3', title: 'Troisième tâche', description: 'Description de la troisième tâche', status: 'active', category: 'shopping', priority: 4, dueDate: '2025-01-20', createdAt: '2025-01-03' }
];

// Mock API delay
function simulateDelay(ms = 200) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// API Functions
export async function getTasks() {
  requestCount++;
  lastRequest = { method: 'GET', endpoint: TASKS_ENDPOINT, timestamp: new Date() };

  await simulateDelay();
  return { success: true, data: [...mockTasks] };
}

export async function getTaskById(id) {
  requestCount++;
  lastRequest = { method: 'GET', endpoint: `${TASKS_ENDPOINT}/${id}`, timestamp: new Date() };

  await simulateDelay();
  const task = mockTasks.find(t => t.id === id);

  if (!task) {
    return { success: false, error: 'Task not found' };
  }

  return { success: true, data: { ...task } };
}

export async function createTask(taskData) {
  requestCount++;
  lastRequest = { method: 'POST', endpoint: TASKS_ENDPOINT, timestamp: new Date() };

  await simulateDelay();

  const newTask = {
    id: String(Date.now()),
    title: taskData.title,
    description: taskData.description || '',
    status: 'active',
    category: taskData.category || 'other',
    priority: taskData.priority || 3,
    dueDate: taskData.dueDate || null,
    createdAt: new Date().toISOString()
  };

  mockTasks.push(newTask);
  return { success: true, data: newTask };
}

export async function updateTask(id, updates) {
  requestCount++;
  lastRequest = { method: 'PUT', endpoint: `${TASKS_ENDPOINT}/${id}`, timestamp: new Date() };

  await simulateDelay();

  const taskIndex = mockTasks.findIndex(t => t.id === id);

  if (taskIndex === -1) {
    return { success: false, error: 'Task not found' };
  }

  mockTasks[taskIndex] = {
    ...mockTasks[taskIndex],
    ...updates,
    updatedAt: new Date().toISOString()
  };

  return { success: true, data: mockTasks[taskIndex] };
}

export async function deleteTask(id) {
  requestCount++;
  lastRequest = { method: 'DELETE', endpoint: `${TASKS_ENDPOINT}/${id}`, timestamp: new Date() };

  await simulateDelay();

  const taskIndex = mockTasks.findIndex(t => t.id === id);

  if (taskIndex === -1) {
    return { success: false, error: 'Task not found' };
  }

  const deleted = mockTasks.splice(taskIndex, 1)[0];
  return { success: true, data: deleted };
}

export async function toggleTaskStatus(id) {
  requestCount++;
  lastRequest = { method: 'PATCH', endpoint: `${TASKS_ENDPOINT}/${id}/toggle`, timestamp: new Date() };

  await simulateDelay();

  const task = mockTasks.find(t => t.id === id);

  if (!task) {
    return { success: false, error: 'Task not found' };
  }

  task.status = task.status === 'active' ? 'completed' : 'active';
  task.updatedAt = new Date().toISOString();

  return { success: true, data: { ...task } };
}

export async function searchTasks(query) {
  requestCount++;
  lastRequest = { method: 'GET', endpoint: `${TASKS_ENDPOINT}/search?q=${query}`, timestamp: new Date() };

  await simulateDelay();

  const results = mockTasks.filter(task =>
    task.title.toLowerCase().includes(query.toLowerCase()) ||
    task.description.toLowerCase().includes(query.toLowerCase())
  );

  return { success: true, data: results };
}

export async function filterTasks(filters) {
  requestCount++;
  lastRequest = { method: 'GET', endpoint: `${TASKS_ENDPOINT}/filter`, timestamp: new Date() };

  await simulateDelay();

  let results = [...mockTasks];

  if (filters.status) {
    results = results.filter(t => t.status === filters.status);
  }

  if (filters.category) {
    results = results.filter(t => t.category === filters.category);
  }

  if (filters.priority) {
    results = results.filter(t => t.priority === parseInt(filters.priority));
  }

  return { success: true, data: results };
}

// COMPLEX FUNCTION - Multiple API calls with complex logic
export async function syncTasksWithServer(localTasks, serverUrl, authToken, retryCount, conflictResolution, batchSize, timeout, progressCallback) {
  // BAD PRACTICE: 8 parameters
  console.log('Starting sync...');

  let synced = 0;
  let failed = 0;
  let conflicts = 0;

  for (let i = 0; i < localTasks.length; i++) {
    const task = localTasks[i];

    try {
      // Simulate server sync
      await simulateDelay(50);

      if (Math.random() > 0.9) {
        // Simulate conflict
        conflicts++;
        if (conflictResolution === 'local') {
          // Keep local version
          synced++;
        } else if (conflictResolution === 'server') {
          // Use server version
          synced++;
        } else {
          failed++;
        }
      } else {
        synced++;
      }

      if (progressCallback) {
        progressCallback({
          current: i + 1,
          total: localTasks.length,
          synced,
          failed,
          conflicts
        });
      }
    } catch (err) {
      failed++;
      console.error('Sync error:', err);
    }
  }

  return {
    success: true,
    synced,
    failed,
    conflicts,
    timestamp: new Date().toISOString()
  };
}

// Export globals for testing
export { apiCache, requestCount, lastRequest };
