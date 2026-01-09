/**
 * Helpers.js - Helper functions
 * Contains intentional code quality problems for testing
 */

// CIRCULAR IMPORT - imports utils which imports helpers
import { utilFunction, formatDate as utilFormatDate, globalCounter } from './utils.js';

// More globals - bad practice
var helperCache = {};
var data1, data2, data3;
var temp, tmp, t;

// DUPLICATED CODE #1 - same function exists in utils.js
export function formatDate(date) {
  const d = new Date(date);
  const day = d.getDate().toString().padStart(2, '0');
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

// Function for circular dependency
export function helperFunction() {
  console.log('Helper function called, counter:', globalCounter);
  return 'helper result';
}

// DUPLICATED CODE #3 - Fetch with error handling (also in api.js and main.js)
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

// Deep clone function
export function deepClone(obj) {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(item => deepClone(item));
  }

  const cloned = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      cloned[key] = deepClone(obj[key]);
    }
  }
  return cloned;
}

// Sanitize input
export function sanitizeInput(input) {
  if (typeof input !== 'string') return input;
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

// CALLBACK HELL - 5+ levels of nesting
export function processAsyncOperations(userId, callback) {
  fetchUserData(userId, function(err, user) {
    if (err) {
      callback(err, null);
    } else {
      fetchUserPreferences(user.id, function(err, prefs) {
        if (err) {
          callback(err, null);
        } else {
          fetchUserOrders(user.id, function(err, orders) {
            if (err) {
              callback(err, null);
            } else {
              fetchOrderDetails(orders[0].id, function(err, details) {
                if (err) {
                  callback(err, null);
                } else {
                  fetchPaymentInfo(details.paymentId, function(err, payment) {
                    if (err) {
                      callback(err, null);
                    } else {
                      processPayment(payment, function(err, result) {
                        if (err) {
                          callback(err, null);
                        } else {
                          updateUserStatus(user.id, 'processed', function(err, status) {
                            if (err) {
                              callback(err, null);
                            } else {
                              callback(null, {
                                user: user,
                                preferences: prefs,
                                orders: orders,
                                details: details,
                                payment: payment,
                                result: result,
                                status: status
                              });
                            }
                          });
                        }
                      });
                    }
                  });
                }
              });
            }
          });
        }
      });
    }
  });
}

// Mock async functions for callback hell
function fetchUserData(id, cb) {
  setTimeout(() => cb(null, { id, name: 'User ' + id }), 100);
}

function fetchUserPreferences(id, cb) {
  setTimeout(() => cb(null, { theme: 'dark', lang: 'en' }), 100);
}

function fetchUserOrders(id, cb) {
  setTimeout(() => cb(null, [{ id: 'order1', total: 99.99 }]), 100);
}

function fetchOrderDetails(id, cb) {
  setTimeout(() => cb(null, { id, paymentId: 'pay1', items: [] }), 100);
}

function fetchPaymentInfo(id, cb) {
  setTimeout(() => cb(null, { id, method: 'card', amount: 99.99 }), 100);
}

function processPayment(payment, cb) {
  setTimeout(() => cb(null, { success: true, transactionId: 'tx123' }), 100);
}

function updateUserStatus(id, status, cb) {
  setTimeout(() => cb(null, { id, status, updated: true }), 100);
}

// HIGH COMPLEXITY - Multiple && and || conditions
export function checkComplexConditions(user, order, settings, context) {
  if ((user && user.isActive && user.isVerified && !user.isBanned && user.role !== 'guest') ||
      (order && order.status === 'pending' && order.total > 0 && order.items && order.items.length > 0) ||
      (settings && settings.allowGuest && settings.enableOrders && !settings.maintenanceMode) ||
      (context && context.isAdmin && context.hasPermission && context.sessionValid)) {

    if ((user.subscriptionLevel === 'premium' || user.subscriptionLevel === 'enterprise') &&
        (order.priority === 'high' || order.priority === 'urgent') &&
        (settings.fastProcessing === true || settings.priorityQueue === true) &&
        (context.serverLoad < 80 || context.hasDedicatedResources === true)) {

      if (((user.loyaltyPoints > 1000 && user.memberSince < new Date('2020-01-01')) ||
           (user.totalOrders > 50 && user.averageOrderValue > 100)) &&
          ((order.containsDigital && order.containsPhysical) ||
           (order.isGift && order.giftWrap && order.giftMessage)) &&
          ((settings.multiItemDiscount && order.items.length >= 3) ||
           (settings.bulkDiscount && order.total > 500))) {
        return {
          eligible: true,
          discountLevel: 'maximum',
          processingPriority: 'highest'
        };
      }
    }

    return {
      eligible: true,
      discountLevel: 'standard',
      processingPriority: 'normal'
    };
  }

  return {
    eligible: false,
    discountLevel: 'none',
    processingPriority: 'low'
  };
}

// LONG FUNCTION - Another 100+ lines function
export function buildCompleteReport(data, options, filters, grouping, sorting, formatting, pagination, metadata, permissions, outputConfig) {
  // BAD PRACTICE: 10 parameters
  console.log('Building report...');

  // Initialize report structure
  let report = {
    title: '',
    description: '',
    generatedAt: new Date(),
    generatedBy: null,
    sections: [],
    summary: {},
    charts: [],
    tables: [],
    appendix: []
  };

  // Process data
  if (!data || !Array.isArray(data)) {
    console.error('Invalid data provided');
    return null;
  }

  // Apply filters
  let filteredData = data;
  if (filters) {
    if (filters.startDate) {
      filteredData = filteredData.filter(item => new Date(item.date) >= new Date(filters.startDate));
    }
    if (filters.endDate) {
      filteredData = filteredData.filter(item => new Date(item.date) <= new Date(filters.endDate));
    }
    if (filters.category) {
      filteredData = filteredData.filter(item => item.category === filters.category);
    }
    if (filters.status) {
      filteredData = filteredData.filter(item => item.status === filters.status);
    }
    if (filters.minValue) {
      filteredData = filteredData.filter(item => item.value >= filters.minValue);
    }
    if (filters.maxValue) {
      filteredData = filteredData.filter(item => item.value <= filters.maxValue);
    }
    if (filters.tags && filters.tags.length > 0) {
      filteredData = filteredData.filter(item =>
        item.tags && item.tags.some(tag => filters.tags.includes(tag))
      );
    }
  }

  // Apply grouping
  let groupedData = {};
  if (grouping && grouping.field) {
    filteredData.forEach(item => {
      const key = item[grouping.field] || 'ungrouped';
      if (!groupedData[key]) {
        groupedData[key] = [];
      }
      groupedData[key].push(item);
    });
  } else {
    groupedData['all'] = filteredData;
  }

  // Apply sorting
  if (sorting) {
    Object.keys(groupedData).forEach(key => {
      groupedData[key].sort((a, b) => {
        let valA = a[sorting.field];
        let valB = b[sorting.field];

        if (typeof valA === 'string') valA = valA.toLowerCase();
        if (typeof valB === 'string') valB = valB.toLowerCase();

        if (valA < valB) return sorting.direction === 'asc' ? -1 : 1;
        if (valA > valB) return sorting.direction === 'asc' ? 1 : -1;
        return 0;
      });
    });
  }

  // Apply pagination
  if (pagination) {
    const page = pagination.page || 1;
    const perPage = pagination.perPage || 10;
    const start = (page - 1) * perPage;
    const end = start + perPage;

    Object.keys(groupedData).forEach(key => {
      groupedData[key] = groupedData[key].slice(start, end);
    });
  }

  // Build sections
  Object.keys(groupedData).forEach(groupKey => {
    const groupItems = groupedData[groupKey];

    let section = {
      title: groupKey,
      itemCount: groupItems.length,
      items: groupItems,
      statistics: {
        count: groupItems.length,
        sum: groupItems.reduce((acc, item) => acc + (item.value || 0), 0),
        average: groupItems.length > 0 ?
          groupItems.reduce((acc, item) => acc + (item.value || 0), 0) / groupItems.length : 0,
        min: groupItems.length > 0 ?
          Math.min(...groupItems.map(item => item.value || 0)) : 0,
        max: groupItems.length > 0 ?
          Math.max(...groupItems.map(item => item.value || 0)) : 0
      }
    };

    report.sections.push(section);
  });

  // Calculate summary
  report.summary = {
    totalSections: report.sections.length,
    totalItems: report.sections.reduce((acc, s) => acc + s.itemCount, 0),
    totalValue: report.sections.reduce((acc, s) => acc + s.statistics.sum, 0),
    averageValue: report.sections.length > 0 ?
      report.sections.reduce((acc, s) => acc + s.statistics.average, 0) / report.sections.length : 0
  };

  // Apply formatting
  if (formatting) {
    if (formatting.dateFormat) {
      report.sections.forEach(section => {
        section.items.forEach(item => {
          if (item.date) {
            item.formattedDate = formatDate(item.date);
          }
        });
      });
    }

    if (formatting.numberFormat) {
      report.sections.forEach(section => {
        section.items.forEach(item => {
          if (item.value !== undefined) {
            item.formattedValue = item.value.toLocaleString();
          }
        });
      });
    }

    if (formatting.currency) {
      report.sections.forEach(section => {
        section.items.forEach(item => {
          if (item.value !== undefined) {
            item.currencyValue = formatting.currency + item.value.toFixed(2);
          }
        });
      });
    }
  }

  // Add metadata
  if (metadata) {
    report.title = metadata.title || 'Report';
    report.description = metadata.description || '';
    report.generatedBy = metadata.author || 'System';
    report.version = metadata.version || '1.0';
    report.confidential = metadata.confidential || false;
  }

  // Check permissions
  if (permissions) {
    report.accessLevel = permissions.level || 'public';
    report.canEdit = permissions.edit || false;
    report.canShare = permissions.share || false;
    report.canExport = permissions.export || true;
  }

  // Apply output config
  if (outputConfig) {
    if (outputConfig.format === 'minimal') {
      report = {
        title: report.title,
        summary: report.summary,
        generatedAt: report.generatedAt
      };
    } else if (outputConfig.format === 'full') {
      // Keep everything
    } else if (outputConfig.format === 'summary') {
      report.sections = report.sections.map(s => ({
        title: s.title,
        statistics: s.statistics
      }));
    }
  }

  console.log('Report built successfully');
  return report;
}

// Export cache for testing
export { helperCache };
