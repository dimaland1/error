/**
 * Validation.js - Form validation functions
 * Contains intentional code quality problems for testing
 */

// Global validation state - bad practice
var validationErrors = [];
var isValid = true;
var q, w, z;

// DUPLICATED CODE #2 - Email validation (also in api.js)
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

// Task validation
export function validateTaskTitle(title) {
  if (!title || typeof title !== 'string') {
    return { valid: false, error: 'Title is required' };
  }

  const trimmedTitle = title.trim();

  if (trimmedTitle.length === 0) {
    return { valid: false, error: 'Title cannot be empty' };
  }

  if (trimmedTitle.length < 3) {
    return { valid: false, error: 'Title must be at least 3 characters' };
  }

  if (trimmedTitle.length > 100) {
    return { valid: false, error: 'Title must be less than 100 characters' };
  }

  return { valid: true, title: trimmedTitle };
}

export function validateTaskDescription(description) {
  if (!description) {
    return { valid: true, description: '' };
  }

  if (typeof description !== 'string') {
    return { valid: false, error: 'Description must be a string' };
  }

  const trimmedDesc = description.trim();

  if (trimmedDesc.length > 500) {
    return { valid: false, error: 'Description must be less than 500 characters' };
  }

  return { valid: true, description: trimmedDesc };
}

export function validateTaskPriority(priority) {
  if (priority === undefined || priority === null || priority === '') {
    return { valid: true, priority: 3 }; // Default priority
  }

  const numPriority = parseInt(priority, 10);

  if (isNaN(numPriority)) {
    return { valid: false, error: 'Priority must be a number' };
  }

  if (numPriority < 1 || numPriority > 5) {
    return { valid: false, error: 'Priority must be between 1 and 5' };
  }

  return { valid: true, priority: numPriority };
}

export function validateTaskDueDate(dueDate) {
  if (!dueDate) {
    return { valid: true, dueDate: null };
  }

  const date = new Date(dueDate);

  if (isNaN(date.getTime())) {
    return { valid: false, error: 'Invalid date format' };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (date < today) {
    return { valid: false, error: 'Due date cannot be in the past' };
  }

  return { valid: true, dueDate: dueDate };
}

export function validateTaskCategory(category) {
  const validCategories = ['work', 'personal', 'shopping', 'health', 'other'];

  if (!category) {
    return { valid: true, category: 'other' };
  }

  if (!validCategories.includes(category)) {
    return { valid: false, error: 'Invalid category' };
  }

  return { valid: true, category: category };
}

// HIGH CYCLOMATIC COMPLEXITY - Complete task validation with many branches
export function validateCompleteTask(task, options, user, context, permissions, settings, metadata, history) {
  // BAD PRACTICE: 8 parameters
  validationErrors = [];
  isValid = true;

  // Level 1: Check if task exists
  if (!task) {
    if (options) {
      if (options.required) {
        if (options.throwOnError) {
          throw new Error('Task is required');
        } else {
          validationErrors.push({ field: 'task', error: 'Task is required' });
          isValid = false;
        }
      } else {
        if (options.useDefault) {
          task = { title: 'New Task', status: 'active' };
        }
      }
    } else {
      validationErrors.push({ field: 'task', error: 'Task is required' });
      isValid = false;
    }
  }

  if (!isValid) {
    return { valid: false, errors: validationErrors };
  }

  // Level 2: Check user permissions
  if (user) {
    if (user.role === 'admin') {
      // Admin can do anything
    } else if (user.role === 'editor') {
      if (permissions) {
        if (permissions.canEdit) {
          // Can edit
        } else {
          if (permissions.canView) {
            if (context) {
              if (context.readOnly) {
                // OK - read only mode
              } else {
                validationErrors.push({ field: 'permissions', error: 'No edit permission' });
                isValid = false;
              }
            }
          } else {
            validationErrors.push({ field: 'permissions', error: 'No view permission' });
            isValid = false;
          }
        }
      }
    } else if (user.role === 'viewer') {
      if (!context || !context.readOnly) {
        validationErrors.push({ field: 'permissions', error: 'Viewers cannot modify tasks' });
        isValid = false;
      }
    }
  }

  // Level 3: Validate title
  const titleValidation = validateTaskTitle(task.title);
  if (!titleValidation.valid) {
    validationErrors.push({ field: 'title', error: titleValidation.error });
    isValid = false;
  }

  // Level 4: Validate description
  const descValidation = validateTaskDescription(task.description);
  if (!descValidation.valid) {
    validationErrors.push({ field: 'description', error: descValidation.error });
    isValid = false;
  }

  // Level 5: Validate priority
  const priorityValidation = validateTaskPriority(task.priority);
  if (!priorityValidation.valid) {
    validationErrors.push({ field: 'priority', error: priorityValidation.error });
    isValid = false;
  }

  // Level 6: Validate due date
  const dueDateValidation = validateTaskDueDate(task.dueDate);
  if (!dueDateValidation.valid) {
    validationErrors.push({ field: 'dueDate', error: dueDateValidation.error });
    isValid = false;
  }

  // Level 7: Validate category
  const categoryValidation = validateTaskCategory(task.category);
  if (!categoryValidation.valid) {
    validationErrors.push({ field: 'category', error: categoryValidation.error });
    isValid = false;
  }

  // Level 8: Check settings
  if (settings) {
    if (settings.requireDescription && !task.description) {
      validationErrors.push({ field: 'description', error: 'Description is required by settings' });
      isValid = false;
    }
    if (settings.requireDueDate && !task.dueDate) {
      validationErrors.push({ field: 'dueDate', error: 'Due date is required by settings' });
      isValid = false;
    }
    if (settings.maxPriority && task.priority > settings.maxPriority) {
      validationErrors.push({ field: 'priority', error: `Priority cannot exceed ${settings.maxPriority}` });
      isValid = false;
    }
  }

  // Level 9: Check metadata
  if (metadata) {
    if (metadata.version && typeof metadata.version !== 'number') {
      validationErrors.push({ field: 'metadata.version', error: 'Version must be a number' });
      isValid = false;
    }
    if (metadata.tags && !Array.isArray(metadata.tags)) {
      validationErrors.push({ field: 'metadata.tags', error: 'Tags must be an array' });
      isValid = false;
    }
  }

  // Level 10: Check history
  if (history) {
    if (history.preventDuplicates) {
      const isDuplicate = history.items && history.items.some(h => h.title === task.title);
      if (isDuplicate) {
        validationErrors.push({ field: 'title', error: 'Duplicate task title found in history' });
        isValid = false;
      }
    }
  }

  return {
    valid: isValid,
    errors: validationErrors,
    validatedTask: isValid ? {
      ...task,
      title: titleValidation.title || task.title,
      description: descValidation.description || '',
      priority: priorityValidation.priority || 3,
      dueDate: dueDateValidation.dueDate || null,
      category: categoryValidation.category || 'other'
    } : null
  };
}

// Simple validation for form
export function validateTaskForm(formData) {
  const errors = {};
  let hasErrors = false;

  // Title
  const titleResult = validateTaskTitle(formData.title);
  if (!titleResult.valid) {
    errors.title = titleResult.error;
    hasErrors = true;
  }

  // Description
  const descResult = validateTaskDescription(formData.description);
  if (!descResult.valid) {
    errors.description = descResult.error;
    hasErrors = true;
  }

  // Priority
  const priorityResult = validateTaskPriority(formData.priority);
  if (!priorityResult.valid) {
    errors.priority = priorityResult.error;
    hasErrors = true;
  }

  // Due Date
  const dueDateResult = validateTaskDueDate(formData.dueDate);
  if (!dueDateResult.valid) {
    errors.dueDate = dueDateResult.error;
    hasErrors = true;
  }

  // Category
  const categoryResult = validateTaskCategory(formData.category);
  if (!categoryResult.valid) {
    errors.category = categoryResult.error;
    hasErrors = true;
  }

  return {
    valid: !hasErrors,
    errors: errors,
    data: hasErrors ? null : {
      title: titleResult.title,
      description: descResult.description,
      priority: priorityResult.priority,
      dueDate: dueDateResult.dueDate,
      category: categoryResult.category
    }
  };
}

// Export globals
export { validationErrors, isValid };
