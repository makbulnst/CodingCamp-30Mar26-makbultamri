/**
 * Unit tests for SortController class
 * Tests the basic structure and initialization of SortController
 */

// Mock LocalStorageManager for testing
class MockStorageManager {
  constructor() {
    this.sortPreference = null;
  }

  loadSortPreference() {
    return this.sortPreference;
  }

  saveSortPreference(preference) {
    this.sortPreference = preference;
  }
}

// Test Suite
function runSortControllerTests() {
  console.log('=== SortController Tests ===\n');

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

  // Test 1: Constructor initializes with default preference when no saved preference
  {
    const mockStorage = new MockStorageManager();
    const sortController = new SortController(mockStorage);
    const preference = sortController.getSortPreference();
    
    assert(
      preference.criteria === 'timestamp' && preference.order === 'descending',
      'Constructor initializes with default preference (timestamp descending)'
    );
  }

  // Test 2: Constructor loads saved preference from storage
  {
    const mockStorage = new MockStorageManager();
    mockStorage.sortPreference = { criteria: 'amount', order: 'ascending' };
    const sortController = new SortController(mockStorage);
    const preference = sortController.getSortPreference();
    
    assert(
      preference.criteria === 'amount' && preference.order === 'ascending',
      'Constructor loads saved preference from storage'
    );
  }

  // Test 3: getSortPreference returns current preference
  {
    const mockStorage = new MockStorageManager();
    const sortController = new SortController(mockStorage);
    const preference = sortController.getSortPreference();
    
    assert(
      preference && typeof preference === 'object' && 
      preference.criteria && preference.order,
      'getSortPreference returns preference object with criteria and order'
    );
  }

  // Test 4: getSortPreference returns a copy (not reference)
  {
    const mockStorage = new MockStorageManager();
    const sortController = new SortController(mockStorage);
    const preference1 = sortController.getSortPreference();
    const preference2 = sortController.getSortPreference();
    
    assert(
      preference1 !== preference2,
      'getSortPreference returns a copy, not a reference'
    );
  }

  // Test 5: getDefaultPreference returns timestamp descending
  {
    const mockStorage = new MockStorageManager();
    const sortController = new SortController(mockStorage);
    const defaultPref = sortController.getDefaultPreference();
    
    assert(
      defaultPref.criteria === 'timestamp' && defaultPref.order === 'descending',
      'getDefaultPreference returns timestamp descending'
    );
  }

  // Test 6: getDefaultPreference is consistent
  {
    const mockStorage = new MockStorageManager();
    const sortController = new SortController(mockStorage);
    const default1 = sortController.getDefaultPreference();
    const default2 = sortController.getDefaultPreference();
    
    assert(
      default1.criteria === default2.criteria && default1.order === default2.order,
      'getDefaultPreference returns consistent values'
    );
  }

  // Test 7: sortTransactions by amount ascending
  {
    const mockStorage = new MockStorageManager();
    const sortController = new SortController(mockStorage);
    const transactions = [
      { id: '1', itemName: 'Item 1', amount: 50, category: 'Food', timestamp: 1000 },
      { id: '2', itemName: 'Item 2', amount: 20, category: 'Transport', timestamp: 2000 },
      { id: '3', itemName: 'Item 3', amount: 100, category: 'Fun', timestamp: 3000 }
    ];
    
    const sorted = sortController.sortTransactions(transactions, 'amount', 'ascending');
    
    assert(
      sorted[0].amount === 20 && sorted[1].amount === 50 && sorted[2].amount === 100,
      'sortTransactions by amount ascending orders from lowest to highest'
    );
  }

  // Test 8: sortTransactions by amount descending
  {
    const mockStorage = new MockStorageManager();
    const sortController = new SortController(mockStorage);
    const transactions = [
      { id: '1', itemName: 'Item 1', amount: 50, category: 'Food', timestamp: 1000 },
      { id: '2', itemName: 'Item 2', amount: 20, category: 'Transport', timestamp: 2000 },
      { id: '3', itemName: 'Item 3', amount: 100, category: 'Fun', timestamp: 3000 }
    ];
    
    const sorted = sortController.sortTransactions(transactions, 'amount', 'descending');
    
    assert(
      sorted[0].amount === 100 && sorted[1].amount === 50 && sorted[2].amount === 20,
      'sortTransactions by amount descending orders from highest to lowest'
    );
  }

  // Test 9: sortTransactions by timestamp ascending
  {
    const mockStorage = new MockStorageManager();
    const sortController = new SortController(mockStorage);
    const transactions = [
      { id: '1', itemName: 'Item 1', amount: 50, category: 'Food', timestamp: 3000 },
      { id: '2', itemName: 'Item 2', amount: 20, category: 'Transport', timestamp: 1000 },
      { id: '3', itemName: 'Item 3', amount: 100, category: 'Fun', timestamp: 2000 }
    ];
    
    const sorted = sortController.sortTransactions(transactions, 'timestamp', 'ascending');
    
    assert(
      sorted[0].timestamp === 1000 && sorted[1].timestamp === 2000 && sorted[2].timestamp === 3000,
      'sortTransactions by timestamp ascending orders from oldest to newest'
    );
  }

  // Test 10: sortTransactions by timestamp descending
  {
    const mockStorage = new MockStorageManager();
    const sortController = new SortController(mockStorage);
    const transactions = [
      { id: '1', itemName: 'Item 1', amount: 50, category: 'Food', timestamp: 1000 },
      { id: '2', itemName: 'Item 2', amount: 20, category: 'Transport', timestamp: 3000 },
      { id: '3', itemName: 'Item 3', amount: 100, category: 'Fun', timestamp: 2000 }
    ];
    
    const sorted = sortController.sortTransactions(transactions, 'timestamp', 'descending');
    
    assert(
      sorted[0].timestamp === 3000 && sorted[1].timestamp === 2000 && sorted[2].timestamp === 1000,
      'sortTransactions by timestamp descending orders from newest to oldest'
    );
  }

  // Test 11: sortTransactions by category groups alphabetically
  {
    const mockStorage = new MockStorageManager();
    const sortController = new SortController(mockStorage);
    const transactions = [
      { id: '1', itemName: 'Item 1', amount: 50, category: 'Transport', timestamp: 1000 },
      { id: '2', itemName: 'Item 2', amount: 20, category: 'Food', timestamp: 2000 },
      { id: '3', itemName: 'Item 3', amount: 100, category: 'Fun', timestamp: 3000 }
    ];
    
    const sorted = sortController.sortTransactions(transactions, 'category', 'ascending');
    
    assert(
      sorted[0].category === 'Food' && sorted[1].category === 'Fun' && sorted[2].category === 'Transport',
      'sortTransactions by category groups alphabetically'
    );
  }

  // Test 12: sortTransactions by category sorts within groups by timestamp descending
  {
    const mockStorage = new MockStorageManager();
    const sortController = new SortController(mockStorage);
    const transactions = [
      { id: '1', itemName: 'Item 1', amount: 50, category: 'Food', timestamp: 1000 },
      { id: '2', itemName: 'Item 2', amount: 20, category: 'Food', timestamp: 3000 },
      { id: '3', itemName: 'Item 3', amount: 100, category: 'Food', timestamp: 2000 }
    ];
    
    const sorted = sortController.sortTransactions(transactions, 'category', 'ascending');
    
    assert(
      sorted[0].timestamp === 3000 && sorted[1].timestamp === 2000 && sorted[2].timestamp === 1000,
      'sortTransactions by category sorts within groups by timestamp descending'
    );
  }

  // Test 13: sortTransactions does not mutate original array
  {
    const mockStorage = new MockStorageManager();
    const sortController = new SortController(mockStorage);
    const transactions = [
      { id: '1', itemName: 'Item 1', amount: 50, category: 'Food', timestamp: 1000 },
      { id: '2', itemName: 'Item 2', amount: 20, category: 'Transport', timestamp: 2000 },
      { id: '3', itemName: 'Item 3', amount: 100, category: 'Fun', timestamp: 3000 }
    ];
    
    const originalOrder = transactions.map(t => t.id);
    const sorted = sortController.sortTransactions(transactions, 'amount', 'ascending');
    const afterOrder = transactions.map(t => t.id);
    
    assert(
      originalOrder.join(',') === afterOrder.join(',') && sorted !== transactions,
      'sortTransactions does not mutate original array'
    );
  }

  // Test 14: sortTransactions handles empty array
  {
    const mockStorage = new MockStorageManager();
    const sortController = new SortController(mockStorage);
    const transactions = [];
    
    const sorted = sortController.sortTransactions(transactions, 'amount', 'ascending');
    
    assert(
      Array.isArray(sorted) && sorted.length === 0,
      'sortTransactions handles empty array'
    );
  }

  // Test 15: sortTransactions handles single transaction
  {
    const mockStorage = new MockStorageManager();
    const sortController = new SortController(mockStorage);
    const transactions = [
      { id: '1', itemName: 'Item 1', amount: 50, category: 'Food', timestamp: 1000 }
    ];
    
    const sorted = sortController.sortTransactions(transactions, 'amount', 'ascending');
    
    assert(
      sorted.length === 1 && sorted[0].id === '1',
      'sortTransactions handles single transaction'
    );
  }

  // Summary
  console.log(`\n=== Test Summary ===`);
  console.log(`Passed: ${passCount}`);
  console.log(`Failed: ${failCount}`);
  console.log(`Total: ${passCount + failCount}`);

  return failCount === 0;
}

// Export for Node.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { runSortControllerTests };
}
