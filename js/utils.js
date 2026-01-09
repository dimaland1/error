/**
 * Utils.js - Utility functions
 * Contains intentional code quality problems for testing
 */

// CIRCULAR IMPORT - imports helpers which imports utils
import { helperFunction, deepClone, sanitizeInput } from './helpers.js';

// UNUSED IMPORTS - intentional
import _ from 'https://cdn.jsdelivr.net/npm/lodash-es@4.17.21/lodash.min.js';
import moment from 'https://cdn.jsdelivr.net/npm/moment@2.29.4/moment.min.js';

// GLOBAL VARIABLES - bad practice
window.GLOBAL_CONFIG = {
  apiUrl: 'https://api.example.com',
  timeout: 5000,
  retries: 3
};

var globalCounter = 0;
var tempData = null;
var x = 0;
var y = 0;
var a, b, c, d, e;

// DUPLICATED CODE #1 - same function exists in helpers.js
export function formatDate(date) {
  const d = new Date(date);
  const day = d.getDate().toString().padStart(2, '0');
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

// DUPLICATED CODE #5 - URL params parsing (also in api.js)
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

// Function with circular dependency
export function utilFunction() {
  globalCounter++;
  return helperFunction();
}

// HIGH CYCLOMATIC COMPLEXITY - Switch with 15+ cases
export function getStatusMessage(statusCode, userType, language, context, isAdmin) {
  let message = '';

  switch (statusCode) {
    case 100:
      message = 'Continue';
      break;
    case 101:
      message = 'Switching Protocols';
      break;
    case 200:
      message = 'OK';
      break;
    case 201:
      message = 'Created';
      break;
    case 202:
      message = 'Accepted';
      break;
    case 204:
      message = 'No Content';
      break;
    case 301:
      message = 'Moved Permanently';
      break;
    case 302:
      message = 'Found';
      break;
    case 304:
      message = 'Not Modified';
      break;
    case 400:
      message = 'Bad Request';
      break;
    case 401:
      message = 'Unauthorized';
      break;
    case 403:
      message = 'Forbidden';
      break;
    case 404:
      message = 'Not Found';
      break;
    case 405:
      message = 'Method Not Allowed';
      break;
    case 408:
      message = 'Request Timeout';
      break;
    case 409:
      message = 'Conflict';
      break;
    case 410:
      message = 'Gone';
      break;
    case 422:
      message = 'Unprocessable Entity';
      break;
    case 429:
      message = 'Too Many Requests';
      break;
    case 500:
      message = 'Internal Server Error';
      break;
    case 501:
      message = 'Not Implemented';
      break;
    case 502:
      message = 'Bad Gateway';
      break;
    case 503:
      message = 'Service Unavailable';
      break;
    case 504:
      message = 'Gateway Timeout';
      break;
    default:
      message = 'Unknown Status';
  }

  if (userType === 'admin' && isAdmin) {
    message += ' [ADMIN VIEW]';
  }

  if (language === 'fr') {
    message = translateToFrench(message);
  }

  return message;
}

function translateToFrench(msg) {
  return msg; // Mock translation
}

// HIGH CYCLOMATIC COMPLEXITY - Multiple nested conditions
export function processUserData(user, settings, permissions, filters, options, config, metadata, flags) {
  // BAD PRACTICE: Function with 8+ parameters
  let result = null;

  if (user) {
    if (user.isActive) {
      if (user.role) {
        if (user.role === 'admin') {
          if (permissions) {
            if (permissions.canEdit) {
              if (settings) {
                if (settings.enableAdvanced) {
                  if (filters) {
                    if (filters.showAll) {
                      if (options) {
                        if (options.includeMetadata) {
                          if (config) {
                            if (config.debugMode) {
                              if (metadata) {
                                if (metadata.version > 1) {
                                  if (flags) {
                                    if (flags.experimental) {
                                      result = {
                                        ...user,
                                        fullAccess: true,
                                        debugInfo: metadata,
                                        experimental: true
                                      };
                                    } else {
                                      result = {
                                        ...user,
                                        fullAccess: true,
                                        debugInfo: metadata
                                      };
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        } else if (user.role === 'moderator') {
          if (permissions && permissions.canModerate) {
            result = {
              ...user,
              moderatorAccess: true
            };
          }
        } else if (user.role === 'user') {
          result = {
            ...user,
            standardAccess: true
          };
        }
      }
    }
  }

  return result;
}

// LONG FUNCTION - 100+ lines with too many responsibilities
export function initializeApplication(config, userData, settings, theme, language, plugins, extensions, modules, services, providers) {
  // BAD PRACTICE: Function with 10 parameters
  // BAD PRACTICE: Function doing too many things (SRP violation)

  console.log('Starting application initialization...');

  // Step 1: Validate config
  if (!config) {
    console.error('Config is required');
    return null;
  }

  if (!config.apiKey) {
    console.error('API key is required');
    return null;
  }

  if (!config.baseUrl) {
    console.error('Base URL is required');
    return null;
  }

  // Step 2: Process user data
  let processedUser = null;
  if (userData) {
    processedUser = {
      id: userData.id || generateId(),
      name: userData.name || 'Anonymous',
      email: userData.email || '',
      createdAt: userData.createdAt || new Date(),
      preferences: userData.preferences || {}
    };

    if (userData.avatar) {
      processedUser.avatar = userData.avatar;
    }

    if (userData.roles) {
      processedUser.roles = userData.roles;
    }

    if (userData.permissions) {
      processedUser.permissions = userData.permissions;
    }
  }

  // Step 3: Apply settings
  let appSettings = {
    notifications: true,
    autoSave: true,
    syncInterval: 30000,
    maxItems: 100,
    cacheEnabled: true,
    debugMode: false,
    loggingLevel: 'info',
    retryAttempts: 3,
    timeout: 10000,
    compression: true
  };

  if (settings) {
    if (settings.notifications !== undefined) {
      appSettings.notifications = settings.notifications;
    }
    if (settings.autoSave !== undefined) {
      appSettings.autoSave = settings.autoSave;
    }
    if (settings.syncInterval !== undefined) {
      appSettings.syncInterval = settings.syncInterval;
    }
    if (settings.maxItems !== undefined) {
      appSettings.maxItems = settings.maxItems;
    }
    if (settings.cacheEnabled !== undefined) {
      appSettings.cacheEnabled = settings.cacheEnabled;
    }
    if (settings.debugMode !== undefined) {
      appSettings.debugMode = settings.debugMode;
    }
    if (settings.loggingLevel !== undefined) {
      appSettings.loggingLevel = settings.loggingLevel;
    }
    if (settings.retryAttempts !== undefined) {
      appSettings.retryAttempts = settings.retryAttempts;
    }
    if (settings.timeout !== undefined) {
      appSettings.timeout = settings.timeout;
    }
    if (settings.compression !== undefined) {
      appSettings.compression = settings.compression;
    }
  }

  // Step 4: Apply theme
  let themeConfig = {
    primaryColor: '#3498db',
    secondaryColor: '#2ecc71',
    backgroundColor: '#ffffff',
    textColor: '#333333',
    fontSize: '14px',
    fontFamily: 'Arial, sans-serif',
    borderRadius: '4px',
    shadowIntensity: 'medium'
  };

  if (theme) {
    if (theme.primaryColor) themeConfig.primaryColor = theme.primaryColor;
    if (theme.secondaryColor) themeConfig.secondaryColor = theme.secondaryColor;
    if (theme.backgroundColor) themeConfig.backgroundColor = theme.backgroundColor;
    if (theme.textColor) themeConfig.textColor = theme.textColor;
    if (theme.fontSize) themeConfig.fontSize = theme.fontSize;
    if (theme.fontFamily) themeConfig.fontFamily = theme.fontFamily;
    if (theme.borderRadius) themeConfig.borderRadius = theme.borderRadius;
    if (theme.shadowIntensity) themeConfig.shadowIntensity = theme.shadowIntensity;
  }

  // Step 5: Set language
  let languageConfig = {
    code: 'en',
    direction: 'ltr',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
    currency: 'USD',
    translations: {}
  };

  if (language) {
    languageConfig.code = language.code || 'en';
    languageConfig.direction = language.direction || 'ltr';
    languageConfig.dateFormat = language.dateFormat || 'MM/DD/YYYY';
    languageConfig.timeFormat = language.timeFormat || '12h';
    languageConfig.currency = language.currency || 'USD';
    languageConfig.translations = language.translations || {};
  }

  // Step 6: Load plugins
  let loadedPlugins = [];
  if (plugins && Array.isArray(plugins)) {
    for (let i = 0; i < plugins.length; i++) {
      let plugin = plugins[i];
      if (plugin && plugin.name && plugin.init) {
        try {
          plugin.init(appSettings);
          loadedPlugins.push(plugin.name);
        } catch (e) {
          console.error('Failed to load plugin:', plugin.name);
        }
      }
    }
  }

  // Step 7: Load extensions
  let loadedExtensions = [];
  if (extensions && Array.isArray(extensions)) {
    for (let j = 0; j < extensions.length; j++) {
      let ext = extensions[j];
      if (ext && ext.id && ext.activate) {
        try {
          ext.activate(config);
          loadedExtensions.push(ext.id);
        } catch (e) {
          console.error('Failed to load extension:', ext.id);
        }
      }
    }
  }

  // Step 8: Initialize modules
  let initializedModules = [];
  if (modules && Array.isArray(modules)) {
    for (let k = 0; k < modules.length; k++) {
      let mod = modules[k];
      if (mod && mod.moduleName && mod.bootstrap) {
        try {
          mod.bootstrap(appSettings, themeConfig);
          initializedModules.push(mod.moduleName);
        } catch (e) {
          console.error('Failed to initialize module:', mod.moduleName);
        }
      }
    }
  }

  // Step 9: Start services
  let runningServices = [];
  if (services && Array.isArray(services)) {
    for (let l = 0; l < services.length; l++) {
      let svc = services[l];
      if (svc && svc.serviceName && svc.start) {
        try {
          svc.start();
          runningServices.push(svc.serviceName);
        } catch (e) {
          console.error('Failed to start service:', svc.serviceName);
        }
      }
    }
  }

  // Step 10: Register providers
  let registeredProviders = [];
  if (providers && Array.isArray(providers)) {
    for (let m = 0; m < providers.length; m++) {
      let prov = providers[m];
      if (prov && prov.providerName && prov.register) {
        try {
          prov.register(config, appSettings);
          registeredProviders.push(prov.providerName);
        } catch (e) {
          console.error('Failed to register provider:', prov.providerName);
        }
      }
    }
  }

  // Build final application state
  const appState = {
    config: config,
    user: processedUser,
    settings: appSettings,
    theme: themeConfig,
    language: languageConfig,
    plugins: loadedPlugins,
    extensions: loadedExtensions,
    modules: initializedModules,
    services: runningServices,
    providers: registeredProviders,
    initialized: true,
    timestamp: new Date().toISOString()
  };

  console.log('Application initialized successfully');
  console.log('Loaded plugins:', loadedPlugins.length);
  console.log('Loaded extensions:', loadedExtensions.length);
  console.log('Initialized modules:', initializedModules.length);
  console.log('Running services:', runningServices.length);
  console.log('Registered providers:', registeredProviders.length);

  return appState;
}

// Helper function
function generateId() {
  return 'id_' + Math.random().toString(36).substr(2, 9);
}

// COMPLEX CALL GRAPH - Function calling 10+ other functions
export function processCompleteWorkflow(data) {
  const step1 = validateData(data);
  const step2 = transformData(step1);
  const step3 = enrichData(step2);
  const step4 = normalizeData(step3);
  const step5 = filterData(step4);
  const step6 = sortData(step5);
  const step7 = paginateData(step6);
  const step8 = formatOutput(step7);
  const step9 = cacheResult(step8);
  const step10 = logResult(step9);
  const step11 = notifyComplete(step10);
  return step11;
}

function validateData(data) {
  if (!data) return { valid: false };
  return { ...data, validated: true };
}

function transformData(data) {
  if (!data.validated) return data;
  return { ...data, transformed: true };
}

function enrichData(data) {
  return { ...data, enriched: true, timestamp: Date.now() };
}

function normalizeData(data) {
  return { ...data, normalized: true };
}

function filterData(data) {
  return { ...data, filtered: true };
}

function sortData(data) {
  return { ...data, sorted: true };
}

function paginateData(data) {
  return { ...data, paginated: true, page: 1, perPage: 10 };
}

function formatOutput(data) {
  return { ...data, formatted: true };
}

function cacheResult(data) {
  tempData = data; // Using global variable - bad practice
  return { ...data, cached: true };
}

function logResult(data) {
  console.log('Workflow result:', data);
  return data;
}

function notifyComplete(data) {
  return { ...data, notified: true, complete: true };
}

// DEEP CALL CHAIN - A → B → C → D → E → F
export function startDeepChain(input) {
  return chainLevelA(input);
}

function chainLevelA(data) {
  console.log('Level A');
  return chainLevelB({ ...data, levelA: true });
}

function chainLevelB(data) {
  console.log('Level B');
  return chainLevelC({ ...data, levelB: true });
}

function chainLevelC(data) {
  console.log('Level C');
  return chainLevelD({ ...data, levelC: true });
}

function chainLevelD(data) {
  console.log('Level D');
  return chainLevelE({ ...data, levelD: true });
}

function chainLevelE(data) {
  console.log('Level E');
  return chainLevelF({ ...data, levelE: true });
}

function chainLevelF(data) {
  console.log('Level F - End of chain');
  return { ...data, levelF: true, complete: true };
}

// Export for circular dependency test
export { globalCounter, tempData };
