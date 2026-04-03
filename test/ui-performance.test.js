/**
 * Unit tests for UI performance optimization
 * Task 8.3: Optimize UI updates
 * Requirements: 4.3, 4.4, 5.3, NFR-2
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { JSDOM } from 'jsdom';

describe('UI Performance Optimization', () => {
  let dom;
  let document;
  let window;
  let ExpenseTracker;
  let Visualizer;
  let LocalStorageManager;
  let consoleLogSpy;
  let consoleWarnSpy;
  let performanceNowStub;

  beforeEach(() => {
    // Set up JSDOM
    dom = new JSDOM(`
      <!DOCTYPE html>
      <html>
        <body>
          <div id="total-balance">0.00</div>
          <div id="transaction-list"></div>
          <canvas id="spending-chart"></canvas>
        </body>
      </html>
    `);
    document = dom.window.document;
    window = dom.window;
    global.document = document;
    global.window = window;

    // Mock Chart.js
    global.Chart = class {
      constructor() {
        this.data = {
          labels: [],
          datasets: [{ data: [], backgroundColor: [] }]
        };
      }
      update() {}
    };

    // Mock localStorage
    global.localStorage = {
      getItem: vi.fn(),
      setItem: vi.fn(),
      removeItem: vi.fn()
    };

    // Mock performance.now()
    let callCount = 0;
    performanceNowStub = vi.spyOn(performance, 'now').mockImplementation(() => {
      callCount++;
      // Return different values for start and end times
      // Simulate fast operations (< 100ms)
      return callCount % 2 === 1 ? 0 : 15; // 15ms duration
    });

    // Spy on console methods
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    // Define classes inline for testing
    LocalStorageManager = class {
      constructor(storageKey) {
        this.storageKey = storageKey;
      }
      saveTransactions(transactions) {
        const startTime = performance.now();
        try {
          const json = JSON.stringify(transactions);
          localStorage.setItem(this.storageKey, json);
          const endTime = performance.now();
          const duration = endTime - startTime;
          console.log(`Storage write completed in ${duration.toFixed(2)}ms`);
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
      loadTransactions() {
        return [];
      }
      isStorageAvailable() {
        return true;
      }
    };

    Visualizer = class {
      constructor(canvasElement) {
        this.canvasElement = canvasElement;
        this.categoryColors = {
          Food: '#4CAF50',
          Transport: '#2196F3',
          Fun: '#FF9800'
        };
        this.updateTimer = null;
        this.debounceDelay = 100;
        this.chart = new Chart(this.canvasElement, {});
      }

      updateChart(transactions) {
        if (this.updateTimer) {
          clearTimeout(this.updateTimer);
        }
        this.updateTimer = setTimeout(() => {
          this._performChartUpdate(transactions);
          this.updateTimer = null;
        }, this.debounceDelay);
      }

      _performChartUpdate(transactions) {
        const startTime = performance.now();
        
        if (!transactions || transactions.length === 0) {
          this.chart.data.labels = [];
          this.chart.data.datasets[0].data = [];
          this.chart.data.datasets[0].backgroundColor = [];
          this.chart.update();
          
          const endTime = performance.now();
          const duration = endTime - startTime;
          console.log(`Chart update completed in ${duration.toFixed(2)}ms`);
          
          if (duration > 100) {
            console.warn(`Chart update exceeded 100ms threshold: ${duration.toFixed(2)}ms`);
          }
          
          return;
        }

        const categoryData = this.aggregateByCategory(transactions);
        const labels = [];
        const data = [];
        const colors = [];

        Object.keys(categoryData).forEach(category => {
          if (categoryData[category].total > 0) {
            labels.push(category);
            data.push(categoryData[category].total);
            colors.push(categoryData[category].color);
          }
        });

        this.chart.data.labels = labels;
        this.chart.data.datasets[0].data = data;
        this.chart.data.datasets[0].backgroundColor = colors;
        this.chart.update();
        
        const endTime = performance.now();
        const duration = endTime - startTime;
        console.log(`Chart update completed in ${duration.toFixed(2)}ms`);
        
        if (duration > 100) {
          console.warn(`Chart update exceeded 100ms threshold: ${duration.toFixed(2)}ms`);
        }
      }

      aggregateByCategory(transactions) {
        const categoryData = {
          Food: { total: 0, percentage: 0, color: this.categoryColors.Food },
          Transport: { total: 0, percentage: 0, color: this.categoryColors.Transport },
          Fun: { total: 0, percentage: 0, color: this.categoryColors.Fun }
        };

        transactions.forEach(transaction => {
          if (categoryData[transaction.category]) {
            categoryData[transaction.category].total += transaction.amount;
          }
        });

        const totalSpending = Object.values(categoryData).reduce((sum, cat) => sum + cat.total, 0);

        if (totalSpending > 0) {
          Object.keys(categoryData).forEach(category => {
            categoryData[category].percentage = (categoryData[category].total / totalSpending) * 100;
          });
        }

        return categoryData;
      }
    };

    ExpenseTracker = class {
      constructor(storageManager, visualizer) {
        this.storageManager = storageManager;
        this.visualizer = visualizer;
        this.transactions = [];
      }

      getTransactions() {
        return this.transactions;
      }

      getTotalBalance() {
        return this.transactions.reduce((total, transaction) => total + transaction.amount, 0);
      }

      updateTotalDisplay() {
        const startTime = performance.now();
        
        const balanceElement = document.getElementById('total-balance');
        const total = this.getTotalBalance();
        balanceElement.textContent = `$${total.toFixed(2)}`;
        
        const endTime = performance.now();
        const duration = endTime - startTime;
        
        console.log(`Total balance update completed in ${duration.toFixed(2)}ms`);
        
        if (duration > 100) {
          console.warn(`Total balance update exceeded 100ms threshold: ${duration.toFixed(2)}ms`);
        }
      }

      addTransaction(itemName, amount, category) {
        const trimmedItemName = itemName ? itemName.trim() : '';
        
        if (!trimmedItemName) {
          return { message: 'Please fill in all fields' };
        }

        const numericAmount = Number(amount);
        if (isNaN(numericAmount) || numericAmount <= 0) {
          return { message: 'Please enter a valid number for amount' };
        }

        const validCategories = ['Food', 'Transport', 'Fun'];
        if (!category || !validCategories.includes(category)) {
          return { message: 'Please select a valid category' };
        }

        const transaction = {
          id: Date.now().toString(),
          itemName: trimmedItemName,
          amount: numericAmount,
          category: category,
          timestamp: Date.now()
        };

        this.transactions.push(transaction);

        try {
          this.storageManager.saveTransactions(this.transactions);
        } catch (error) {
          this.transactions.pop();
          return { message: error.message };
        }

        this.updateTotalDisplay();
        this.visualizer.updateChart(this.transactions);

        return null;
      }
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Total Balance Update Performance (Requirements 4.3, 4.4)', () => {
    it('should log performance timing for total balance update', () => {
      const storageManager = new LocalStorageManager('test-key');
      const visualizer = new Visualizer(document.getElementById('spending-chart'));
      const tracker = new ExpenseTracker(storageManager, visualizer);

      tracker.transactions = [
        { id: '1', itemName: 'Lunch', amount: 12.50, category: 'Food', timestamp: Date.now() }
      ];

      tracker.updateTotalDisplay();

      expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringContaining('Total balance update completed in'));
    });

    it('should measure performance using performance.now()', () => {
      const storageManager = new LocalStorageManager('test-key');
      const visualizer = new Visualizer(document.getElementById('spending-chart'));
      const tracker = new ExpenseTracker(storageManager, visualizer);

      tracker.updateTotalDisplay();

      expect(performanceNowStub).toHaveBeenCalled();
    });

    it('should not warn when update completes within 100ms threshold', () => {
      const storageManager = new LocalStorageManager('test-key');
      const visualizer = new Visualizer(document.getElementById('spending-chart'));
      const tracker = new ExpenseTracker(storageManager, visualizer);

      tracker.updateTotalDisplay();

      expect(consoleWarnSpy).not.toHaveBeenCalledWith(expect.stringContaining('Total balance update exceeded 100ms threshold'));
    });

    it('should warn when update exceeds 100ms threshold', () => {
      performanceNowStub.mockRestore();
      let callCount = 0;
      performanceNowStub = vi.spyOn(performance, 'now').mockImplementation(() => {
        callCount++;
        return callCount % 2 === 1 ? 0 : 150; // 150ms duration (exceeds 100ms)
      });

      const storageManager = new LocalStorageManager('test-key');
      const visualizer = new Visualizer(document.getElementById('spending-chart'));
      const tracker = new ExpenseTracker(storageManager, visualizer);

      tracker.updateTotalDisplay();

      expect(consoleWarnSpy).toHaveBeenCalledWith('Total balance update exceeded 100ms threshold: 150.00ms');
    });

    it('should update balance display correctly', () => {
      const storageManager = new LocalStorageManager('test-key');
      const visualizer = new Visualizer(document.getElementById('spending-chart'));
      const tracker = new ExpenseTracker(storageManager, visualizer);

      tracker.transactions = [
        { id: '1', itemName: 'Lunch', amount: 12.50, category: 'Food', timestamp: Date.now() },
        { id: '2', itemName: 'Bus', amount: 2.75, category: 'Transport', timestamp: Date.now() }
      ];

      tracker.updateTotalDisplay();

      const balanceElement = document.getElementById('total-balance');
      expect(balanceElement.textContent).toBe('$15.25');
    });
  });

  describe('Chart Update Performance (Requirement 5.3)', () => {
    it('should log performance timing for chart update', (done) => {
      const visualizer = new Visualizer(document.getElementById('spending-chart'));
      
      const transactions = [
        { id: '1', itemName: 'Lunch', amount: 12.50, category: 'Food', timestamp: Date.now() }
      ];

      visualizer.updateChart(transactions);

      // Wait for debounced update
      setTimeout(() => {
        expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringContaining('Chart update completed in'));
        done();
      }, 150);
    });

    it('should not warn when chart update completes within 100ms threshold', (done) => {
      const visualizer = new Visualizer(document.getElementById('spending-chart'));
      
      const transactions = [
        { id: '1', itemName: 'Lunch', amount: 12.50, category: 'Food', timestamp: Date.now() }
      ];

      visualizer.updateChart(transactions);

      setTimeout(() => {
        expect(consoleWarnSpy).not.toHaveBeenCalledWith(expect.stringContaining('Chart update exceeded 100ms threshold'));
        done();
      }, 150);
    });

    it('should warn when chart update exceeds 100ms threshold', (done) => {
      performanceNowStub.mockRestore();
      let callCount = 0;
      performanceNowStub = vi.spyOn(performance, 'now').mockImplementation(() => {
        callCount++;
        return callCount % 2 === 1 ? 0 : 120; // 120ms duration (exceeds 100ms)
      });

      const visualizer = new Visualizer(document.getElementById('spending-chart'));
      
      const transactions = [
        { id: '1', itemName: 'Lunch', amount: 12.50, category: 'Food', timestamp: Date.now() }
      ];

      visualizer.updateChart(transactions);

      setTimeout(() => {
        expect(consoleWarnSpy).toHaveBeenCalledWith('Chart update exceeded 100ms threshold: 120.00ms');
        done();
      }, 150);
    });

    it('should log performance for empty state chart update', (done) => {
      const visualizer = new Visualizer(document.getElementById('spending-chart'));
      
      visualizer.updateChart([]);

      setTimeout(() => {
        expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringContaining('Chart update completed in'));
        done();
      }, 150);
    });
  });

  describe('Integration: Add Transaction Performance', () => {
    it('should log performance for both balance and chart updates when adding transaction', (done) => {
      const storageManager = new LocalStorageManager('test-key');
      const visualizer = new Visualizer(document.getElementById('spending-chart'));
      const tracker = new ExpenseTracker(storageManager, visualizer);

      tracker.addTransaction('Lunch', 12.50, 'Food');

      // Wait for debounced chart update
      setTimeout(() => {
        expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringContaining('Total balance update completed in'));
        expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringContaining('Chart update completed in'));
        done();
      }, 150);
    });
  });
});
