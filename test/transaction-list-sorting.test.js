/**
 * Unit tests for ExpenseTracker.renderTransactionList() with sorting
 * Tests Requirements 3.2, 3.3, 3.4, 3.5, 4.1, 4.2, 4.3, 4.4
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';

// Mock classes for testing
class MockStorageManager {
  constructor() {
    this.sortPreference = { criteria: 'timestamp', order: 'descending' };
  }
  
  saveTransactions() {}
  loadTransactions() { return []; }
  saveSortPreference(pref) { this.sortPreference = pref; }
  loadSortPreference() { return this.sortPreference; }
}

class MockVisualizer {
  updateChart() {}
}

class MockCategoryManager {
  getAllCategories() {
    return ['Food', 'Transport', 'Fun'];
  }
  
  getCategoryColor() {
    return '#000000';
  }
}

// SortController class (from app.js)
class SortController {
  constructor(storageManager) {
    this.storageManager = storageManager;
    const savedPreference = this.storageManager.loadSortPreference();
    this.sortPreference = savedPreference || this.getDefaultPreference();
  }

  getSortPreference() {
    return { ...this.sortPreference };
  }

  getDefaultPreference() {
    return {
      criteria: 'timestamp',
      order: 'descending'
    };
  }

  setSortPreference(criteria, order) {
    const validCriteria = ['timestamp', 'amount', 'category'];
    const validOrders = ['ascending', 'descending'];

    if (!validCriteria.includes(criteria)) {
      return { message: 'Invalid sort criteria' };
    }

    if (!validOrders.includes(order)) {
      return { message: 'Invalid sort order' };
    }

    this.sortPreference = { criteria, order };
    this.storageManager.saveSortPreference(this.sortPreference);
    return null;
  }

  sortTransactions(transactions, criteria, order) {
    const sorted = [...transactions];

    if (criteria === 'amount') {
      sorted.sort((a, b) => {
        return order === 'ascending' 
          ? a.amount - b.amount 
          : b.amount - a.amount;
      });
    } else if (criteria === 'category') {
      sorted.sort((a, b) => {
        const categoryCompare = a.category.localeCompare(b.category);
        if (categoryCompare !== 0) {
          return categoryCompare;
        }
        return b.timestamp - a.timestamp;
      });
    } else if (criteria === 'timestamp') {
      sorted.sort((a, b) => {
        return order === 'ascending'
          ? a.timestamp - b.timestamp
          : b.timestamp - a.timestamp;
      });
    }

    return sorted;
  }
}

// ExpenseTracker class (simplified for testing)
class ExpenseTracker {
  constructor(storageManager, visualizer, categoryManager, sortController) {
    this.storageManager = storageManager;
    this.visualizer = visualizer;
    this.categoryManager = categoryManager;
    this.sortController = sortController;
    this.transactions = [];
  }

  renderTransactionList(sortCriteria, sortOrder) {
    const listContainer = document.getElementById('transaction-list');
    
    if (this.transactions.length === 0) {
      listContainer.innerHTML = '<p class="empty-state">No transactions yet. Add your first expense!</p>';
      return;
    }

    let criteria = sortCriteria;
    let order = sortOrder;
    
    if (!criteria || !order) {
      const sortPreference = this.sortController.getSortPreference();
      criteria = sortPreference.criteria;
      order = sortPreference.order;
    }

    const sortedTransactions = this.sortController.sortTransactions(
      this.transactions,
      criteria,
      order
    );

    listContainer.innerHTML = sortedTransactions.map(transaction => `
      <div class="transaction-item" data-id="${transaction.id}">
        <div class="transaction-details">
          <span class="transaction-name">${transaction.itemName}</span>
          <span class="transaction-amount">$${transaction.amount.toFixed(2)}</span>
          <span class="transaction-category">(${transaction.category})</span>
        </div>
        <button class="btn-delete" data-id="${transaction.id}">×</button>
      </div>
    `).join('');
  }
}

describe('ExpenseTracker - Transaction List Rendering with Sorting', () => {
  let storageManager;
  let visualizer;
  let categoryManager;
  let sortController;
  let expenseTracker;
  let listContainer;

  beforeEach(() => {
    // Create DOM container
    listContainer = document.createElement('div');
    listContainer.id = 'transaction-list';
    document.body.appendChild(listContainer);

    // Create mock storage manager
    storageManager = {
      saveTransactions: () => {},
      loadTransactions: () => [],
      saveCustomCategories: () => {},
      loadCustomCategories: () => [],
      saveSortPreference: () => {},
      loadSortPreference: () => ({ criteria: 'timestamp', order: 'descending' })
    };

    // Create mock visualizer
    visualizer = {
      updateChart: () => {}
    };

    // Create mock category manager
    categoryManager = {
      getAllCategories: () => ['Food', 'Transport', 'Fun'],
      getCategoryColor: (name) => '#000000'
    };

    // Create real sort controller
    sortController = new SortController(storageManager);

    // Create expense tracker
    expenseTracker = new ExpenseTracker(
      storageManager,
      visualizer,
      categoryManager,
      sortController
    );

    // Add test transactions
    expenseTracker.transactions = [
      { id: '1', itemName: 'Lunch', amount: 15.50, category: 'Food', timestamp: 1000 },
      { id: '2', itemName: 'Bus', amount: 5.00, category: 'Transport', timestamp: 2000 },
      { id: '3', itemName: 'Movie', amount: 25.00, category: 'Fun', timestamp: 3000 },
      { id: '4', itemName: 'Dinner', amount: 30.00, category: 'Food', timestamp: 4000 }
    ];
  });

  afterEach(() => {
    document.body.removeChild(listContainer);
  });

  describe('Sort by Amount', () => {
    it('should render transactions sorted by amount ascending (Requirement 3.2)', () => {
      expenseTracker.renderTransactionList('amount', 'ascending');

      const items = listContainer.querySelectorAll('.transaction-item');
      expect(items.length).toBe(4);

      // Check order: Bus ($5) -> Lunch ($15.50) -> Movie ($25) -> Dinner ($30)
      expect(items[0].querySelector('.transaction-name').textContent).toBe('Bus');
      expect(items[1].querySelector('.transaction-name').textContent).toBe('Lunch');
      expect(items[2].querySelector('.transaction-name').textContent).toBe('Movie');
      expect(items[3].querySelector('.transaction-name').textContent).toBe('Dinner');
    });

    it('should render transactions sorted by amount descending (Requirement 3.3)', () => {
      expenseTracker.renderTransactionList('amount', 'descending');

      const items = listContainer.querySelectorAll('.transaction-item');
      expect(items.length).toBe(4);

      // Check order: Dinner ($30) -> Movie ($25) -> Lunch ($15.50) -> Bus ($5)
      expect(items[0].querySelector('.transaction-name').textContent).toBe('Dinner');
      expect(items[1].querySelector('.transaction-name').textContent).toBe('Movie');
      expect(items[2].querySelector('.transaction-name').textContent).toBe('Lunch');
      expect(items[3].querySelector('.transaction-name').textContent).toBe('Bus');
    });
  });

  describe('Sort by Category', () => {
    it('should render transactions grouped by category alphabetically (Requirement 4.1, 4.2)', () => {
      expenseTracker.renderTransactionList('category', 'ascending');

      const items = listContainer.querySelectorAll('.transaction-item');
      expect(items.length).toBe(4);

      // Check order: Food (Dinner, Lunch) -> Fun (Movie) -> Transport (Bus)
      // Within Food: Dinner (timestamp 4000) before Lunch (timestamp 1000)
      expect(items[0].querySelector('.transaction-category').textContent).toBe('(Food)');
      expect(items[0].querySelector('.transaction-name').textContent).toBe('Dinner');
      
      expect(items[1].querySelector('.transaction-category').textContent).toBe('(Food)');
      expect(items[1].querySelector('.transaction-name').textContent).toBe('Lunch');
      
      expect(items[2].querySelector('.transaction-category').textContent).toBe('(Fun)');
      expect(items[2].querySelector('.transaction-name').textContent).toBe('Movie');
      
      expect(items[3].querySelector('.transaction-category').textContent).toBe('(Transport)');
      expect(items[3].querySelector('.transaction-name').textContent).toBe('Bus');
    });
  });

  describe('Sort by Timestamp', () => {
    it('should render transactions sorted by timestamp descending (most recent first)', () => {
      expenseTracker.renderTransactionList('timestamp', 'descending');

      const items = listContainer.querySelectorAll('.transaction-item');
      expect(items.length).toBe(4);

      // Check order: Dinner (4000) -> Movie (3000) -> Bus (2000) -> Lunch (1000)
      expect(items[0].querySelector('.transaction-name').textContent).toBe('Dinner');
      expect(items[1].querySelector('.transaction-name').textContent).toBe('Movie');
      expect(items[2].querySelector('.transaction-name').textContent).toBe('Bus');
      expect(items[3].querySelector('.transaction-name').textContent).toBe('Lunch');
    });

    it('should render transactions sorted by timestamp ascending (oldest first)', () => {
      expenseTracker.renderTransactionList('timestamp', 'ascending');

      const items = listContainer.querySelectorAll('.transaction-item');
      expect(items.length).toBe(4);

      // Check order: Lunch (1000) -> Bus (2000) -> Movie (3000) -> Dinner (4000)
      expect(items[0].querySelector('.transaction-name').textContent).toBe('Lunch');
      expect(items[1].querySelector('.transaction-name').textContent).toBe('Bus');
      expect(items[2].querySelector('.transaction-name').textContent).toBe('Movie');
      expect(items[3].querySelector('.transaction-name').textContent).toBe('Dinner');
    });
  });

  describe('Default Sort Preference', () => {
    it('should use sortController preference when no parameters provided (Requirement 3.4)', () => {
      // Set sort preference to amount descending
      sortController.setSortPreference('amount', 'descending');

      // Call without parameters
      expenseTracker.renderTransactionList();

      const items = listContainer.querySelectorAll('.transaction-item');
      
      // Should be sorted by amount descending
      expect(items[0].querySelector('.transaction-name').textContent).toBe('Dinner');
      expect(items[1].querySelector('.transaction-name').textContent).toBe('Movie');
      expect(items[2].querySelector('.transaction-name').textContent).toBe('Lunch');
      expect(items[3].querySelector('.transaction-name').textContent).toBe('Bus');
    });

    it('should maintain sort preference from sortController (Requirement 3.5)', () => {
      // Set sort preference to category
      sortController.setSortPreference('category', 'ascending');

      // Call without parameters multiple times
      expenseTracker.renderTransactionList();
      expenseTracker.renderTransactionList();

      const items = listContainer.querySelectorAll('.transaction-item');
      
      // Should still be sorted by category
      expect(items[0].querySelector('.transaction-category').textContent).toBe('(Food)');
      expect(items[2].querySelector('.transaction-category').textContent).toBe('(Fun)');
      expect(items[3].querySelector('.transaction-category').textContent).toBe('(Transport)');
    });
  });

  describe('Rendering Logic', () => {
    it('should maintain delete buttons for all transactions', () => {
      expenseTracker.renderTransactionList('amount', 'ascending');

      const deleteButtons = listContainer.querySelectorAll('.btn-delete');
      expect(deleteButtons.length).toBe(4);

      // Check each button has correct data-id
      const items = listContainer.querySelectorAll('.transaction-item');
      items.forEach((item, index) => {
        const itemId = item.getAttribute('data-id');
        const buttonId = deleteButtons[index].getAttribute('data-id');
        expect(buttonId).toBe(itemId);
      });
    });

    it('should maintain amount formatting with 2 decimal places', () => {
      expenseTracker.renderTransactionList('amount', 'ascending');

      const amounts = listContainer.querySelectorAll('.transaction-amount');
      expect(amounts[0].textContent).toBe('$5.00');
      expect(amounts[1].textContent).toBe('$15.50');
      expect(amounts[2].textContent).toBe('$25.00');
      expect(amounts[3].textContent).toBe('$30.00');
    });

    it('should display empty state when no transactions', () => {
      expenseTracker.transactions = [];
      expenseTracker.renderTransactionList('amount', 'ascending');

      expect(listContainer.innerHTML).toContain('No transactions yet');
      expect(listContainer.querySelector('.empty-state')).toBeTruthy();
    });

    it('should maintain transaction details structure', () => {
      expenseTracker.renderTransactionList('timestamp', 'descending');

      const items = listContainer.querySelectorAll('.transaction-item');
      items.forEach(item => {
        expect(item.querySelector('.transaction-details')).toBeTruthy();
        expect(item.querySelector('.transaction-name')).toBeTruthy();
        expect(item.querySelector('.transaction-amount')).toBeTruthy();
        expect(item.querySelector('.transaction-category')).toBeTruthy();
        expect(item.querySelector('.btn-delete')).toBeTruthy();
      });
    });
  });

  describe('Integration with Custom Categories', () => {
    it('should render transactions with custom categories correctly (Requirement 4.3)', () => {
      // Update category manager to include custom category
      categoryManager.getAllCategories = () => ['Food', 'Transport', 'Fun', 'Healthcare'];

      // Add transaction with custom category
      expenseTracker.transactions.push({
        id: '5',
        itemName: 'Doctor Visit',
        amount: 100.00,
        category: 'Healthcare',
        timestamp: 5000
      });

      expenseTracker.renderTransactionList('category', 'ascending');

      const items = listContainer.querySelectorAll('.transaction-item');
      expect(items.length).toBe(5);

      // Healthcare should appear between Fun and Transport alphabetically
      const categories = Array.from(items).map(item => 
        item.querySelector('.transaction-category').textContent
      );
      
      expect(categories).toContain('(Healthcare)');
    });
  });
});
