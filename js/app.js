/**
 * LocalStorageManager - Handles data persistence using browser Local Storage
 */
class LocalStorageManager {
  /**
   * Initialize with storage key
   * @param {string} storageKey - Key to use for Local Storage
   */
  constructor(storageKey) {
    this.storageKey = storageKey;
  }

  /**
   * Check if Local Storage is available
   * @returns {boolean} True if Local Storage is available
   */
  isStorageAvailable() {
    try {
      const test = '__storage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Save transactions to Local Storage
   * @param {Array} transactions - Array of transaction objects
   * @throws {Error} If storage operation fails
   */
  saveTransactions(transactions) {
    // Start performance measurement
    const startTime = performance.now();
    
    try {
      const json = JSON.stringify(transactions);
      localStorage.setItem(this.storageKey, json);
      
      // End performance measurement
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      // Log storage operation performance
      console.log(`Storage write completed in ${duration.toFixed(2)}ms`);
      
      // Warn if write exceeds 50ms threshold (Requirement 6.2)
      if (duration > 50) {
        console.warn(`Storage write exceeded 50ms threshold: ${duration.toFixed(2)}ms`);
      }
    } catch (error) {
      if (error.name === 'QuotaExceededError') {
        throw new Error('Storage limit reached. Please delete some transactions to free up space.');
      }
      throw error;
    }
  }

  /**
   * Load transactions from Local Storage
   * @returns {Array} Array of transaction objects, or empty array if none exist or data is corrupted
   */
  loadTransactions() {
    try {
      const json = localStorage.getItem(this.storageKey);
      if (!json) {
        return [];
      }

      const data = JSON.parse(json);
      if (!this.validateData(data)) {
        console.error('Invalid data structure detected. Starting with empty transaction list.');
        return [];
      }
      return data;
    } catch (error) {
      console.error('Failed to load transactions:', error);
      return [];
    }
  }

  /**
   * Validate loaded data structure
   * @param {*} data - Data to validate
   * @returns {boolean} True if data is valid
   */
  validateData(data) {
    if (!Array.isArray(data)) {
      return false;
    }

    return data.every(transaction => {
      return transaction.id &&
             typeof transaction.itemName === 'string' &&
             typeof transaction.amount === 'number' &&
             transaction.amount > 0 &&
             ['Food', 'Transport', 'Fun'].includes(transaction.category) &&
             typeof transaction.timestamp === 'number';
    });
  }

  /**
   * Save custom categories to Local Storage
   * @param {Array} categories - Array of custom category objects
   * @throws {Error} If storage operation fails
   */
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

  /**
   * Load custom categories from Local Storage
   * @returns {Array} Array of custom category objects, or empty array if none exist or data is corrupted
   */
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

  /**
   * Validate custom category data structure
   * @param {*} data - Data to validate
   * @returns {boolean} True if data is valid
   */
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

  /**
   * Save sort preference to Local Storage
   * @param {Object} preference - Sort preference object with criteria and order
   * @throws {Error} If storage operation fails
   */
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

  /**
   * Load sort preference from Local Storage
   * @returns {Object|null} Sort preference object, or null if none exists or data is corrupted
   */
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

  /**
   * Validate sort preference data structure
   * @param {*} data - Data to validate
   * @returns {boolean} True if data is valid
   */
  validateSortPreferenceData(data) {
    if (!data || typeof data !== 'object') {
      return false;
    }

    const validCriteria = ['timestamp', 'amount', 'category'];
    const validOrder = ['ascending', 'descending'];

    return validCriteria.includes(data.criteria) &&
           validOrder.includes(data.order);
  }

  /**
   * Save theme preference to Local Storage
   * @param {Object} preference - Theme preference object with mode
   * @throws {Error} If storage operation fails
   */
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

  /**
   * Load theme preference from Local Storage
   * @returns {Object|null} Theme preference object, or null if none exists or data is corrupted
   */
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

  /**
   * Validate theme preference data structure
   * @param {*} data - Data to validate
   * @returns {boolean} True if data is valid
   */
  validateThemePreferenceData(data) {
    if (!data || typeof data !== 'object') {
      return false;
    }

    const validModes = ['light', 'dark'];

    return validModes.includes(data.mode);
  }
}

/**
 * CategoryManager - Manages custom categories and color assignment
 */
class CategoryManager {
  /**
   * Initialize with storage manager and default categories
   * @param {LocalStorageManager} storageManager - Storage manager instance
   * @param {Array<string>} defaultCategories - Array of default category names
   */
  constructor(storageManager, defaultCategories) {
    this.storageManager = storageManager;
    this.defaultCategories = defaultCategories || [];
    this.customCategories = [];
  }

  /**
   * Get all categories (default + custom)
   * @returns {Array<string>} Array of all category names
   */
  getAllCategories() {
    return [...this.defaultCategories, ...this.customCategories.map(cat => cat.name)];
  }

  /**
   * Get only custom categories
   * @returns {Array<Object>} Array of custom category objects with name and color
   */
  getCustomCategories() {
    return this.customCategories;
  }

  /**
   * Check if category is a default category
   * @param {string} name - Category name to check
   * @returns {boolean} True if category is a default category
   */
  isDefaultCategory(name) {
    return this.defaultCategories.includes(name);
  }

  /**
   * Add a new custom category
   * @param {string} name - Category name to add
   * @returns {Object|null} Error object with message if validation fails, null if successful
   */
  addCustomCategory(name) {
    // Validate category name is non-empty after trim
    const trimmedName = name ? name.trim() : '';
    
    if (!trimmedName) {
      return { message: 'Category name cannot be empty' };
    }

    // Validate category name does not duplicate existing category (case-insensitive)
    const allCategories = this.getAllCategories();
    const isDuplicate = allCategories.some(
      existingCategory => existingCategory.toLowerCase() === trimmedName.toLowerCase()
    );
    
    if (isDuplicate) {
      return { message: 'A category with this name already exists' };
    }

    // Generate unique color using generateColor method
    const color = this.generateColor(trimmedName);

    // Add category to custom categories array
    const newCategory = {
      name: trimmedName,
      color: color
    };
    this.customCategories.push(newCategory);

    // Call storageManager to persist custom categories
    this.storageManager.saveCustomCategories(this.customCategories);

    return null;
  }

  /**
   * Generate a unique color for a custom category using hash-based algorithm
   * @param {string} categoryName - Category name to generate color for
   * @returns {string} Hex color code (e.g., "#9C27B0")
   */
  generateColor(categoryName) {
    // 1. Hash the category name to a number
    let hash = 0;
    for (let i = 0; i < categoryName.length; i++) {
      hash = categoryName.charCodeAt(i) + ((hash << 5) - hash);
      hash = hash & hash; // Convert to 32-bit integer
    }
    
    // 2. Convert hash to hue (0-360)
    const hue = Math.abs(hash % 360);
    
    // 3. Avoid hues too close to default categories
    // Food: ~120 (green), Transport: ~210 (blue), Fun: ~30 (orange)
    const avoidRanges = [
      [110, 130],  // Avoid green
      [200, 220],  // Avoid blue
      [20, 40]     // Avoid orange
    ];
    
    let adjustedHue = hue;
    for (const [min, max] of avoidRanges) {
      if (adjustedHue >= min && adjustedHue <= max) {
        adjustedHue = (adjustedHue + 40) % 360;
      }
    }
    
    // 4. Generate HSL color with fixed saturation and lightness
    const saturation = 65;  // Vibrant but not overwhelming
    const lightness = 50;   // Medium lightness for light mode
    
    // 5. Convert to hex
    return this.hslToHex(adjustedHue, saturation, lightness);
  }

  /**
   * Convert HSL color to hex format
   * @param {number} h - Hue (0-360)
   * @param {number} s - Saturation (0-100)
   * @param {number} l - Lightness (0-100)
   * @returns {string} Hex color code
   */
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

  /**
   * Convert hex color to HSL format
   * @param {string} hex - Hex color code (e.g., "#9C27B0")
   * @returns {Object} Object with h, s, l properties
   */
  hexToHSL(hex) {
    // Remove # if present
    hex = hex.replace(/^#/, '');
    
    // Parse hex values
    const r = parseInt(hex.substring(0, 2), 16) / 255;
    const g = parseInt(hex.substring(2, 4), 16) / 255;
    const b = parseInt(hex.substring(4, 6), 16) / 255;
    
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;
    
    let h = 0;
    let s = 0;
    let l = (max + min) / 2;
    
    if (delta !== 0) {
      s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
      
      switch (max) {
        case r:
          h = ((g - b) / delta + (g < b ? 6 : 0)) / 6;
          break;
        case g:
          h = ((b - r) / delta + 2) / 6;
          break;
        case b:
          h = ((r - g) / delta + 4) / 6;
          break;
      }
    }
    
    return {
      h: Math.round(h * 360),
      s: Math.round(s * 100),
      l: Math.round(l * 100)
    };
  }

  /**
   * Adjust color for dark mode by increasing lightness
   * @param {string} hexColor - Hex color code (e.g., "#9C27B0")
   * @returns {string} Adjusted hex color code for dark mode
   */
  adjustColorForDarkMode(hexColor) {
    // Convert hex to HSL
    const hsl = this.hexToHSL(hexColor);
    
    // Increase lightness by 15% for dark mode (cap at 75%)
    hsl.l = Math.min(hsl.l + 15, 75);
    
    // Convert back to hex
    return this.hslToHex(hsl.h, hsl.s, hsl.l);
  }

  /**
   * Delete a custom category and reassign its transactions
   * @param {string} name - Category name to delete
   * @param {Array<Object>} transactions - Array of all transactions
   * @returns {Object|null} Error object with message if validation fails, null if successful
   */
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

  /**
   * Get the color for a category (default or custom)
   * @param {string} categoryName - Category name to get color for
   * @returns {string} Hex color code for the category
   */
  getCategoryColor(categoryName) {
    // Default category colors
    const defaultColors = {
      Food: '#4CAF50',      // Green
      Transport: '#2196F3', // Blue
      Fun: '#FF9800'        // Orange
    };

    // Check if category is default, return default color
    if (this.isDefaultCategory(categoryName)) {
      return defaultColors[categoryName];
    }

    // Check if category is custom, return custom color
    const customCategory = this.customCategories.find(
      cat => cat.name === categoryName
    );
    
    if (customCategory) {
      return customCategory.color;
    }

    // Return fallback color if category not found
    return '#9E9E9E'; // Gray fallback color
  }
}

/**
 * SortController - Manages transaction sorting preferences and logic
 */
class SortController {
  /**
   * Initialize sort controller with storage manager
   * @param {LocalStorageManager} storageManager - Storage manager instance
   */
  constructor(storageManager) {
    this.storageManager = storageManager;
    
    // Load sort preference from storage or use default
    const savedPreference = this.storageManager.loadSortPreference();
    this.currentPreference = savedPreference || this.getDefaultPreference();
  }

  /**
   * Get current sort preference
   * @returns {Object} Current sort preference with criteria and order
   */
  getSortPreference() {
    return { ...this.currentPreference };
  }

  /**
   * Get default sort preference
   * @returns {Object} Default sort preference (timestamp descending)
   */
  getDefaultPreference() {
    return {
      criteria: 'timestamp',
      order: 'descending'
    };
  }

  /**
   * Set sort preference with validation
   * @param {string} criteria - Sort criteria (timestamp, amount, or category)
   * @param {string} order - Sort order (ascending or descending)
   * @returns {Object|null} Validation error object or null if successful
   */
  setSortPreference(criteria, order) {
    // Validate criteria
    const validCriteria = ['timestamp', 'amount', 'category'];
    if (!validCriteria.includes(criteria)) {
      return {
        field: 'criteria',
        message: 'Sort criteria must be one of: timestamp, amount, category'
      };
    }

    // Validate order
    const validOrders = ['ascending', 'descending'];
    if (!validOrders.includes(order)) {
      return {
        field: 'order',
        message: 'Sort order must be one of: ascending, descending'
      };
    }

    // Update internal preference state
    this.currentPreference = {
      criteria: criteria,
      order: order
    };

    // Persist preference to storage
    this.storageManager.saveSortPreference(this.currentPreference);

    // Return null to indicate success
    return null;
  }

  /**
   * Sort transactions by specified criteria and order
   * @param {Array} transactions - Array of transaction objects
   * @param {string} criteria - Sort criteria (timestamp, amount, or category)
   * @param {string} order - Sort order (ascending or descending)
   * @returns {Array} Sorted copy of transactions array
   */
  sortTransactions(transactions, criteria, order) {
    // Create a copy to avoid mutating the original array
    const sortedTransactions = [...transactions];

    // Sort based on criteria
    if (criteria === 'amount') {
      // Sort by amount
      sortedTransactions.sort((a, b) => {
        if (order === 'ascending') {
          return a.amount - b.amount;
        } else {
          return b.amount - a.amount;
        }
      });
    } else if (criteria === 'category') {
      // Sort by category alphabetically, then by timestamp descending within groups
      sortedTransactions.sort((a, b) => {
        // First, compare categories alphabetically
        const categoryComparison = a.category.localeCompare(b.category);
        
        if (categoryComparison !== 0) {
          // Categories are different, sort by category
          return categoryComparison;
        } else {
          // Same category, sort by timestamp descending (most recent first)
          return b.timestamp - a.timestamp;
        }
      });
    } else if (criteria === 'timestamp') {
      // Sort by timestamp
      sortedTransactions.sort((a, b) => {
        if (order === 'ascending') {
          return a.timestamp - b.timestamp;
        } else {
          return b.timestamp - a.timestamp;
        }
      });
    }

    return sortedTransactions;
  }
}

/**
 * ThemeManager - Manages dark/light mode theme switching and persistence
 */
class ThemeManager {
  /**
   * Initialize theme manager with storage manager and visualizer
   * @param {LocalStorageManager} storageManager - Storage manager instance
   * @param {Visualizer} visualizer - Visualizer instance for chart color updates
   */
  constructor(storageManager, visualizer) {
    this.storageManager = storageManager;
    this.visualizer = visualizer;
    
    // Load theme preference from storage or default to light mode
    const savedTheme = this.storageManager.loadThemePreference();
    this.currentTheme = savedTheme ? savedTheme.mode : 'light';
  }

  /**
   * Get the current theme mode
   * @returns {string} Current theme mode ('light' or 'dark')
   */
  getCurrentTheme() {
    return this.currentTheme;
  }

  /**
   * Set the theme mode
   * @param {string} mode - Theme mode ('light' or 'dark')
   * @returns {Object|null} Validation error object if invalid, null if successful
   */
  setTheme(mode) {
    // Validate mode is "light" or "dark"
    if (mode !== 'light' && mode !== 'dark') {
      return {
        field: 'mode',
        message: 'Theme mode must be "light" or "dark"'
      };
    }

    // Update internal theme state
    this.currentTheme = mode;

    // Apply theme to UI
    this.applyTheme(mode);

    // Persist theme preference to storage
    this.storageManager.saveThemePreference({ mode });

    // Return null to indicate success
    return null;
  }

  /**
   * Toggle between light and dark modes
   * @returns {string} The new theme mode after toggling
   */
  toggleTheme() {
    // Switch between light and dark modes
    const newMode = this.currentTheme === 'light' ? 'dark' : 'light';
    
    // Call setTheme with the new mode
    this.setTheme(newMode);
    
    // Return the new mode
    return newMode;
  }

  /**
   * Apply theme to DOM elements
   * @param {string} mode - Theme mode ('light' or 'dark')
   */
  applyTheme(mode) {
    const body = document.body;
    
    // Remove both theme classes first
    body.classList.remove('theme-light', 'theme-dark');
    
    // Add the appropriate theme class
    if (mode === 'dark') {
      body.classList.add('theme-dark');
    } else {
      body.classList.add('theme-light');
    }
    
    // Call visualizer to update chart colors for the theme
    if (this.visualizer && typeof this.visualizer.updateColorsForTheme === 'function') {
      this.visualizer.updateColorsForTheme(mode);
    }
  }

  /**
   * Get chart colors adapted for the current theme
   * @param {Array<string>} categories - Array of category names
   * @param {CategoryManager} categoryManager - CategoryManager instance to get base colors
   * @returns {Object} Color mapping object with category names as keys and hex colors as values
   */
  getChartColors(categories, categoryManager) {
    const colorMapping = {};
    
    // For each category, get base color from CategoryManager
    for (const category of categories) {
      let color = categoryManager.getCategoryColor(category);
      
      // If dark mode, adjust colors using adjustColorForDarkMode()
      if (this.currentTheme === 'dark') {
        color = categoryManager.adjustColorForDarkMode(color);
      }
      
      // Add to color mapping object
      colorMapping[category] = color;
    }
    
    // Return color mapping object
    return colorMapping;
  }
}

/**
 * ExpenseTracker - Manages transaction lifecycle and coordinates with storage and visualization
 */
class ExpenseTracker {
  /**
   * Initialize tracker with storage manager and visualizer
   * @param {LocalStorageManager} storageManager - Storage manager instance
   * @param {*} visualizer - Visualizer instance
   * @param {CategoryManager} categoryManager - Category manager instance
   * @param {SortController} sortController - Sort controller instance
   */
  constructor(storageManager, visualizer, categoryManager, sortController) {
    this.storageManager = storageManager;
    this.visualizer = visualizer;
    this.categoryManager = categoryManager;
    this.sortController = sortController;
    this.transactions = [];
  }

  /**
   * Get all transactions
   * @returns {Array} Array of transaction objects
   */
  getTransactions() {
    return this.transactions;
  }

  /**
   * Calculate total balance by summing all transaction amounts
   * @returns {number} Total balance
   */
  getTotalBalance() {
    return this.transactions.reduce((total, transaction) => total + transaction.amount, 0);
  }

  /**
   * Add a new transaction
   * @param {string} itemName - Name of the expense item
   * @param {number} amount - Amount of the expense
   * @param {string} category - Category of the expense (default or custom)
   * @returns {Object|null} Error object with message if validation fails, null if successful
   */
  addTransaction(itemName, amount, category) {
    // Validate required fields
    const trimmedItemName = itemName ? itemName.trim() : '';
    
    if (!trimmedItemName) {
      return { message: 'Please fill in all fields' };
    }

    // Validate amount is numeric and positive
    const numericAmount = Number(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      return { message: 'Please enter a valid number for amount' };
    }

    // Validate category against all categories (default + custom)
    const validCategories = this.categoryManager.getAllCategories();
    if (!category || !validCategories.includes(category)) {
      return { message: 'Please select a valid category' };
    }

    // Create transaction object
    const transaction = {
      id: Date.now().toString(),
      itemName: trimmedItemName,
      amount: numericAmount,
      category: category,
      timestamp: Date.now()
    };

    // Add to transactions array
    this.transactions.push(transaction);

    // Persist to storage
    try {
      this.storageManager.saveTransactions(this.transactions);
    } catch (error) {
      // Remove transaction from array if save fails
      this.transactions.pop();
      return { message: error.message };
    }

    // Update UI
    this.renderTransactionList();
    this.updateTotalDisplay();
    this.visualizer.updateChart(this.transactions);

    return null;
  }

  /**
   * Delete a transaction by ID
   * @param {string} transactionId - ID of the transaction to delete
   * @returns {Object|null} Error object with message if deletion fails, null if successful
   */
  deleteTransaction(transactionId) {
    // Find transaction index
    const index = this.transactions.findIndex(t => t.id === transactionId);
    
    if (index === -1) {
      return { message: 'Transaction not found' };
    }

    // Remove transaction from array
    this.transactions.splice(index, 1);

    // Persist to storage
    try {
      this.storageManager.saveTransactions(this.transactions);
    } catch (error) {
      // If save fails, we need to restore the transaction
      // Note: In a real scenario, we might want to restore the deleted transaction
      // For now, we'll just return the error
      return { message: error.message };
    }

    // Update UI
    this.renderTransactionList();
    this.updateTotalDisplay();
    this.visualizer.updateChart(this.transactions);

    return null;
  }

  /**
   * Render transaction list to DOM
   * @param {string} sortCriteria - Sort criteria (timestamp, amount, category)
   * @param {string} sortOrder - Sort order (ascending, descending)
   */
  renderTransactionList(sortCriteria, sortOrder) {
    const listContainer = document.getElementById('transaction-list');
    
    // Handle empty state
    if (this.transactions.length === 0) {
      listContainer.innerHTML = '<p class="empty-state">No transactions yet. Add your first expense!</p>';
      return;
    }

    // Get sort preference from sortController if not provided
    let criteria = sortCriteria;
    let order = sortOrder;
    
    if (!criteria || !order) {
      const sortPreference = this.sortController.getSortPreference();
      criteria = sortPreference.criteria;
      order = sortPreference.order;
    }

    // Sort transactions using sortController
    const sortedTransactions = this.sortController.sortTransactions(
      this.transactions,
      criteria,
      order
    );

    // Create DOM elements for each transaction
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

  /**
   * Update total balance display
   */
  updateTotalDisplay() {
    // Start performance measurement (Requirement 4.3, 4.4)
    const startTime = performance.now();
    
    const balanceElement = document.getElementById('total-balance');
    const total = this.getTotalBalance();
    balanceElement.textContent = `$${total.toFixed(2)}`;
    
    // End performance measurement
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    // Log performance
    console.log(`Total balance update completed in ${duration.toFixed(2)}ms`);
    
    // Warn if update exceeds 100ms threshold (Requirements 4.3, 4.4)
    if (duration > 100) {
      console.warn(`Total balance update exceeded 100ms threshold: ${duration.toFixed(2)}ms`);
    }
  }

  /**
   * Update category dropdown with default and custom categories
   * @param {Array<string>} categories - Array of category names (default + custom)
   * Requirements: 1.4, 2.3
   */
  updateCategoryDropdown(categories) {
    const categorySelect = document.getElementById('category');
    
    if (!categorySelect) {
      console.error('Category dropdown element not found');
      return;
    }

    // Store current selected value
    const currentValue = categorySelect.value;

    // Clear existing options except the placeholder
    categorySelect.innerHTML = '<option value="">Select Category</option>';

    // Get default and custom categories
    const defaultCategories = this.categoryManager.defaultCategories;
    const customCategories = this.categoryManager.getCustomCategories();

    // Add default categories with visual distinction
    defaultCategories.forEach(categoryName => {
      const option = document.createElement('option');
      option.value = categoryName;
      option.textContent = `${categoryName} (default)`;
      categorySelect.appendChild(option);
    });

    // Add custom categories with visual distinction
    customCategories.forEach(category => {
      const option = document.createElement('option');
      option.value = category.name;
      option.textContent = `${category.name} (custom)`;
      categorySelect.appendChild(option);
    });

    // Restore selected value if still valid
    const allCategoryNames = categories || this.categoryManager.getAllCategories();
    if (currentValue && allCategoryNames.includes(currentValue)) {
      categorySelect.value = currentValue;
    }
  }
}

/**
 * Visualizer - Handles pie chart rendering using Chart.js
 */
class Visualizer {
  /**
   * Initialize with Chart.js canvas element
   * @param {HTMLCanvasElement} canvasElement - Canvas element for chart rendering
   * @param {CategoryManager} categoryManager - Optional category manager for custom categories
   * @param {ThemeManager} themeManager - Optional theme manager for theme-aware colors
   */
  constructor(canvasElement, categoryManager = null, themeManager = null) {
    this.canvasElement = canvasElement;
    this.categoryManager = categoryManager;
    this.themeManager = themeManager;
    
    // Set up category color mapping
    this.categoryColors = {
      Food: '#4CAF50',      // Green
      Transport: '#2196F3', // Blue
      Fun: '#FF9800'        // Orange
    };

    // Debounce timer for chart updates
    this.updateTimer = null;
    this.debounceDelay = 100; // 100ms delay to meet NFR-2 requirement

    // Initialize Chart.js instance with pie chart configuration
    this.chart = new Chart(this.canvasElement, {
      type: 'pie',
      data: {
        labels: [],
        datasets: [{
          data: [],
          backgroundColor: []
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 15,
              font: {
                size: 12
              }
            }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const label = context.label || '';
                const value = context.parsed || 0;
                const total = context.dataset.data.reduce((sum, val) => sum + val, 0);
                const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                return `${label}: $${value.toFixed(2)} (${percentage}%)`;
              }
            }
          }
        }
      }
    });
  }

  /**
   * Update chart with transaction data (debounced)
   * @param {Array} transactions - Array of transaction objects
   */
  updateChart(transactions) {
    // Clear any pending update
    if (this.updateTimer) {
      clearTimeout(this.updateTimer);
    }

    // Debounce the update to handle rapid changes
    this.updateTimer = setTimeout(() => {
      this._performChartUpdate(transactions);
      this.updateTimer = null;
    }, this.debounceDelay);
  }

  /**
   * Perform the actual chart update
   * @param {Array} transactions - Array of transaction objects
   * @private
   */
  _performChartUpdate(transactions) {
    // Start performance measurement (Requirement 5.3)
    const startTime = performance.now();
    
    // Handle empty state
    if (!transactions || transactions.length === 0) {
      this.chart.data.labels = [];
      this.chart.data.datasets[0].data = [];
      this.chart.data.datasets[0].backgroundColor = [];
      this.chart.update();
      
      // End performance measurement
      const endTime = performance.now();
      const duration = endTime - startTime;
      console.log(`Chart update completed in ${duration.toFixed(2)}ms`);
      
      if (duration > 100) {
        console.warn(`Chart update exceeded 100ms threshold: ${duration.toFixed(2)}ms`);
      }
      
      return;
    }

    // Call aggregateByCategory to get data
    const categoryData = this.aggregateByCategory(transactions);

    // Get current theme from ThemeManager if available
    const currentTheme = this.themeManager ? this.themeManager.getCurrentTheme() : 'light';

    // Filter out categories with zero spending
    const labels = [];
    const data = [];
    const colors = [];

    Object.keys(categoryData).forEach(category => {
      if (categoryData[category].total > 0) {
        labels.push(category);
        data.push(categoryData[category].total);
        
        // Get base color
        let color = categoryData[category].color;
        
        // Adjust color if in dark mode
        if (currentTheme === 'dark' && this.categoryManager) {
          color = this.categoryManager.adjustColorForDarkMode(color);
        } else if (currentTheme === 'dark' && !this.categoryManager) {
          // Fallback for backward compatibility without categoryManager
          const darkModeColors = {
            Food: '#66BB6A',      // Lighter green
            Transport: '#42A5F5', // Lighter blue
            Fun: '#FFA726'        // Lighter orange
          };
          color = darkModeColors[category] || color;
        }
        
        colors.push(color);
      }
    });

    // Update chart labels, data, and colors
    this.chart.data.labels = labels;
    this.chart.data.datasets[0].data = data;
    this.chart.data.datasets[0].backgroundColor = colors;

    // Call chart.update() to refresh display (not recreating chart)
    this.chart.update();
    
    // End performance measurement
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    // Log performance
    console.log(`Chart update completed in ${duration.toFixed(2)}ms`);
    
    // Warn if update exceeds 100ms threshold (Requirement 5.3)
    if (duration > 100) {
      console.warn(`Chart update exceeded 100ms threshold: ${duration.toFixed(2)}ms`);
    }
  }

  /**
   * Aggregate spending by category
   * @param {Array} transactions - Array of transaction objects
   * @returns {Object} Category data object with totals, percentages, and colors
   */
  aggregateByCategory(transactions) {
    // Initialize category data with all categories (default + custom)
    const categoryData = {};
    
    // Get all categories from categoryManager if available
    if (this.categoryManager) {
      const allCategories = this.categoryManager.getAllCategories();
      allCategories.forEach(category => {
        categoryData[category] = {
          total: 0,
          percentage: 0,
          color: this.categoryManager.getCategoryColor(category)
        };
      });
    } else {
      // Fallback to default categories for backward compatibility
      categoryData.Food = { total: 0, percentage: 0, color: this.categoryColors.Food };
      categoryData.Transport = { total: 0, percentage: 0, color: this.categoryColors.Transport };
      categoryData.Fun = { total: 0, percentage: 0, color: this.categoryColors.Fun };
    }

    // Sum transaction amounts by category
    transactions.forEach(transaction => {
      if (categoryData[transaction.category]) {
        categoryData[transaction.category].total += transaction.amount;
      }
    });

    // Calculate total spending across all categories
    const totalSpending = Object.values(categoryData).reduce((sum, cat) => sum + cat.total, 0);

    // Calculate percentage of total for each category
    if (totalSpending > 0) {
      Object.keys(categoryData).forEach(category => {
        categoryData[category].percentage = (categoryData[category].total / totalSpending) * 100;
      });
    }

    return categoryData;
  }

  /**
   * Update chart colors based on theme
   * @param {string} theme - Theme mode ('light' or 'dark')
   */
  updateColorsForTheme(theme) {
    // Get current chart data
    const currentLabels = this.chart.data.labels;
    const currentData = this.chart.data.datasets[0].data;
    
    // If no data, nothing to update
    if (!currentLabels || currentLabels.length === 0) {
      return;
    }
    
    // Update background colors based on theme
    const updatedColors = [];
    
    for (const category of currentLabels) {
      let color;
      
      if (this.categoryManager) {
        // Get base color from category manager
        color = this.categoryManager.getCategoryColor(category);
        
        // Adjust for dark mode if needed
        if (theme === 'dark') {
          color = this.categoryManager.adjustColorForDarkMode(color);
        }
      } else {
        // Fallback to default colors for backward compatibility
        if (theme === 'dark') {
          // Use lighter versions of default colors for dark mode
          const darkModeColors = {
            Food: '#66BB6A',      // Lighter green
            Transport: '#42A5F5', // Lighter blue
            Fun: '#FFA726'        // Lighter orange
          };
          color = darkModeColors[category] || this.categoryColors[category];
        } else {
          color = this.categoryColors[category];
        }
      }
      
      updatedColors.push(color);
    }
    
    // Update the chart's background colors
    this.chart.data.datasets[0].backgroundColor = updatedColors;
    
    // Call chart.update() to refresh display
    this.chart.update();
  }
}

/**
 * Display validation error message below form
 * @param {string} message - Error message to display
 */
function displayError(message) {
  const errorMessageDiv = document.getElementById('error-message');
  errorMessageDiv.textContent = message;
  errorMessageDiv.style.display = 'block';
}

/**
 * Clear error message display
 */
function clearError() {
  const errorMessageDiv = document.getElementById('error-message');
  errorMessageDiv.textContent = '';
  errorMessageDiv.style.display = 'none';
}

/**
 * Set up form submission handler
 */
function setupFormHandler(expenseTracker) {
  // Get form element and input field references
  const form = document.getElementById('transaction-form');
  const itemNameInput = document.getElementById('item-name');
  const amountInput = document.getElementById('amount');
  const categorySelect = document.getElementById('category');

  // Add submit event listener to form
  form.addEventListener('submit', (event) => {
    // Prevent default form submission
    event.preventDefault();

    // Extract form values
    const itemName = itemNameInput.value;
    const amount = amountInput.value;
    const category = categorySelect.value;

    // Call expenseTracker.addTransaction with form values
    const error = expenseTracker.addTransaction(itemName, amount, category);

    // Display validation errors if creation fails
    if (error) {
      displayError(error.message);
    } else {
      // Clear form fields on successful submission
      itemNameInput.value = '';
      amountInput.value = '';
      categorySelect.value = '';

      // Clear error messages on successful submission
      clearError();

      // Focus returns to item name field
      itemNameInput.focus();
    }
  });
}

/**
 * Set up delete button event listeners
 */
function setupDeleteButtonListeners(expenseTracker) {
  // Get transaction list container
  const listContainer = document.getElementById('transaction-list');

  // Add event delegation for delete buttons on transaction list
  listContainer.addEventListener('click', (event) => {
    // Check if clicked element is a delete button
    if (event.target.classList.contains('btn-delete')) {
      // Extract transaction ID from clicked button
      const transactionId = event.target.getAttribute('data-id');
      
      // Call expenseTracker.deleteTransaction with ID
      if (transactionId) {
        expenseTracker.deleteTransaction(transactionId);
      }
    }
  });
}

/**
 * Render custom category list to DOM
 * @param {CategoryManager} categoryManager - Category manager instance
 * Requirements: 1.1, 2.1
 */
function renderCustomCategoryList(categoryManager) {
  const listContainer = document.getElementById('custom-category-list');
  
  if (!listContainer) {
    console.error('Custom category list container not found');
    return;
  }

  // Get custom categories from categoryManager
  const customCategories = categoryManager.getCustomCategories();

  // Handle empty state (no custom categories)
  if (customCategories.length === 0) {
    listContainer.innerHTML = '<p class="empty-state">No custom categories yet. Add one below!</p>';
    return;
  }

  // Create DOM elements for each category with delete button
  listContainer.innerHTML = customCategories.map(category => `
    <div class="category-item" data-category-name="${category.name}">
      <div class="category-info">
        <div class="category-color-preview" style="background-color: ${category.color};"></div>
        <span class="category-name">${category.name}</span>
      </div>
      <button class="btn-delete-category" data-category-name="${category.name}">×</button>
    </div>
  `).join('');
}

/**
 * Display category error message
 * @param {string} message - Error message to display
 */
function displayCategoryError(message) {
  const errorMessageDiv = document.getElementById('category-error-message');
  if (errorMessageDiv) {
    errorMessageDiv.textContent = message;
    errorMessageDiv.style.display = 'block';
  }
}

/**
 * Clear category error message
 */
function clearCategoryError() {
  const errorMessageDiv = document.getElementById('category-error-message');
  if (errorMessageDiv) {
    errorMessageDiv.textContent = '';
    errorMessageDiv.style.display = 'none';
  }
}

/**
 * Set up category management UI event handlers
 * @param {CategoryManager} categoryManager - Category manager instance
 * @param {ExpenseTracker} expenseTracker - Expense tracker instance
 * Requirements: 1.1, 1.2, 1.3, 1.4, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6
 */
function setupCategoryManagementUI(categoryManager, expenseTracker) {
  // Get category input field and add button references
  const categoryInput = document.getElementById('category-name-input');
  const addButton = document.getElementById('add-category-btn');
  const categoryList = document.getElementById('custom-category-list');

  if (!categoryInput || !addButton || !categoryList) {
    console.error('Category management UI elements not found');
    return;
  }

  // Add click event listener to add button
  addButton.addEventListener('click', () => {
    // Extract category name from input
    const categoryName = categoryInput.value;

    // Call categoryManager.addCustomCategory()
    const error = categoryManager.addCustomCategory(categoryName);

    // Display validation errors if creation fails
    if (error) {
      displayCategoryError(error.message);
    } else {
      // Clear input field on success
      categoryInput.value = '';

      // Clear error messages
      clearCategoryError();

      // Update category list display
      renderCustomCategoryList(categoryManager);

      // Update transaction form category dropdown
      expenseTracker.updateCategoryDropdown();

      // Focus returns to category input field
      categoryInput.focus();
    }
  });

  // Add event delegation for delete buttons on category list
  categoryList.addEventListener('click', (event) => {
    // Check if clicked element is a delete button
    if (event.target.classList.contains('btn-delete-category')) {
      // Extract category name from clicked button
      const categoryName = event.target.getAttribute('data-category-name');
      
      if (!categoryName) {
        return;
      }

      // Find all transactions with this category
      const transactions = expenseTracker.getTransactions();
      const transactionsWithCategory = transactions.filter(
        transaction => transaction.category === categoryName
      );

      // Show confirmation dialog with transaction count
      const transactionCount = transactionsWithCategory.length;
      let confirmMessage;
      
      if (transactionCount > 0) {
        confirmMessage = `This category has ${transactionCount} transaction${transactionCount > 1 ? 's' : ''}. They will be moved to Food. Continue?`;
      } else {
        confirmMessage = `Are you sure you want to delete the "${categoryName}" category?`;
      }

      const confirmed = confirm(confirmMessage);

      // Call categoryManager.deleteCustomCategory() if confirmed
      if (confirmed) {
        const error = categoryManager.deleteCustomCategory(categoryName, transactions);

        if (error) {
          displayCategoryError(error.message);
        } else {
          // Clear error messages
          clearCategoryError();

          // Update category list display
          renderCustomCategoryList(categoryManager);

          // Update transaction form category dropdown
          expenseTracker.updateCategoryDropdown();

          // Update transaction list (to show reassigned categories)
          expenseTracker.renderTransactionList();

          // Update chart
          expenseTracker.visualizer.updateChart(expenseTracker.getTransactions());
        }
      }
    }
  });

  // Allow Enter key to add category
  categoryInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      addButton.click();
    }
  });
}

/**
 * Set up sort controls UI event handlers
 * @param {SortController} sortController - Sort controller instance
 * @param {ExpenseTracker} expenseTracker - Expense tracker instance
 * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 5.2, 5.3
 */
function setupSortControls(sortController, expenseTracker) {
  // Get sort dropdown reference
  const sortDropdown = document.getElementById('sort-select');

  if (!sortDropdown) {
    console.error('Sort dropdown element not found');
    return;
  }

  // Load sort preference from sortController and set dropdown value
  const sortPreference = sortController.getSortPreference();
  const dropdownValue = `${sortPreference.criteria}-${sortPreference.order}`;
  sortDropdown.value = dropdownValue;

  // Add change event listener to dropdown
  sortDropdown.addEventListener('change', (event) => {
    // Extract selected sort criteria and order from dropdown value
    const selectedValue = event.target.value;
    const [criteria, order] = selectedValue.split('-');

    // Call sortController.setSortPreference()
    const error = sortController.setSortPreference(criteria, order);

    if (error) {
      console.error('Failed to set sort preference:', error.message);
      return;
    }

    // Call expenseTracker.renderTransactionList() with new sort
    expenseTracker.renderTransactionList(criteria, order);
  });
}

/**
 * Set up theme toggle UI event handler
 * @param {ThemeManager} themeManager - Theme manager instance
 * Requirements: 6.1, 6.2, 7.1, 7.2, 8.2, 8.3
 */
function setupThemeToggle(themeManager) {
  // Get theme toggle button reference
  const themeToggleButton = document.getElementById('theme-toggle');
  const themeIcon = themeToggleButton ? themeToggleButton.querySelector('.theme-icon') : null;

  if (!themeToggleButton || !themeIcon) {
    console.error('Theme toggle button or icon element not found');
    return;
  }

  // Update button icon/label to match saved theme (Sub-task 10.3)
  const currentTheme = themeManager.getCurrentTheme();
  updateThemeIcon(themeIcon, currentTheme);

  // Add click event listener to button (Sub-task 10.2)
  themeToggleButton.addEventListener('click', () => {
    // Call themeManager.toggleTheme()
    const newTheme = themeManager.toggleTheme();

    // Update button icon/label to reflect current theme
    updateThemeIcon(themeIcon, newTheme);
  });

  // Allow keyboard accessibility (Enter and Space keys)
  themeToggleButton.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      themeToggleButton.click();
    }
  });
}

/**
 * Update theme icon based on current theme
 * @param {HTMLElement} iconElement - Icon element to update
 * @param {string} theme - Current theme mode ('light' or 'dark')
 */
function updateThemeIcon(iconElement, theme) {
  if (theme === 'dark') {
    iconElement.textContent = '🌙'; // Moon icon for dark mode
  } else {
    iconElement.textContent = '☀️'; // Sun icon for light mode
  }
}

/**
 * Initialize application on page load
 */
function initializeApp() {
  try {
    // Initialize storage manager
    const storageManager = new LocalStorageManager('expense-tracker-transactions');

    // Check if Local Storage is available
    if (!storageManager.isStorageAvailable()) {
      alert('Local Storage is not available. This application requires Local Storage to function.');
      return;
    }

    // Initialize category manager with default categories
    const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
    
    // Load custom categories from storage
    categoryManager.customCategories = storageManager.loadCustomCategories();

    // Initialize sort controller
    const sortController = new SortController(storageManager);

    // Initialize visualizer with canvas element
    const canvasElement = document.getElementById('spending-chart');
    if (!canvasElement) {
      throw new Error('Chart canvas element not found');
    }

    // Initialize theme manager (will be used later for theme toggle)
    const themeManager = new ThemeManager(storageManager, null);

    // Create visualizer with category manager and theme manager
    const visualizer = new Visualizer(canvasElement, categoryManager, themeManager);
    
    // Update theme manager with visualizer reference
    themeManager.visualizer = visualizer;

    // Apply saved theme immediately before rendering (Sub-task 10.3)
    const savedTheme = themeManager.getCurrentTheme();
    themeManager.applyTheme(savedTheme);

    // Initialize expense tracker with all components
    const expenseTracker = new ExpenseTracker(storageManager, visualizer, categoryManager, sortController);

    // Load existing transactions from storage
    expenseTracker.transactions = storageManager.loadTransactions();

    // Update category dropdown with all categories (default + custom)
    expenseTracker.updateCategoryDropdown();

    // Render initial UI
    expenseTracker.renderTransactionList();
    expenseTracker.updateTotalDisplay();
    visualizer.updateChart(expenseTracker.transactions);

    // Render custom category list
    renderCustomCategoryList(categoryManager);

    // Set up event handlers
    setupFormHandler(expenseTracker);
    setupDeleteButtonListeners(expenseTracker);
    setupCategoryManagementUI(categoryManager, expenseTracker);
    setupSortControls(sortController, expenseTracker);
    setupThemeToggle(themeManager); // Add theme toggle setup
  } catch (error) {
    console.error('Failed to initialize application:', error);
    alert('An error occurred while initializing the application. Please refresh the page and try again.');
  }
}

/**
 * Add DOMContentLoaded event listener to call initialization when DOM is ready
 */
document.addEventListener('DOMContentLoaded', initializeApp);
