/**
 * Unit tests for CategoryManager.deleteCustomCategory()
 * Tests Requirements: 2.1, 2.2, 2.3, 2.4, 2.5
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
}

// Import CategoryManager (in browser context, it's already loaded)
// For Node.js testing, we would need to export/import properly

/**
 * Test Suite: deleteCustomCategory method
 */
function runCategoryDeletionTests() {
  console.log('=== Category Deletion Tests ===\n');

  let testsPassed = 0;
  let testsFailed = 0;

  // Test 1: Delete custom category with no transactions
  try {
    const storageManager = new MockStorageManager();
    const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
    
    // Add a custom category
    categoryManager.addCustomCategory('Healthcare');
    
    // Delete it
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
    
    // Add a custom category
    categoryManager.addCustomCategory('Healthcare');
    
    // Create transactions with the custom category
    const transactions = [
      { id: '1', itemName: 'Doctor Visit', amount: 100, category: 'Healthcare', timestamp: Date.now() },
      { id: '2', itemName: 'Groceries', amount: 50, category: 'Food', timestamp: Date.now() },
      { id: '3', itemName: 'Medicine', amount: 30, category: 'Healthcare', timestamp: Date.now() }
    ];
    
    // Delete the custom category
    const result = categoryManager.deleteCustomCategory('Healthcare', transactions);
    
    // Check that transactions were reassigned to Food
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
    
    // Add a custom category
    categoryManager.addCustomCategory('Entertainment');
    
    // Create transactions
    const transactions = [
      { id: '1', itemName: 'Movie', amount: 20, category: 'Entertainment', timestamp: Date.now() }
    ];
    
    // Delete the custom category
    categoryManager.deleteCustomCategory('Entertainment', transactions);
    
    // Check that storage was updated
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

  // Test 5: Delete non-existent custom category (should succeed silently)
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
    
    // Add custom categories
    categoryManager.addCustomCategory('Healthcare');
    categoryManager.addCustomCategory('Entertainment');
    
    // Create transactions
    const transactions = [
      { id: '1', itemName: 'Doctor', amount: 100, category: 'Healthcare', timestamp: Date.now() },
      { id: '2', itemName: 'Movie', amount: 20, category: 'Entertainment', timestamp: Date.now() },
      { id: '3', itemName: 'Medicine', amount: 30, category: 'Healthcare', timestamp: Date.now() },
      { id: '4', itemName: 'Concert', amount: 50, category: 'Entertainment', timestamp: Date.now() }
    ];
    
    // Delete Healthcare category
    categoryManager.deleteCustomCategory('Healthcare', transactions);
    
    // Check results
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

// Run tests if in browser context
if (typeof window !== 'undefined') {
  window.runCategoryDeletionTests = runCategoryDeletionTests;
}

// Export for Node.js if needed
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { runCategoryDeletionTests };
}
