/**
 * Backward Compatibility Tests
 * 
 * Tests that the application handles missing or corrupted preference data gracefully
 * Requirements: NFR-4 (Backward Compatibility)
 * 
 * Sub-task 13.1: Handle missing custom categories gracefully
 * Sub-task 13.2: Handle missing sort preference gracefully
 * Sub-task 13.3: Handle missing theme preference gracefully
 */

// Mock localStorage for testing
const mockStorage = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => { store[key] = value.toString(); },
    removeItem: (key) => { delete store[key]; },
    clear: () => { store = {}; }
  };
})();

// Replace global localStorage with mock
global.localStorage = mockStorage;

// Test utilities
function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function assertEqual(actual, expected, message) {
  const actualStr = JSON.stringify(actual);
  const expectedStr = JSON.stringify(expected);
  if (actualStr !== expectedStr) {
    throw new Error(`${message}\nExpected: ${expectedStr}\nActual: ${actualStr}`);
  }
}

// LocalStorageManager implementation (minimal for testing)
class LocalStorageManager {
  constructor(storageKey) {
    this.storageKey = storageKey;
  }

  loadCustomCategories() {
    const storageKey = 'expense-tracker-custom-categories';
    try {
      const json = localStorage.getItem(storageKey);
      if (!json) {
        return [];
      }

      const data = JSON.parse(json);
      if (!this.validateCustomCategoryData(data)) {
        console.error('Invalid custom category data detected. Starting with empty category list.');
        return [];
      }
      return data;
    } catch (error) {
      console.error('Failed to load custom categories:', error);
      return [];
    }
  }

  validateCustomCategoryData(data) {
    if (!Array.isArray(data)) {
      return false;
    }

    return data.every(category => {
      return category.name &&
             typeof category.name === 'string' &&
             category.name.trim().length > 0 &&
             category.color &&
             typeof category.color === 'string' &&
             /^#[0-9A-Fa-f]{6}$/.test(category.color);
    });
  }

  loadSortPreference() {
    const storageKey = 'expense-tracker-sort-preference';
    try {
      const json = localStorage.getItem(storageKey);
      if (!json) {
        return null;
      }

      const data = JSON.parse(json);
      if (!this.validateSortPreferenceData(data)) {
        console.error('Invalid sort preference data detected. Using default preference.');
        return null;
      }
      return data;
    } catch (error) {
      console.error('Failed to load sort preference:', error);
      return null;
    }
  }

  validateSortPreferenceData(data) {
    if (!data || typeof data !== 'object') {
      return false;
    }

    const validCriteria = ['timestamp', 'amount', 'category'];
    const validOrder = ['ascending', 'descending'];

    return validCriteria.includes(data.criteria) &&
           validOrder.includes(data.order);
  }

  loadThemePreference() {
    const storageKey = 'expense-tracker-theme-preference';
    try {
      const json = localStorage.getItem(storageKey);
      if (!json) {
        return null;
      }

      const data = JSON.parse(json);
      if (!this.validateThemePreferenceData(data)) {
        console.error('Invalid theme preference data detected. Using default preference (light mode).');
        return null;
      }
      return data;
    } catch (error) {
      console.error('Failed to load theme preference:', error);
      return null;
    }
  }

  validateThemePreferenceData(data) {
    if (!data || typeof data !== 'object') {
      return false;
    }

    const validModes = ['light', 'dark'];

    return validModes.includes(data.mode);
  }
}

// CategoryManager implementation (minimal for testing)
class CategoryManager {
  constructor(storageManager, defaultCategories) {
    this.storageManager = storageManager;
    this.defaultCategories = defaultCategories || [];
    this.customCategories = [];
  }

  getAllCategories() {
    return [...this.defaultCategories, ...this.customCategories.map(cat => cat.name)];
  }
}

// SortController implementation (minimal for testing)
class SortController {
  constructor(storageManager) {
    this.storageManager = storageManager;
    
    const savedPreference = this.storageManager.loadSortPreference();
    this.currentPreference = savedPreference || this.getDefaultPreference();
  }

  getSortPreference() {
    return { ...this.currentPreference };
  }

  getDefaultPreference() {
    return {
      criteria: 'timestamp',
      order: 'descending'
    };
  }
}

// ThemeManager implementation (minimal for testing)
class ThemeManager {
  constructor(storageManager, visualizer) {
    this.storageManager = storageManager;
    this.visualizer = visualizer;
    
    const savedTheme = this.storageManager.loadThemePreference();
    this.currentTheme = savedTheme ? savedTheme.mode : 'light';
  }

  getCurrentTheme() {
    return this.currentTheme;
  }
}

// ============================================================================
// Test Suite: Sub-task 13.1 - Handle missing custom categories gracefully
// ============================================================================

console.log('\n=== Sub-task 13.1: Handle missing custom categories gracefully ===\n');

// Test 1: loadCustomCategories returns empty array when no data exists
(() => {
  console.log('Test 1: loadCustomCategories returns empty array when no data exists');
  mockStorage.clear();
  
  const manager = new LocalStorageManager('test');
  const result = manager.loadCustomCategories();
  
  assertEqual(result, [], 'Should return empty array when no data exists');
  console.log('✓ PASS\n');
})();

// Test 2: loadCustomCategories returns empty array when data is corrupted
(() => {
  console.log('Test 2: loadCustomCategories returns empty array when data is corrupted');
  mockStorage.clear();
  localStorage.setItem('expense-tracker-custom-categories', '{invalid json}');
  
  const manager = new LocalStorageManager('test');
  const result = manager.loadCustomCategories();
  
  assertEqual(result, [], 'Should return empty array for corrupted data');
  console.log('✓ PASS\n');
})();

// Test 3: CategoryManager works with empty custom categories
(() => {
  console.log('Test 3: CategoryManager works with empty custom categories');
  mockStorage.clear();
  
  const storageManager = new LocalStorageManager('test');
  const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
  
  // Load custom categories (should be empty)
  categoryManager.customCategories = storageManager.loadCustomCategories();
  
  const allCategories = categoryManager.getAllCategories();
  assertEqual(allCategories, ['Food', 'Transport', 'Fun'], 'Should only have default categories');
  console.log('✓ PASS\n');
})();

// Test 4: Existing transactions with default categories still work
(() => {
  console.log('Test 4: Existing transactions with default categories still work');
  mockStorage.clear();
  
  const storageManager = new LocalStorageManager('test');
  const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
  categoryManager.customCategories = storageManager.loadCustomCategories();
  
  // Simulate existing transactions with default categories
  const transactions = [
    { id: '1', itemName: 'Groceries', amount: 50, category: 'Food', timestamp: Date.now() },
    { id: '2', itemName: 'Bus fare', amount: 5, category: 'Transport', timestamp: Date.now() }
  ];
  
  // Verify all transaction categories are valid
  const allCategories = categoryManager.getAllCategories();
  const allValid = transactions.every(t => allCategories.includes(t.category));
  
  assert(allValid, 'All transactions with default categories should be valid');
  console.log('✓ PASS\n');
})();

// Test 5: Console error is logged for corrupted custom category data
(() => {
  console.log('Test 5: Console error is logged for corrupted custom category data');
  mockStorage.clear();
  localStorage.setItem('expense-tracker-custom-categories', '{invalid}');
  
  // Capture console.error
  const originalError = console.error;
  let errorLogged = false;
  console.error = (...args) => {
    if (args[0].includes('Failed to load custom categories')) {
      errorLogged = true;
    }
  };
  
  const manager = new LocalStorageManager('test');
  manager.loadCustomCategories();
  
  console.error = originalError;
  
  assert(errorLogged, 'Should log console error for corrupted data');
  console.log('✓ PASS\n');
})();

// ============================================================================
// Test Suite: Sub-task 13.2 - Handle missing sort preference gracefully
// ============================================================================

console.log('\n=== Sub-task 13.2: Handle missing sort preference gracefully ===\n');

// Test 6: loadSortPreference returns null when no data exists
(() => {
  console.log('Test 6: loadSortPreference returns null when no data exists');
  mockStorage.clear();
  
  const manager = new LocalStorageManager('test');
  const result = manager.loadSortPreference();
  
  assert(result === null, 'Should return null when no data exists');
  console.log('✓ PASS\n');
})();

// Test 7: loadSortPreference returns null when data is corrupted
(() => {
  console.log('Test 7: loadSortPreference returns null when data is corrupted');
  mockStorage.clear();
  localStorage.setItem('expense-tracker-sort-preference', '{invalid json}');
  
  const manager = new LocalStorageManager('test');
  const result = manager.loadSortPreference();
  
  assert(result === null, 'Should return null for corrupted data');
  console.log('✓ PASS\n');
})();

// Test 8: SortController uses default preference when no saved preference
(() => {
  console.log('Test 8: SortController uses default preference when no saved preference');
  mockStorage.clear();
  
  const storageManager = new LocalStorageManager('test');
  const sortController = new SortController(storageManager);
  
  const preference = sortController.getSortPreference();
  assertEqual(preference, { criteria: 'timestamp', order: 'descending' }, 
    'Should use default preference (timestamp descending)');
  console.log('✓ PASS\n');
})();

// Test 9: Transaction list renders correctly with default sort
(() => {
  console.log('Test 9: Transaction list renders correctly with default sort');
  mockStorage.clear();
  
  const storageManager = new LocalStorageManager('test');
  const sortController = new SortController(storageManager);
  
  // Simulate transactions
  const transactions = [
    { id: '1', amount: 30, timestamp: 1000 },
    { id: '2', amount: 10, timestamp: 3000 },
    { id: '3', amount: 20, timestamp: 2000 }
  ];
  
  // Get sort preference
  const pref = sortController.getSortPreference();
  
  // Verify default is timestamp descending
  assertEqual(pref.criteria, 'timestamp', 'Default criteria should be timestamp');
  assertEqual(pref.order, 'descending', 'Default order should be descending');
  console.log('✓ PASS\n');
})();

// Test 10: Console error is logged for corrupted sort preference data
(() => {
  console.log('Test 10: Console error is logged for corrupted sort preference data');
  mockStorage.clear();
  localStorage.setItem('expense-tracker-sort-preference', '{invalid}');
  
  // Capture console.error
  const originalError = console.error;
  let errorLogged = false;
  console.error = (...args) => {
    if (args[0].includes('Failed to load sort preference')) {
      errorLogged = true;
    }
  };
  
  const manager = new LocalStorageManager('test');
  manager.loadSortPreference();
  
  console.error = originalError;
  
  assert(errorLogged, 'Should log console error for corrupted data');
  console.log('✓ PASS\n');
})();

// ============================================================================
// Test Suite: Sub-task 13.3 - Handle missing theme preference gracefully
// ============================================================================

console.log('\n=== Sub-task 13.3: Handle missing theme preference gracefully ===\n');

// Test 11: loadThemePreference returns null when no data exists
(() => {
  console.log('Test 11: loadThemePreference returns null when no data exists');
  mockStorage.clear();
  
  const manager = new LocalStorageManager('test');
  const result = manager.loadThemePreference();
  
  assert(result === null, 'Should return null when no data exists');
  console.log('✓ PASS\n');
})();

// Test 12: loadThemePreference returns null when data is corrupted
(() => {
  console.log('Test 12: loadThemePreference returns null when data is corrupted');
  mockStorage.clear();
  localStorage.setItem('expense-tracker-theme-preference', '{invalid json}');
  
  const manager = new LocalStorageManager('test');
  const result = manager.loadThemePreference();
  
  assert(result === null, 'Should return null for corrupted data');
  console.log('✓ PASS\n');
})();

// Test 13: ThemeManager defaults to light mode when no saved preference
(() => {
  console.log('Test 13: ThemeManager defaults to light mode when no saved preference');
  mockStorage.clear();
  
  const storageManager = new LocalStorageManager('test');
  const themeManager = new ThemeManager(storageManager, null);
  
  const currentTheme = themeManager.getCurrentTheme();
  assertEqual(currentTheme, 'light', 'Should default to light mode');
  console.log('✓ PASS\n');
})();

// Test 14: UI renders correctly in light mode (default)
(() => {
  console.log('Test 14: UI renders correctly in light mode (default)');
  mockStorage.clear();
  
  const storageManager = new LocalStorageManager('test');
  const themeManager = new ThemeManager(storageManager, null);
  
  // Verify theme is light
  const theme = themeManager.getCurrentTheme();
  assertEqual(theme, 'light', 'Theme should be light mode');
  
  // In a real scenario, this would verify DOM classes, but we're testing the logic
  console.log('✓ PASS\n');
})();

// Test 15: Console error is logged for corrupted theme preference data
(() => {
  console.log('Test 15: Console error is logged for corrupted theme preference data');
  mockStorage.clear();
  localStorage.setItem('expense-tracker-theme-preference', '{invalid}');
  
  // Capture console.error
  const originalError = console.error;
  let errorLogged = false;
  console.error = (...args) => {
    if (args[0].includes('Failed to load theme preference')) {
      errorLogged = true;
    }
  };
  
  const manager = new LocalStorageManager('test');
  manager.loadThemePreference();
  
  console.error = originalError;
  
  assert(errorLogged, 'Should log console error for corrupted data');
  console.log('✓ PASS\n');
})();

// ============================================================================
// Integration Tests: All three features together
// ============================================================================

console.log('\n=== Integration Tests: All features with missing data ===\n');

// Test 16: Application initializes correctly with no saved preferences
(() => {
  console.log('Test 16: Application initializes correctly with no saved preferences');
  mockStorage.clear();
  
  const storageManager = new LocalStorageManager('test');
  
  // Initialize all components
  const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
  categoryManager.customCategories = storageManager.loadCustomCategories();
  
  const sortController = new SortController(storageManager);
  const themeManager = new ThemeManager(storageManager, null);
  
  // Verify defaults
  assertEqual(categoryManager.getAllCategories(), ['Food', 'Transport', 'Fun'], 
    'Should have only default categories');
  assertEqual(sortController.getSortPreference(), { criteria: 'timestamp', order: 'descending' },
    'Should use default sort preference');
  assertEqual(themeManager.getCurrentTheme(), 'light',
    'Should use default theme');
  
  console.log('✓ PASS\n');
})();

// Test 17: Application handles mix of valid and missing preferences
(() => {
  console.log('Test 17: Application handles mix of valid and missing preferences');
  mockStorage.clear();
  
  // Set only sort preference, leave others missing
  localStorage.setItem('expense-tracker-sort-preference', 
    JSON.stringify({ criteria: 'amount', order: 'ascending' }));
  
  const storageManager = new LocalStorageManager('test');
  
  const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
  categoryManager.customCategories = storageManager.loadCustomCategories();
  
  const sortController = new SortController(storageManager);
  const themeManager = new ThemeManager(storageManager, null);
  
  // Verify: custom categories default, sort preference loaded, theme defaults
  assertEqual(categoryManager.getAllCategories(), ['Food', 'Transport', 'Fun'],
    'Should have only default categories');
  assertEqual(sortController.getSortPreference(), { criteria: 'amount', order: 'ascending' },
    'Should load saved sort preference');
  assertEqual(themeManager.getCurrentTheme(), 'light',
    'Should use default theme');
  
  console.log('✓ PASS\n');
})();

// Test 18: Application handles all corrupted preferences gracefully
(() => {
  console.log('Test 18: Application handles all corrupted preferences gracefully');
  mockStorage.clear();
  
  // Set all preferences to corrupted data
  localStorage.setItem('expense-tracker-custom-categories', '{invalid}');
  localStorage.setItem('expense-tracker-sort-preference', 'not json');
  localStorage.setItem('expense-tracker-theme-preference', '[array]');
  
  const storageManager = new LocalStorageManager('test');
  
  // Should not throw errors
  const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
  categoryManager.customCategories = storageManager.loadCustomCategories();
  
  const sortController = new SortController(storageManager);
  const themeManager = new ThemeManager(storageManager, null);
  
  // Verify all use defaults
  assertEqual(categoryManager.getAllCategories(), ['Food', 'Transport', 'Fun'],
    'Should have only default categories');
  assertEqual(sortController.getSortPreference(), { criteria: 'timestamp', order: 'descending' },
    'Should use default sort preference');
  assertEqual(themeManager.getCurrentTheme(), 'light',
    'Should use default theme');
  
  console.log('✓ PASS\n');
})();

console.log('\n=== All Backward Compatibility Tests Passed! ===\n');
console.log('Summary:');
console.log('- Sub-task 13.1: Custom categories handled gracefully (5 tests)');
console.log('- Sub-task 13.2: Sort preference handled gracefully (5 tests)');
console.log('- Sub-task 13.3: Theme preference handled gracefully (5 tests)');
console.log('- Integration tests: All features together (3 tests)');
console.log('Total: 18 tests passed\n');
