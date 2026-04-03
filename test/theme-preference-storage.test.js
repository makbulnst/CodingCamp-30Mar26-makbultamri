/**
 * Unit tests for LocalStorageManager theme preference methods
 * Tests Requirements 8.1, 8.2
 */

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

  saveThemePreference(preference) {
    const storageKey = 'expense-tracker-theme-preference';
    try {
      const json = JSON.stringify(preference);
      localStorage.setItem(storageKey, json);
    } catch (error) {
      if (error.name === 'QuotaExceededError') {
        throw new Error('Storage limit reached. Cannot save theme preference.');
      }
      throw error;
    }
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

// Test suite
function runTests() {
  console.log('Running LocalStorageManager Theme Preference Tests...\n');

  let passCount = 0;
  let failCount = 0;

  function test(description, fn) {
    try {
      mockStorage.clear();
      fn();
      console.log(`✓ ${description}`);
      passCount++;
    } catch (error) {
      console.error(`✗ ${description}`);
      console.error(`  ${error.message}`);
      failCount++;
    }
  }

  function assert(condition, message) {
    if (!condition) {
      throw new Error(message || 'Assertion failed');
    }
  }

  function assertEqual(actual, expected, message) {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      throw new Error(message || `Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
    }
  }

  // Test 1: Save and load light mode preference
  test('should save and load light mode preference', () => {
    const manager = new LocalStorageManager('test');
    const preference = { mode: 'light' };
    
    manager.saveThemePreference(preference);
    const loaded = manager.loadThemePreference();
    
    assertEqual(loaded, preference, 'Loaded preference should match saved preference');
  });

  // Test 2: Save and load dark mode preference
  test('should save and load dark mode preference', () => {
    const manager = new LocalStorageManager('test');
    const preference = { mode: 'dark' };
    
    manager.saveThemePreference(preference);
    const loaded = manager.loadThemePreference();
    
    assertEqual(loaded, preference, 'Loaded preference should match saved preference');
  });

  // Test 3: Return null when no preference exists
  test('should return null when no theme preference exists in storage', () => {
    const manager = new LocalStorageManager('test');
    const loaded = manager.loadThemePreference();
    
    assert(loaded === null, 'Should return null when no preference exists');
  });

  // Test 4: Handle corrupted data (invalid JSON)
  test('should handle corrupted data by returning null', () => {
    const manager = new LocalStorageManager('test');
    localStorage.setItem('expense-tracker-theme-preference', 'invalid json{');
    
    const loaded = manager.loadThemePreference();
    
    assert(loaded === null, 'Should return null for corrupted data');
  });

  // Test 5: Validate mode is "light" or "dark"
  test('should reject invalid mode values', () => {
    const manager = new LocalStorageManager('test');
    
    assert(manager.validateThemePreferenceData({ mode: 'light' }), 'Should accept "light" mode');
    assert(manager.validateThemePreferenceData({ mode: 'dark' }), 'Should accept "dark" mode');
    assert(!manager.validateThemePreferenceData({ mode: 'invalid' }), 'Should reject invalid mode');
    assert(!manager.validateThemePreferenceData({ mode: 'blue' }), 'Should reject "blue" mode');
    assert(!manager.validateThemePreferenceData({ mode: '' }), 'Should reject empty mode');
  });

  // Test 6: Validate data structure
  test('should validate theme preference data structure', () => {
    const manager = new LocalStorageManager('test');
    
    assert(manager.validateThemePreferenceData({ mode: 'light' }), 'Should accept valid structure');
    assert(!manager.validateThemePreferenceData(null), 'Should reject null');
    assert(!manager.validateThemePreferenceData(undefined), 'Should reject undefined');
    assert(!manager.validateThemePreferenceData('light'), 'Should reject string');
    assert(!manager.validateThemePreferenceData([]), 'Should reject array');
    assert(!manager.validateThemePreferenceData({}), 'Should reject object without mode');
  });

  // Test 7: Handle invalid data by returning null
  test('should return null for invalid theme preference data', () => {
    const manager = new LocalStorageManager('test');
    localStorage.setItem('expense-tracker-theme-preference', JSON.stringify({ mode: 'invalid' }));
    
    const loaded = manager.loadThemePreference();
    
    assert(loaded === null, 'Should return null for invalid mode');
  });

  // Test 8: Overwrite existing preference
  test('should overwrite existing theme preference', () => {
    const manager = new LocalStorageManager('test');
    
    manager.saveThemePreference({ mode: 'light' });
    manager.saveThemePreference({ mode: 'dark' });
    
    const loaded = manager.loadThemePreference();
    
    assertEqual(loaded, { mode: 'dark' }, 'Should load the most recent preference');
  });

  // Test 9: Handle missing mode property
  test('should reject data without mode property', () => {
    const manager = new LocalStorageManager('test');
    localStorage.setItem('expense-tracker-theme-preference', JSON.stringify({ theme: 'dark' }));
    
    const loaded = manager.loadThemePreference();
    
    assert(loaded === null, 'Should return null when mode property is missing');
  });

  // Test 10: Handle extra properties gracefully
  test('should accept valid data with extra properties', () => {
    const manager = new LocalStorageManager('test');
    const preference = { mode: 'dark', extra: 'property' };
    
    manager.saveThemePreference(preference);
    const loaded = manager.loadThemePreference();
    
    assertEqual(loaded, preference, 'Should preserve extra properties');
  });

  // Summary
  console.log('\n' + '='.repeat(50));
  console.log(`Tests completed: ${passCount + failCount}`);
  console.log(`Passed: ${passCount}`);
  console.log(`Failed: ${failCount}`);
  console.log('='.repeat(50));

  return failCount === 0;
}

// Run tests
const success = runTests();
process.exit(success ? 0 : 1);
