/**
 * Sort Controls UI Tests
 * Tests for sort dropdown functionality and integration
 * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 5.2, 5.3
 */

describe('Sort Controls UI', () => {
  let storageManager;
  let categoryManager;
  let sortController;
  let expenseTracker;
  let visualizer;

  beforeEach(() => {
    // Clear localStorage
    localStorage.clear();

    // Set up DOM elements
    document.body.innerHTML = `
      <div id="sort-select-container">
        <select id="sort-select" class="sort-dropdown">
          <option value="timestamp-descending">Most Recent</option>
          <option value="timestamp-ascending">Oldest First</option>
          <option value="amount-descending">Highest Amount</option>
          <option value="amount-ascending">Lowest Amount</option>
          <option value="category-ascending">By Category</option>
        </select>
      </div>
      <div id="transaction-list"></div>
      <canvas id="spending-chart"></canvas>
    `;

    // Initialize components
    storageManager = new LocalStorageManager('test-transactions');
    categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
    sortController = new SortController(storageManager);
    
    const canvasElement = document.getElementById('spending-chart');
    visualizer = new Visualizer(canvasElement, categoryManager);
    
    expenseTracker = new ExpenseTracker(storageManager, visualizer, categoryManager, sortController);
  });

  describe('Sort Dropdown Initialization', () => {
    it('should set dropdown to saved sort preference on initialization', () => {
      // Save a sort preference
      sortController.setSortPreference('amount', 'descending');

      // Set up sort controls
      setupSortControls(sortController, expenseTracker);

      const sortDropdown = document.getElementById('sort-select');
      expect(sortDropdown.value).toBe('amount-descending');
    });

    it('should default to timestamp-descending when no preference exists', () => {
      // Set up sort controls without saving a preference
      setupSortControls(sortController, expenseTracker);

      const sortDropdown = document.getElementById('sort-select');
      expect(sortDropdown.value).toBe('timestamp-descending');
    });
  });

  describe('Sort Dropdown Change Event', () => {
    it('should update sort preference when dropdown changes', () => {
      setupSortControls(sortController, expenseTracker);

      const sortDropdown = document.getElementById('sort-select');
      sortDropdown.value = 'amount-ascending';
      sortDropdown.dispatchEvent(new Event('change'));

      const preference = sortController.getSortPreference();
      expect(preference.criteria).toBe('amount');
      expect(preference.order).toBe('ascending');
    });

    it('should re-render transaction list with new sort order', () => {
      // Add some test transactions
      expenseTracker.addTransaction('Lunch', 15.50, 'Food');
      expenseTracker.addTransaction('Bus', 5.00, 'Transport');
      expenseTracker.addTransaction('Movie', 25.00, 'Fun');

      setupSortControls(sortController, expenseTracker);

      // Spy on renderTransactionList
      const renderSpy = jest.spyOn(expenseTracker, 'renderTransactionList');

      const sortDropdown = document.getElementById('sort-select');
      sortDropdown.value = 'amount-descending';
      sortDropdown.dispatchEvent(new Event('change'));

      expect(renderSpy).toHaveBeenCalledWith('amount', 'descending');
    });

    it('should persist sort preference to storage', () => {
      setupSortControls(sortController, expenseTracker);

      const sortDropdown = document.getElementById('sort-select');
      sortDropdown.value = 'category-ascending';
      sortDropdown.dispatchEvent(new Event('change'));

      // Reload preference from storage
      const savedPreference = storageManager.loadSortPreference();
      expect(savedPreference.criteria).toBe('category');
      expect(savedPreference.order).toBe('ascending');
    });
  });

  describe('Sort Preference Maintenance', () => {
    it('should maintain sort preference after adding transaction', () => {
      // Set sort preference to amount descending
      sortController.setSortPreference('amount', 'descending');
      setupSortControls(sortController, expenseTracker);

      // Add a transaction
      expenseTracker.addTransaction('Lunch', 15.50, 'Food');

      // Check that preference is still amount descending
      const preference = sortController.getSortPreference();
      expect(preference.criteria).toBe('amount');
      expect(preference.order).toBe('descending');

      // Check dropdown still shows correct value
      const sortDropdown = document.getElementById('sort-select');
      expect(sortDropdown.value).toBe('amount-descending');
    });

    it('should maintain sort preference after deleting transaction', () => {
      // Add a transaction
      expenseTracker.addTransaction('Lunch', 15.50, 'Food');
      const transactionId = expenseTracker.transactions[0].id;

      // Set sort preference
      sortController.setSortPreference('category', 'ascending');
      setupSortControls(sortController, expenseTracker);

      // Delete the transaction
      expenseTracker.deleteTransaction(transactionId);

      // Check that preference is still category ascending
      const preference = sortController.getSortPreference();
      expect(preference.criteria).toBe('category');
      expect(preference.order).toBe('ascending');
    });
  });

  describe('Sort Preference Persistence', () => {
    it('should restore sort preference after page reload simulation', () => {
      // Set sort preference
      sortController.setSortPreference('amount', 'ascending');
      setupSortControls(sortController, expenseTracker);

      // Simulate page reload by creating new instances
      const newSortController = new SortController(storageManager);
      const newExpenseTracker = new ExpenseTracker(storageManager, visualizer, categoryManager, newSortController);

      // Set up sort controls again
      setupSortControls(newSortController, newExpenseTracker);

      // Check that preference was restored
      const sortDropdown = document.getElementById('sort-select');
      expect(sortDropdown.value).toBe('amount-ascending');

      const preference = newSortController.getSortPreference();
      expect(preference.criteria).toBe('amount');
      expect(preference.order).toBe('ascending');
    });
  });

  describe('All Sort Options', () => {
    beforeEach(() => {
      // Add test transactions with different amounts and categories
      expenseTracker.addTransaction('Lunch', 15.50, 'Food');
      expenseTracker.addTransaction('Bus', 5.00, 'Transport');
      expenseTracker.addTransaction('Movie', 25.00, 'Fun');
      expenseTracker.addTransaction('Dinner', 30.00, 'Food');
      expenseTracker.addTransaction('Taxi', 12.00, 'Transport');

      setupSortControls(sortController, expenseTracker);
    });

    it('should sort by most recent (timestamp descending)', () => {
      const sortDropdown = document.getElementById('sort-select');
      sortDropdown.value = 'timestamp-descending';
      sortDropdown.dispatchEvent(new Event('change'));

      const preference = sortController.getSortPreference();
      expect(preference.criteria).toBe('timestamp');
      expect(preference.order).toBe('descending');
    });

    it('should sort by oldest first (timestamp ascending)', () => {
      const sortDropdown = document.getElementById('sort-select');
      sortDropdown.value = 'timestamp-ascending';
      sortDropdown.dispatchEvent(new Event('change'));

      const preference = sortController.getSortPreference();
      expect(preference.criteria).toBe('timestamp');
      expect(preference.order).toBe('ascending');
    });

    it('should sort by highest amount (amount descending)', () => {
      const sortDropdown = document.getElementById('sort-select');
      sortDropdown.value = 'amount-descending';
      sortDropdown.dispatchEvent(new Event('change'));

      const preference = sortController.getSortPreference();
      expect(preference.criteria).toBe('amount');
      expect(preference.order).toBe('descending');
    });

    it('should sort by lowest amount (amount ascending)', () => {
      const sortDropdown = document.getElementById('sort-select');
      sortDropdown.value = 'amount-ascending';
      sortDropdown.dispatchEvent(new Event('change'));

      const preference = sortController.getSortPreference();
      expect(preference.criteria).toBe('amount');
      expect(preference.order).toBe('ascending');
    });

    it('should sort by category', () => {
      const sortDropdown = document.getElementById('sort-select');
      sortDropdown.value = 'category-ascending';
      sortDropdown.dispatchEvent(new Event('change'));

      const preference = sortController.getSortPreference();
      expect(preference.criteria).toBe('category');
      expect(preference.order).toBe('ascending');
    });
  });
});
