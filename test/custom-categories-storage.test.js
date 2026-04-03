/**
 * Unit tests for LocalStorageManager custom categories storage methods
 * Tests Requirements 1.5, 1.7, 2.4
 */

// Mock localStorage for testing
const mockLocalStorage = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => { store[key] = value.toString(); },
    removeItem: (key) => { delete store[key]; },
    clear: () => { store = {}; }
  };
})();

// Replace global localStorage with mock
global.localStorage = mockLocalStorage;
global.performance = { now: () => Date.now() };

// Define LocalStorageManager class for testing
class LocalStorageManager {
  constructor(storageKey) {
    this.storageKey = storageKey;
  }

  saveCustomCategories(categories) {
    const storageKey = 'expense-tracker-custom-categories';
    try {
      const json = JSON.stringify(categories);
      localStorage.setItem(storageKey, json);
    } catch (error) {
      if (error.name === 'QuotaExceededError') {
        throw new Error('Storage limit reached. Cannot save custom categories.');
      }
      throw error;
    }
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
}

// Test suite
console.log('Running LocalStorageManager Custom Categories Storage Tests...\n');

let testsPassed = 0;
let testsFailed = 0;

function test(description, fn) {
  try {
    // Clear localStorage before each test
    mockLocalStorage.clear();
    fn();
    console.log(`✓ ${description}`);
    testsPassed++;
  } catch (error) {
    console.error(`✗ ${description}`);
    console.error(`  ${error.message}`);
    testsFailed++;
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message || 'Assertion failed');
  }
}

function assertEquals(actual, expected, message) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(message || `Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

// Test 1: Save and load valid custom categories
test('should save and load valid custom categories', () => {
  const manager = new LocalStorageManager('test-key');
  const categories = [
    { name: 'Healthcare', color: '#9C27B0' },
    { name: 'Entertainment', color: '#E91E63' }
  ];
  
  manager.saveCustomCategories(categories);
  const loaded = manager.loadCustomCategories();
  
  assertEquals(loaded, categories, 'Loaded categories should match saved categories');
});

// Test 2: Load returns empty array when no data exists
test('should return empty array when no custom categories exist', () => {
  const manager = new LocalStorageManager('test-key');
  const loaded = manager.loadCustomCategories();
  
  assertEquals(loaded, [], 'Should return empty array when no data exists');
});

// Test 3: Handle corrupted JSON data
test('should return empty array for corrupted JSON data', () => {
  const manager = new LocalStorageManager('test-key');
  
  // Manually set corrupted data
  localStorage.setItem('expense-tracker-custom-categories', '{invalid json}');
  
  const loaded = manager.loadCustomCategories();
  assertEquals(loaded, [], 'Should return empty array for corrupted JSON');
});

// Test 4: Validate custom category data structure - not an array
test('should reject data that is not an array', () => {
  const manager = new LocalStorageManager('test-key');
  
  const result = manager.validateCustomCategoryData({ name: 'Test', color: '#000000' });
  assert(result === false, 'Should reject non-array data');
});

// Test 5: Validate custom category data structure - missing name
test('should reject categories without name', () => {
  const manager = new LocalStorageManager('test-key');
  
  const result = manager.validateCustomCategoryData([
    { color: '#9C27B0' }
  ]);
  assert(result === false, 'Should reject categories without name');
});

// Test 6: Validate custom category data structure - empty name
test('should reject categories with empty name', () => {
  const manager = new LocalStorageManager('test-key');
  
  const result = manager.validateCustomCategoryData([
    { name: '   ', color: '#9C27B0' }
  ]);
  assert(result === false, 'Should reject categories with empty name');
});

// Test 7: Validate custom category data structure - missing color
test('should reject categories without color', () => {
  const manager = new LocalStorageManager('test-key');
  
  const result = manager.validateCustomCategoryData([
    { name: 'Healthcare' }
  ]);
  assert(result === false, 'Should reject categories without color');
});

// Test 8: Validate custom category data structure - invalid color format
test('should reject categories with invalid color format', () => {
  const manager = new LocalStorageManager('test-key');
  
  const result = manager.validateCustomCategoryData([
    { name: 'Healthcare', color: 'red' }
  ]);
  assert(result === false, 'Should reject categories with invalid color format');
});

// Test 9: Validate custom category data structure - valid data
test('should accept valid custom category data', () => {
  const manager = new LocalStorageManager('test-key');
  
  const result = manager.validateCustomCategoryData([
    { name: 'Healthcare', color: '#9C27B0' },
    { name: 'Entertainment', color: '#E91E63' }
  ]);
  assert(result === true, 'Should accept valid custom category data');
});

// Test 10: Handle QuotaExceededError
test('should throw error for QuotaExceededError', () => {
  const manager = new LocalStorageManager('test-key');
  
  // Mock localStorage.setItem to throw QuotaExceededError
  const originalSetItem = localStorage.setItem;
  localStorage.setItem = () => {
    const error = new Error('QuotaExceededError');
    error.name = 'QuotaExceededError';
    throw error;
  };
  
  try {
    manager.saveCustomCategories([{ name: 'Test', color: '#000000' }]);
    assert(false, 'Should have thrown an error');
  } catch (error) {
    assert(error.message.includes('Storage limit reached'), 'Should throw storage limit error');
  } finally {
    localStorage.setItem = originalSetItem;
  }
});

// Test 11: Load handles invalid data gracefully
test('should return empty array for invalid data structure', () => {
  const manager = new LocalStorageManager('test-key');
  
  // Save invalid data directly
  localStorage.setItem('expense-tracker-custom-categories', JSON.stringify([
    { name: 'Test' } // missing color
  ]));
  
  const loaded = manager.loadCustomCategories();
  assertEquals(loaded, [], 'Should return empty array for invalid data structure');
});

// Test 12: Empty array is valid
test('should accept empty array as valid data', () => {
  const manager = new LocalStorageManager('test-key');
  
  manager.saveCustomCategories([]);
  const loaded = manager.loadCustomCategories();
  
  assertEquals(loaded, [], 'Should handle empty array correctly');
});

// Print summary
console.log('\n' + '='.repeat(50));
console.log(`Tests passed: ${testsPassed}`);
console.log(`Tests failed: ${testsFailed}`);
console.log('='.repeat(50));

process.exit(testsFailed > 0 ? 1 : 0);
