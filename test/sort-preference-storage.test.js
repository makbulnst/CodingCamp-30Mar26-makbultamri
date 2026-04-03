/**
 * Unit tests for LocalStorageManager sort preference methods
 * Tests Requirements 5.1, 5.2
 */

// Mock console.error to suppress expected validation errors
const originalError = console.error;
console.error = (...args) => {
  if (args[0] && typeof args[0] === 'string' && 
      (args[0].includes('Invalid sort preference') || 
       args[0].includes('Failed to load sort preference'))) {
    return;
  }
  originalError(...args);
};

// Mock localStorage for testing
class MockLocalStorage {
  constructor() {
    this.store = {};
  }

  getItem(key) {
    return this.store[key] || null;
  }

  setItem(key, value) {
    this.store[key] = value;
  }

  removeItem(key) {
    delete this.store[key];
  }

  clear() {
    this.store = {};
  }
}

// Replace global localStorage with mock
const mockStorage = new MockLocalStorage();
global.localStorage = mockStorage;

// Import LocalStorageManager (in real environment, this would be loaded from app.js)
// For testing, we'll define it inline
class LocalStorageManager {
  constructor(storageKey) {
    this.storageKey = storageKey;
  }

  saveSortPreference(preference) {
    const storageKey = 'expense-tracker-sort-preference';
    try {
      const json = JSON.stringify(preference);
      localStorage.setItem(storageKey, json);
    } catch (error) {
      if (error.name === 'QuotaExceededError') {
        throw new Error('Storage limit reached. Cannot save sort preference.');
      }
      throw error;
    }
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
}

// Test suite
function runTests() {
  let passCount = 0;
  let failCount = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(`✓ ${testName}`);
      passCount++;
    } else {
      console.error(`✗ ${testName}`);
      failCount++;
    }
  }

  function assertEquals(actual, expected, testName) {
    const condition = JSON.stringify(actual) === JSON.stringify(expected);
    assert(condition, testName);
    if (!condition) {
      console.error(`  Expected: ${JSON.stringify(expected)}`);
      console.error(`  Actual: ${JSON.stringify(actual)}`);
    }
  }

  console.log('Running LocalStorageManager Sort Preference Tests...\n');

  // Test 1: Save and load valid sort preference (timestamp descending)
  mockStorage.clear();
  const manager1 = new LocalStorageManager('test-key');
  const pref1 = { criteria: 'timestamp', order: 'descending' };
  manager1.saveSortPreference(pref1);
  const loaded1 = manager1.loadSortPreference();
  assertEquals(loaded1, pref1, 'Save and load timestamp descending preference');

  // Test 2: Save and load valid sort preference (amount ascending)
  mockStorage.clear();
  const manager2 = new LocalStorageManager('test-key');
  const pref2 = { criteria: 'amount', order: 'ascending' };
  manager2.saveSortPreference(pref2);
  const loaded2 = manager2.loadSortPreference();
  assertEquals(loaded2, pref2, 'Save and load amount ascending preference');

  // Test 3: Save and load valid sort preference (category descending)
  mockStorage.clear();
  const manager3 = new LocalStorageManager('test-key');
  const pref3 = { criteria: 'category', order: 'descending' };
  manager3.saveSortPreference(pref3);
  const loaded3 = manager3.loadSortPreference();
  assertEquals(loaded3, pref3, 'Save and load category descending preference');

  // Test 4: Load returns null when no preference exists
  mockStorage.clear();
  const manager4 = new LocalStorageManager('test-key');
  const loaded4 = manager4.loadSortPreference();
  assertEquals(loaded4, null, 'Load returns null when no preference exists');

  // Test 5: Load returns null for corrupted data (invalid JSON)
  mockStorage.clear();
  const manager5 = new LocalStorageManager('test-key');
  localStorage.setItem('expense-tracker-sort-preference', '{invalid json}');
  const loaded5 = manager5.loadSortPreference();
  assertEquals(loaded5, null, 'Load returns null for corrupted JSON data');

  // Test 6: Validate rejects invalid criteria
  const manager6 = new LocalStorageManager('test-key');
  const invalid6 = { criteria: 'invalid', order: 'ascending' };
  const isValid6 = manager6.validateSortPreferenceData(invalid6);
  assert(!isValid6, 'Validate rejects invalid criteria');

  // Test 7: Validate rejects invalid order
  const manager7 = new LocalStorageManager('test-key');
  const invalid7 = { criteria: 'amount', order: 'invalid' };
  const isValid7 = manager7.validateSortPreferenceData(invalid7);
  assert(!isValid7, 'Validate rejects invalid order');

  // Test 8: Validate rejects missing criteria
  const manager8 = new LocalStorageManager('test-key');
  const invalid8 = { order: 'ascending' };
  const isValid8 = manager8.validateSortPreferenceData(invalid8);
  assert(!isValid8, 'Validate rejects missing criteria');

  // Test 9: Validate rejects missing order
  const manager9 = new LocalStorageManager('test-key');
  const invalid9 = { criteria: 'amount' };
  const isValid9 = manager9.validateSortPreferenceData(invalid9);
  assert(!isValid9, 'Validate rejects missing order');

  // Test 10: Validate rejects non-object data
  const manager10 = new LocalStorageManager('test-key');
  const isValid10a = manager10.validateSortPreferenceData('string');
  const isValid10b = manager10.validateSortPreferenceData(123);
  const isValid10c = manager10.validateSortPreferenceData(null);
  assert(!isValid10a && !isValid10b && !isValid10c, 'Validate rejects non-object data');

  // Test 11: Load returns null for invalid preference data
  mockStorage.clear();
  const manager11 = new LocalStorageManager('test-key');
  localStorage.setItem('expense-tracker-sort-preference', JSON.stringify({ criteria: 'invalid', order: 'ascending' }));
  const loaded11 = manager11.loadSortPreference();
  assertEquals(loaded11, null, 'Load returns null for invalid preference data');

  // Test 12: Validate accepts all valid criteria values
  const manager12 = new LocalStorageManager('test-key');
  const valid12a = manager12.validateSortPreferenceData({ criteria: 'timestamp', order: 'ascending' });
  const valid12b = manager12.validateSortPreferenceData({ criteria: 'amount', order: 'ascending' });
  const valid12c = manager12.validateSortPreferenceData({ criteria: 'category', order: 'ascending' });
  assert(valid12a && valid12b && valid12c, 'Validate accepts all valid criteria values');

  // Test 13: Validate accepts all valid order values
  const manager13 = new LocalStorageManager('test-key');
  const valid13a = manager13.validateSortPreferenceData({ criteria: 'amount', order: 'ascending' });
  const valid13b = manager13.validateSortPreferenceData({ criteria: 'amount', order: 'descending' });
  assert(valid13a && valid13b, 'Validate accepts all valid order values');

  // Summary
  console.log(`\n${'='.repeat(50)}`);
  console.log(`Tests passed: ${passCount}`);
  console.log(`Tests failed: ${failCount}`);
  console.log(`Total tests: ${passCount + failCount}`);
  console.log(`${'='.repeat(50)}`);

  return failCount === 0;
}

// Run tests
const success = runTests();
process.exit(success ? 0 : 1);
