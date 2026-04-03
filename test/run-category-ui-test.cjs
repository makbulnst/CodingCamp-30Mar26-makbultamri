/**
 * Test runner for Category Management UI
 * Verifies that the UI components are properly integrated
 */

// Mock browser environment
global.localStorage = {
  data: {},
  getItem(key) {
    return this.data[key] || null;
  },
  setItem(key, value) {
    this.data[key] = value;
  },
  removeItem(key) {
    delete this.data[key];
  },
  clear() {
    this.data = {};
  }
};

global.Chart = class {
  constructor() {
    this.data = { labels: [], datasets: [{ data: [], backgroundColor: [] }] };
  }
  update() {}
};

global.document = {
  getElementById: (id) => {
    const elements = {
      'category-name-input': { value: '', addEventListener: () => {} },
      'add-category-btn': { addEventListener: () => {} },
      'custom-category-list': { innerHTML: '', addEventListener: () => {} },
      'category-error-message': { textContent: '', style: { display: 'none' } },
      'category': { value: '', innerHTML: '', appendChild: () => {} },
      'spending-chart': { getContext: () => ({}) },
      'transaction-list': { innerHTML: '', addEventListener: () => {} },
      'total-balance': { textContent: '' },
      'transaction-form': { addEventListener: () => {} },
      'item-name': { value: '', focus: () => {} },
      'amount': { value: '' },
      'error-message': { textContent: '', style: { display: 'none' } }
    };
    return elements[id] || null;
  },
  createElement: () => ({ textContent: '', value: '' }),
  body: {
    classList: {
      add: () => {},
      remove: () => {}
    }
  },
  addEventListener: () => {}
};

global.performance = {
  now: () => Date.now()
};

// Keep console for test output
const originalConsole = console;

// Load the app.js file
const fs = require('fs');
const path = require('path');
const appJs = fs.readFileSync(path.resolve(__dirname, '../js/app.js'), 'utf8');

// Execute the code (without the DOMContentLoaded listener)
const codeWithoutListener = appJs.replace(/document\.addEventListener\('DOMContentLoaded'.*\);?/g, '');
eval(codeWithoutListener);

// Restore console
global.console = originalConsole;

console.log('✓ Category Management UI Test Suite');
console.log('');

// Test 1: CategoryManager exists and has required methods
console.log('Test 1: CategoryManager class exists');
try {
  const storageManager = new LocalStorageManager('test');
  const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
  
  if (typeof categoryManager.addCustomCategory === 'function' &&
      typeof categoryManager.deleteCustomCategory === 'function' &&
      typeof categoryManager.getCustomCategories === 'function' &&
      typeof categoryManager.getAllCategories === 'function') {
    console.log('  ✓ CategoryManager has all required methods');
  } else {
    console.log('  ✗ CategoryManager missing required methods');
  }
} catch (error) {
  console.log('  ✗ Error creating CategoryManager:', error.message);
}

// Test 2: renderCustomCategoryList function exists
console.log('');
console.log('Test 2: renderCustomCategoryList function exists');
if (typeof renderCustomCategoryList === 'function') {
  console.log('  ✓ renderCustomCategoryList function is defined');
} else {
  console.log('  ✗ renderCustomCategoryList function not found');
}

// Test 3: setupCategoryManagementUI function exists
console.log('');
console.log('Test 3: setupCategoryManagementUI function exists');
if (typeof setupCategoryManagementUI === 'function') {
  console.log('  ✓ setupCategoryManagementUI function is defined');
} else {
  console.log('  ✗ setupCategoryManagementUI function not found');
}

// Test 4: displayCategoryError and clearCategoryError functions exist
console.log('');
console.log('Test 4: Error handling functions exist');
if (typeof displayCategoryError === 'function' && typeof clearCategoryError === 'function') {
  console.log('  ✓ displayCategoryError and clearCategoryError functions are defined');
} else {
  console.log('  ✗ Error handling functions not found');
}

// Test 5: Add custom category functionality
console.log('');
console.log('Test 5: Add custom category functionality');
try {
  const storageManager = new LocalStorageManager('test');
  const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
  
  // Add a custom category
  const error = categoryManager.addCustomCategory('Healthcare');
  
  if (error === null) {
    const customCategories = categoryManager.getCustomCategories();
    if (customCategories.length === 1 && customCategories[0].name === 'Healthcare') {
      console.log('  ✓ Custom category added successfully');
      console.log('    - Category name: Healthcare');
      console.log('    - Category color:', customCategories[0].color);
    } else {
      console.log('  ✗ Custom category not added correctly');
    }
  } else {
    console.log('  ✗ Error adding custom category:', error.message);
  }
} catch (error) {
  console.log('  ✗ Exception during add category test:', error.message);
}

// Test 6: Duplicate category validation
console.log('');
console.log('Test 6: Duplicate category validation');
try {
  const storageManager = new LocalStorageManager('test');
  const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
  
  // Add a custom category
  categoryManager.addCustomCategory('Healthcare');
  
  // Try to add duplicate
  const error = categoryManager.addCustomCategory('Healthcare');
  
  if (error && error.message.includes('already exists')) {
    console.log('  ✓ Duplicate category validation works');
    console.log('    - Error message:', error.message);
  } else {
    console.log('  ✗ Duplicate category validation failed');
  }
} catch (error) {
  console.log('  ✗ Exception during duplicate validation test:', error.message);
}

// Test 7: Empty category name validation
console.log('');
console.log('Test 7: Empty category name validation');
try {
  const storageManager = new LocalStorageManager('test');
  const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
  
  // Try to add empty category
  const error = categoryManager.addCustomCategory('   ');
  
  if (error && error.message.includes('cannot be empty')) {
    console.log('  ✓ Empty category name validation works');
    console.log('    - Error message:', error.message);
  } else {
    console.log('  ✗ Empty category name validation failed');
  }
} catch (error) {
  console.log('  ✗ Exception during empty name validation test:', error.message);
}

// Test 8: Delete custom category functionality
console.log('');
console.log('Test 8: Delete custom category functionality');
try {
  const storageManager = new LocalStorageManager('test');
  const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
  
  // Add a custom category
  categoryManager.addCustomCategory('Healthcare');
  
  // Create a transaction with the custom category
  const transactions = [
    { id: '1', itemName: 'Doctor Visit', amount: 100, category: 'Healthcare', timestamp: Date.now() }
  ];
  
  // Delete the custom category
  const error = categoryManager.deleteCustomCategory('Healthcare', transactions);
  
  if (error === null) {
    const customCategories = categoryManager.getCustomCategories();
    if (customCategories.length === 0) {
      console.log('  ✓ Custom category deleted successfully');
      
      // Check if transaction was reassigned
      if (transactions[0].category === 'Food') {
        console.log('  ✓ Transaction reassigned to Food');
      } else {
        console.log('  ✗ Transaction not reassigned correctly');
      }
    } else {
      console.log('  ✗ Custom category not deleted');
    }
  } else {
    console.log('  ✗ Error deleting custom category:', error.message);
  }
} catch (error) {
  console.log('  ✗ Exception during delete category test:', error.message);
}

// Test 9: Cannot delete default category
console.log('');
console.log('Test 9: Cannot delete default category');
try {
  const storageManager = new LocalStorageManager('test');
  const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
  
  // Try to delete a default category
  const error = categoryManager.deleteCustomCategory('Food', []);
  
  if (error && error.message.includes('Default categories cannot be deleted')) {
    console.log('  ✓ Default category protection works');
    console.log('    - Error message:', error.message);
  } else {
    console.log('  ✗ Default category protection failed');
  }
} catch (error) {
  console.log('  ✗ Exception during default category protection test:', error.message);
}

console.log('');
console.log('All tests completed!');
console.log('');
console.log('To test the UI manually, open test/category-management-ui-manual.html in a browser');
