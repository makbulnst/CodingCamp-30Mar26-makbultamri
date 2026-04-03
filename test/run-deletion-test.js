/**
 * Node.js test runner for category deletion tests
 */

// Mock LocalStorageManager for testing
class MockStorageManager {
  constructor() {
    this.customCategories = [];
    this.transactions = [];
  }

  saveCustomCategories(categories) {
    this.customCategories = JSON.parse(JSON.stringify(categories));
  }

  saveTransactions(transactions) {
    this.transactions = JSON.parse(JSON.stringify(transactions));
  }

  loadCustomCategories() {
    return this.customCategories;
  }
}

// CategoryManager implementation (copied from app.js for Node.js testing)
class CategoryManager {
  constructor(storageManager, defaultCategories) {
    this.storageManager = storageManager;
    this.defaultCategories = defaultCategories || [];
    this.customCategories = [];
  }

  getAllCategories() {
    return [...this.defaultCategories, ...this.customCategories.map(cat => cat.name)];
  }

  getCustomCategories() {
    return this.customCategories;
  }

  isDefaultCategory(name) {
    return this.defaultCategories.includes(name);
  }

  addCustomCategory(name) {
    const trimmedName = name ? name.trim() : '';
    
    if (!trimmedName) {
      return { message: 'Category name cannot be empty' };
    }

    const allCategories = this.getAllCategories();
    const isDuplicate = allCategories.some(
      existingCategory => existingCategory.toLowerCase() === trimmedName.toLowerCase()
    );
    
    if (isDuplicate) {
      return { message: 'A category with this name already exists' };
    }

    const color = this.generateColor(trimmedName);

    const newCategory = {
      name: trimmedName,
      color: color
    };
    this.customCategories.push(newCategory);

    this.storageManager.saveCustomCategories(this.customCategories);

    return null;
  }

  deleteCustomCategory(name, transactions) {
    // Validate category is not a default category
    if (this.isDefaultCategory(name)) {
      return { message: 'Default categories cannot be deleted' };
    }

    // Find all transactions with this category
    const transactionsWithCategory = transactions.filter(
      transaction => transaction.category === name
    );

    // Reassign transactions to first default category ("Food")
    const firstDefaultCategory = this.defaultCategories[0];
    transactionsWithCategory.forEach(transaction => {
      transaction.category = firstDefaultCategory;
    });

    // Remove category from custom categories array
    this.customCategories = this.customCategories.filter(
      cat => cat.name !== name
    );

    // Call storageManager to persist updated custom categories
    this.storageManager.saveCustomCategories(this.customCategories);

    // Call storageManager to persist updated transactions
    this.storageManager.saveTransactions(transactions);

    return null;
  }

  generateColor(categoryName) {
    let hash = 0;
    for (let i = 0; i < categoryName.length; i++) {
      hash = categoryName.charCodeAt(i) + ((hash << 5) - hash);
      hash = hash & hash;
    }
    
    const hue = Math.abs(hash % 360);
    
    const avoidRanges = [
      [110, 130],
      [200, 220],
      [20, 40]
    ];
    
    let adjustedHue = hue;
    for (const [min, max] of avoidRanges) {
      if (adjustedHue >= min && adjustedHue <= max) {
        adjustedHue = (adjustedHue + 40) % 360;
      }
    }
    
    const saturation = 65;
    const lightness = 50;
    
    return this.hslToHex(adjustedHue, saturation, lightness);
  }

  hslToHex(h, s, l) {
    s /= 100;
    l /= 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    
    if (h >= 0 && h < 60) { r = c; g = x; b = 0; }
    else if (h >= 60 && h < 120) { r = x; g = c; b = 0; }
    else if (h >= 120 && h < 180) { r = 0; g = c; b = x; }
    else if (h >= 180 && h < 240) { r = 0; g = x; b = c; }
    else if (h >= 240 && h < 300) { r = x; g = 0; b = c; }
    else if (h >= 300 && h < 360) { r = c; g = 0; b = x; }
    
    const toHex = (val) => {
      const hex = Math.round((val + m) * 255).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    };
    
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }
}

// Test Suite
function runCategoryDeletionTests() {
  console.log('=== Category Deletion Tests ===\n');

  let testsPassed = 0;
  let testsFailed = 0;

  // Test 1: Delete custom category with no transactions
  try {
    const storageManager = new MockStorageManager();
    const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
    
    categoryManager.addCustomCategory('Healthcare');
    const result = categoryManager.deleteCustomCategory('Healthcare', []);
    
    if (result === null && categoryManager.getCustomCategories().length === 0) {
      console.log('✓ Test 1 PASSED: Delete custom category with no transactions');
      testsPassed++;
    } else {
      console.log('✗ Test 1 FAILED: Expected null result and empty custom categories');
      testsFailed++;
    }
  } catch (error) {
    console.log('✗ Test 1 FAILED:', error.message);
    testsFailed++;
  }

  // Test 2: Prevent deletion of default category
  try {
    const storageManager = new MockStorageManager();
    const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
    
    const result = categoryManager.deleteCustomCategory('Food', []);
    
    if (result && result.message === 'Default categories cannot be deleted') {
      console.log('✓ Test 2 PASSED: Prevent deletion of default category');
      testsPassed++;
    } else {
      console.log('✗ Test 2 FAILED: Expected error message for default category deletion');
      testsFailed++;
    }
  } catch (error) {
    console.log('✗ Test 2 FAILED:', error.message);
    testsFailed++;
  }

  // Test 3: Delete custom category and reassign transactions
  try {
    const storageManager = new MockStorageManager();
    const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
    
    categoryManager.addCustomCategory('Healthcare');
    
    const transactions = [
      { id: '1', itemName: 'Doctor Visit', amount: 100, category: 'Healthcare', timestamp: Date.now() },
      { id: '2', itemName: 'Groceries', amount: 50, category: 'Food', timestamp: Date.now() },
      { id: '3', itemName: 'Medicine', amount: 30, category: 'Healthcare', timestamp: Date.now() }
    ];
    
    const result = categoryManager.deleteCustomCategory('Healthcare', transactions);
    
    const healthcareTransactions = transactions.filter(t => t.category === 'Healthcare');
    const foodTransactions = transactions.filter(t => t.category === 'Food');
    
    if (result === null && 
        healthcareTransactions.length === 0 && 
        foodTransactions.length === 3 &&
        categoryManager.getCustomCategories().length === 0) {
      console.log('✓ Test 3 PASSED: Delete custom category and reassign transactions to Food');
      testsPassed++;
    } else {
      console.log('✗ Test 3 FAILED: Expected transactions reassigned to Food');
      console.log('  Healthcare transactions:', healthcareTransactions.length);
      console.log('  Food transactions:', foodTransactions.length);
      testsFailed++;
    }
  } catch (error) {
    console.log('✗ Test 3 FAILED:', error.message);
    testsFailed++;
  }

  // Test 4: Verify storage persistence is called
  try {
    const storageManager = new MockStorageManager();
    const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
    
    categoryManager.addCustomCategory('Entertainment');
    
    const transactions = [
      { id: '1', itemName: 'Movie', amount: 20, category: 'Entertainment', timestamp: Date.now() }
    ];
    
    categoryManager.deleteCustomCategory('Entertainment', transactions);
    
    if (storageManager.customCategories.length === 0 && 
        storageManager.transactions.length === 1 &&
        storageManager.transactions[0].category === 'Food') {
      console.log('✓ Test 4 PASSED: Storage persistence called correctly');
      testsPassed++;
    } else {
      console.log('✗ Test 4 FAILED: Storage not updated correctly');
      testsFailed++;
    }
  } catch (error) {
    console.log('✗ Test 4 FAILED:', error.message);
    testsFailed++;
  }

  // Test 5: Delete non-existent custom category
  try {
    const storageManager = new MockStorageManager();
    const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
    
    const result = categoryManager.deleteCustomCategory('NonExistent', []);
    
    if (result === null) {
      console.log('✓ Test 5 PASSED: Delete non-existent custom category succeeds silently');
      testsPassed++;
    } else {
      console.log('✗ Test 5 FAILED: Expected null result for non-existent category');
      testsFailed++;
    }
  } catch (error) {
    console.log('✗ Test 5 FAILED:', error.message);
    testsFailed++;
  }

  // Test 6: Delete custom category with multiple transactions
  try {
    const storageManager = new MockStorageManager();
    const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
    
    categoryManager.addCustomCategory('Healthcare');
    categoryManager.addCustomCategory('Entertainment');
    
    const transactions = [
      { id: '1', itemName: 'Doctor', amount: 100, category: 'Healthcare', timestamp: Date.now() },
      { id: '2', itemName: 'Movie', amount: 20, category: 'Entertainment', timestamp: Date.now() },
      { id: '3', itemName: 'Medicine', amount: 30, category: 'Healthcare', timestamp: Date.now() },
      { id: '4', itemName: 'Concert', amount: 50, category: 'Entertainment', timestamp: Date.now() }
    ];
    
    categoryManager.deleteCustomCategory('Healthcare', transactions);
    
    const healthcareCount = transactions.filter(t => t.category === 'Healthcare').length;
    const entertainmentCount = transactions.filter(t => t.category === 'Entertainment').length;
    const foodCount = transactions.filter(t => t.category === 'Food').length;
    const customCategoriesCount = categoryManager.getCustomCategories().length;
    
    if (healthcareCount === 0 && 
        entertainmentCount === 2 && 
        foodCount === 2 &&
        customCategoriesCount === 1) {
      console.log('✓ Test 6 PASSED: Delete one custom category while keeping others');
      testsPassed++;
    } else {
      console.log('✗ Test 6 FAILED: Expected correct transaction reassignment');
      console.log('  Healthcare:', healthcareCount, 'Entertainment:', entertainmentCount, 'Food:', foodCount);
      testsFailed++;
    }
  } catch (error) {
    console.log('✗ Test 6 FAILED:', error.message);
    testsFailed++;
  }

  // Test 7: Verify all default categories are protected
  try {
    const storageManager = new MockStorageManager();
    const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
    
    const foodResult = categoryManager.deleteCustomCategory('Food', []);
    const transportResult = categoryManager.deleteCustomCategory('Transport', []);
    const funResult = categoryManager.deleteCustomCategory('Fun', []);
    
    if (foodResult && foodResult.message === 'Default categories cannot be deleted' &&
        transportResult && transportResult.message === 'Default categories cannot be deleted' &&
        funResult && funResult.message === 'Default categories cannot be deleted') {
      console.log('✓ Test 7 PASSED: All default categories are protected');
      testsPassed++;
    } else {
      console.log('✗ Test 7 FAILED: Not all default categories are protected');
      testsFailed++;
    }
  } catch (error) {
    console.log('✗ Test 7 FAILED:', error.message);
    testsFailed++;
  }

  // Summary
  console.log('\n=== Test Summary ===');
  console.log(`Total: ${testsPassed + testsFailed}`);
  console.log(`Passed: ${testsPassed}`);
  console.log(`Failed: ${testsFailed}`);
  
  return testsFailed === 0;
}

// Run tests
const allPassed = runCategoryDeletionTests();
process.exit(allPassed ? 0 : 1);
