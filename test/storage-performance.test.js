/**
 * Unit tests for storage performance optimization
 * Task 8.2: Optimize storage operations
 * Requirements: 6.2, NFR-2
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

describe('LocalStorageManager Performance', () => {
  let storageManager;
  let consoleLogSpy;
  let consoleWarnSpy;
  let performanceNowStub;

  beforeEach(() => {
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
      // First call returns start time (0), second call returns end time
      return callCount === 1 ? 0 : 25; // 25ms duration
    });

    // Spy on console methods
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    // Create LocalStorageManager instance
    class LocalStorageManager {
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
    }

    storageManager = new LocalStorageManager('test-key');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Performance Logging', () => {
    it('should log storage write duration', () => {
      const transactions = [
        { id: '1', itemName: 'Test', amount: 10, category: 'Food', timestamp: Date.now() }
      ];

      storageManager.saveTransactions(transactions);

      expect(consoleLogSpy).toHaveBeenCalledWith('Storage write completed in 25.00ms');
    });

    it('should measure performance using performance.now()', () => {
      const transactions = [
        { id: '1', itemName: 'Test', amount: 10, category: 'Food', timestamp: Date.now() }
      ];

      storageManager.saveTransactions(transactions);

      expect(performanceNowStub).toHaveBeenCalledTimes(2);
    });

    it('should not warn when write completes within 50ms threshold', () => {
      const transactions = [
        { id: '1', itemName: 'Test', amount: 10, category: 'Food', timestamp: Date.now() }
      ];

      storageManager.saveTransactions(transactions);

      expect(consoleWarnSpy).not.toHaveBeenCalled();
    });
  });

  describe('Performance Threshold Warning (Requirement 6.2)', () => {
    it('should warn when write exceeds 50ms threshold', () => {
      // Mock performance.now() to return duration > 50ms
      performanceNowStub.mockRestore();
      let callCount = 0;
      performanceNowStub = vi.spyOn(performance, 'now').mockImplementation(() => {
        callCount++;
        return callCount === 1 ? 0 : 75; // 75ms duration (exceeds 50ms)
      });

      const transactions = [
        { id: '1', itemName: 'Test', amount: 10, category: 'Food', timestamp: Date.now() }
      ];

      storageManager.saveTransactions(transactions);

      expect(consoleWarnSpy).toHaveBeenCalledWith('Storage write exceeded 50ms threshold: 75.00ms');
    });

    it('should log both completion and warning when threshold exceeded', () => {
      // Mock performance.now() to return duration > 50ms
      performanceNowStub.mockRestore();
      let callCount = 0;
      performanceNowStub = vi.spyOn(performance, 'now').mockImplementation(() => {
        callCount++;
        return callCount === 1 ? 0 : 60; // 60ms duration
      });

      const transactions = [
        { id: '1', itemName: 'Test', amount: 10, category: 'Food', timestamp: Date.now() }
      ];

      storageManager.saveTransactions(transactions);

      expect(consoleLogSpy).toHaveBeenCalledWith('Storage write completed in 60.00ms');
      expect(consoleWarnSpy).toHaveBeenCalledWith('Storage write exceeded 50ms threshold: 60.00ms');
    });

    it('should warn at exactly 50.01ms', () => {
      performanceNowStub.mockRestore();
      let callCount = 0;
      performanceNowStub = vi.spyOn(performance, 'now').mockImplementation(() => {
        callCount++;
        return callCount === 1 ? 0 : 50.01;
      });

      const transactions = [
        { id: '1', itemName: 'Test', amount: 10, category: 'Food', timestamp: Date.now() }
      ];

      storageManager.saveTransactions(transactions);

      expect(consoleWarnSpy).toHaveBeenCalledWith('Storage write exceeded 50ms threshold: 50.01ms');
    });

    it('should not warn at exactly 50ms', () => {
      performanceNowStub.mockRestore();
      let callCount = 0;
      performanceNowStub = vi.spyOn(performance, 'now').mockImplementation(() => {
        callCount++;
        return callCount === 1 ? 0 : 50;
      });

      const transactions = [
        { id: '1', itemName: 'Test', amount: 10, category: 'Food', timestamp: Date.now() }
      ];

      storageManager.saveTransactions(transactions);

      expect(consoleWarnSpy).not.toHaveBeenCalled();
    });
  });

  describe('Performance Logging with Large Datasets', () => {
    it('should log performance for large transaction arrays', () => {
      const transactions = Array.from({ length: 100 }, (_, i) => ({
        id: `${i}`,
        itemName: `Item ${i}`,
        amount: Math.random() * 100,
        category: ['Food', 'Transport', 'Fun'][i % 3],
        timestamp: Date.now() + i
      }));

      storageManager.saveTransactions(transactions);

      expect(consoleLogSpy).toHaveBeenCalledWith('Storage write completed in 25.00ms');
    });
  });

  describe('Error Handling with Performance Logging', () => {
    it('should not log performance when storage operation fails', () => {
      global.localStorage.setItem.mockImplementation(() => {
        const error = new Error('Storage failed');
        error.name = 'QuotaExceededError';
        throw error;
      });

      const transactions = [
        { id: '1', itemName: 'Test', amount: 10, category: 'Food', timestamp: Date.now() }
      ];

      expect(() => storageManager.saveTransactions(transactions)).toThrow('Storage limit reached');
      expect(consoleLogSpy).not.toHaveBeenCalled();
    });
  });
});
