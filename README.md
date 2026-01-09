# Test Problems - Static Analyzer Test Project

Ce projet contient volontairement des problemes de qualite de code pour tester un analyseur statique.

## Structure du projet

```
test-problems/
├── index.html
├── css/
│   └── styles.css
├── js/
│   ├── main.js
│   ├── utils.js
│   ├── helpers.js
│   ├── api.js
│   ├── validation.js
│   └── components/
│       ├── modal.js
│       ├── dropdown.js
│       └── tabs.js
└── README.md
```

## Problemes intentionnels inclus

### 1. Code duplique (5 cas)

| # | Code duplique | Fichiers |
|---|---------------|----------|
| 1 | `formatDate()` | utils.js, helpers.js |
| 2 | `validateEmail()` | validation.js, api.js |
| 3 | `fetchWithErrorHandling()` | helpers.js, api.js, main.js |
| 4 | `debounce()` | modal.js, dropdown.js |
| 5 | `parseUrlParams()` | utils.js, api.js |

### 2. Haute complexite cyclomatique (3+ fonctions)

| Fonction | Fichier | Type de complexite |
|----------|---------|-------------------|
| `getStatusMessage()` | utils.js | Switch 15+ cases |
| `processUserData()` | utils.js | 10+ if/else imbriques |
| `checkComplexConditions()` | helpers.js | Multiples && et \|\| |
| `validateCompleteTask()` | validation.js | 5+ niveaux de nesting |
| `renderTasks()` | main.js | Multiples conditions |

### 3. Imports circulaires (2 cycles)

**Cycle 1:** utils.js ↔ helpers.js
```
utils.js → helpers.js → utils.js
```

**Cycle 2:** modal.js → dropdown.js → tabs.js → modal.js
```
modal.js → dropdown.js (closeAllDropdowns, initDropdown)
dropdown.js → tabs.js (setActiveTab, getActiveTab)
tabs.js → modal.js (closeAllModals, modalStack)
modal.js → dropdown.js (boucle)
```

### 4. Fonctions trop longues (100+ lignes)

| Fonction | Fichier | Lignes | Description |
|----------|---------|--------|-------------|
| `initializeApplication()` | utils.js | ~150 | Initialisation avec 10 etapes |
| `buildCompleteReport()` | helpers.js | ~120 | Construction de rapport |
| `processTasksComprehensively()` | main.js | ~100 | Traitement complexe |

### 5. Dependances externes redondantes

Dans `index.html`:
- lodash
- axios
- moment
- dayjs (redondant avec moment)
- jQuery

Imports non utilises dans les fichiers JS.

### 6. Call graph complexe

**Fonctions avec 10+ appels:**
- `processCompleteWorkflow()` dans utils.js (11 fonctions)
- `orchestrateTaskManagement()` dans main.js (12 fonctions)

**Chaine d'appels profonde:**
- `startDeepChain()` → A → B → C → D → E → F (6 niveaux)

### 7. Mauvaises pratiques

#### Variables globales
- utils.js: `window.GLOBAL_CONFIG`, `globalCounter`, `tempData`, `x`, `y`, `a`, `b`, `c`, `d`, `e`
- helpers.js: `helperCache`, `data1`, `data2`, `data3`, `temp`, `tmp`, `t`
- api.js: `apiCache`, `requestCount`, `lastRequest`, `r`, `s`, `v`
- validation.js: `validationErrors`, `isValid`, `q`, `w`, `z`
- modal.js: `modalStack`, `currentModal`, `modalCounter`, `m`, `n`, `o`
- dropdown.js: `openDropdowns`, `dropdownInstances`, `selectedValues`, `dd`, `dr`, `dv`
- tabs.js: `activeTab`, `tabHistory`, `tabInstances`, `tb`, `tc`, `ti`
- main.js: `tasks`, `currentFilter`, `searchQuery`, `x`, `y`, `z`, `temp`, `data`, etc.

#### Callback hell
- `processAsyncOperations()` dans helpers.js (7 niveaux de callbacks)

#### Fonctions avec 8+ parametres
- `processUserData()` - 8 params
- `initializeApplication()` - 10 params
- `buildCompleteReport()` - 10 params
- `validateCompleteTask()` - 8 params
- `syncTasksWithServer()` - 8 params
- `processTasksComprehensively()` - 10 params

#### Noms de variables non descriptifs
- Variables d'une lettre: `x`, `y`, `z`, `a`, `b`, `c`, `d`, `e`, `m`, `n`, `o`, `q`, `w`, `r`, `s`, `v`, `t`
- Variables generiques: `temp`, `tmp`, `data`, `data1`, `data2`, `data3`, `result`, `value`, `item`, `index`, `count`

## Resultats attendus de l'analyseur

Quand vous analysez ce projet, vous devriez voir:

| Metrique | Valeur attendue |
|----------|-----------------|
| Duplicates | 5+ blocs detectes |
| Cycles d'imports | 2+ cycles |
| Complexite moyenne | > 10 |
| Fonctions longues | 3+ |
| Variables globales | 40+ |
| Fonctions > 8 params | 6+ |

## Application fonctionnelle

Malgre les problemes de code, l'application est fonctionnelle et propose:

- Ajouter/supprimer/modifier des taches
- Filtrer par statut (toutes, actives, completees)
- Filtrer par categorie et priorite
- Recherche de taches
- Modal de confirmation pour suppression
- Dropdown pour selection de categorie
- Tabs pour navigation entre vues
- API simulee (mock)
- Validation des formulaires

## Utilisation

Ouvrir `index.html` dans un navigateur pour voir l'application en action.

## Objectif

Ce projet est destine uniquement aux tests d'analyseurs statiques de code. Ne pas utiliser comme reference pour de bonnes pratiques de developpement!
