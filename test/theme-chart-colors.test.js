/**
 * Unit tests for Visualizer.updateColorsForTheme() method
 * Tests Requirements 6.3, 7.2
 */

describe('Visualizer - updateColorsForTheme', () => {
  let visualizer;
  let categoryManager;
  let storageManager;
  let canvasElement;

  beforeEach(() => {
    // Create canvas element
    canvasElement = document.createElement('canvas');
    canvasElement.id = 'test-chart';
    document.body.appendChild(canvasElement);

    // Create storage manager
    storageManager = new LocalStorageManager('test-theme-chart-colors');
    storageManager.clearAll();

    // Create category manager with default categories
    categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);

    // Create visualizer with category manager
    visualizer = new Visualizer(canvasElement, categoryManager);
  });

  afterEach(() => {
    // Clean up
    if (canvasElement && canvasElement.parentNode) {
      canvasElement.parentNode.removeChild(canvasElement);
    }
    storageManager.clearAll();
  });

  describe('updateColorsForTheme with default categories', () => {
    it('should update chart colors to light mode colors', () => {
      // Arrange: Set up chart with some data
      const transactions = [
        { id: '1', itemName: 'Groceries', amount: 50, category: 'Food', timestamp: Date.now() },
        { id: '2', itemName: 'Bus', amount: 20, category: 'Transport', timestamp: Date.now() },
        { id: '3', itemName: 'Movie', amount: 15, category: 'Fun', timestamp: Date.now() }
      ];
      visualizer.updateChart(transactions);

      // Wait for debounced update
      return new Promise(resolve => {
        setTimeout(() => {
          // Act: Update colors for light theme
          visualizer.updateColorsForTheme('light');

          // Assert: Check that colors are light mode colors
          const colors = visualizer.chart.data.datasets[0].backgroundColor;
          expect(colors).toContain('#4CAF50'); // Food - green
          expect(colors).toContain('#2196F3'); // Transport - blue
          expect(colors).toContain('#FF9800'); // Fun - orange

          resolve();
        }, 150);
      });
    });

    it('should update chart colors to dark mode colors', () => {
      // Arrange: Set up chart with some data
      const transactions = [
        { id: '1', itemName: 'Groceries', amount: 50, category: 'Food', timestamp: Date.now() },
        { id: '2', itemName: 'Bus', amount: 20, category: 'Transport', timestamp: Date.now() },
        { id: '3', itemName: 'Movie', amount: 15, category: 'Fun', timestamp: Date.now() }
      ];
      visualizer.updateChart(transactions);

      // Wait for debounced update
      return new Promise(resolve => {
        setTimeout(() => {
          // Act: Update colors for dark theme
          visualizer.updateColorsForTheme('dark');

          // Assert: Check that colors are dark mode colors (lighter versions)
          const colors = visualizer.chart.data.datasets[0].backgroundColor;
          expect(colors).toContain('#66BB6A'); // Food - lighter green
          expect(colors).toContain('#42A5F5'); // Transport - lighter blue
          expect(colors).toContain('#FFA726'); // Fun - lighter orange

          resolve();
        }, 150);
      });
    });

    it('should handle empty chart gracefully', () => {
      // Arrange: Empty chart
      visualizer.updateChart([]);

      // Wait for debounced update
      return new Promise(resolve => {
        setTimeout(() => {
          // Act: Update colors for dark theme
          visualizer.updateColorsForTheme('dark');

          // Assert: Should not throw error, chart should remain empty
          expect(visualizer.chart.data.labels.length).toBe(0);
          expect(visualizer.chart.data.datasets[0].data.length).toBe(0);

          resolve();
        }, 150);
      });
    });
  });

  describe('updateColorsForTheme with custom categories', () => {
    it('should update custom category colors for light mode', () => {
      // Arrange: Add custom category
      categoryManager.addCustomCategory('Healthcare');
      const customColor = categoryManager.getCategoryColor('Healthcare');

      const transactions = [
        { id: '1', itemName: 'Doctor', amount: 100, category: 'Healthcare', timestamp: Date.now() },
        { id: '2', itemName: 'Groceries', amount: 50, category: 'Food', timestamp: Date.now() }
      ];
      visualizer.updateChart(transactions);

      // Wait for debounced update
      return new Promise(resolve => {
        setTimeout(() => {
          // Act: Update colors for light theme
          visualizer.updateColorsForTheme('light');

          // Assert: Check that custom category has its base color
          const colors = visualizer.chart.data.datasets[0].backgroundColor;
          expect(colors).toContain(customColor);
          expect(colors).toContain('#4CAF50'); // Food

          resolve();
        }, 150);
      });
    });

    it('should adjust custom category colors for dark mode', () => {
      // Arrange: Add custom category
      categoryManager.addCustomCategory('Healthcare');
      const baseColor = categoryManager.getCategoryColor('Healthcare');
      const darkModeColor = categoryManager.adjustColorForDarkMode(baseColor);

      const transactions = [
        { id: '1', itemName: 'Doctor', amount: 100, category: 'Healthcare', timestamp: Date.now() },
        { id: '2', itemName: 'Groceries', amount: 50, category: 'Food', timestamp: Date.now() }
      ];
      visualizer.updateChart(transactions);

      // Wait for debounced update
      return new Promise(resolve => {
        setTimeout(() => {
          // Act: Update colors for dark theme
          visualizer.updateColorsForTheme('dark');

          // Assert: Check that custom category has adjusted dark mode color
          const colors = visualizer.chart.data.datasets[0].backgroundColor;
          expect(colors).toContain(darkModeColor);
          expect(colors).toContain('#66BB6A'); // Food - dark mode

          resolve();
        }, 150);
      });
    });

    it('should handle multiple custom categories in dark mode', () => {
      // Arrange: Add multiple custom categories
      categoryManager.addCustomCategory('Healthcare');
      categoryManager.addCustomCategory('Entertainment');
      
      const healthcareColor = categoryManager.getCategoryColor('Healthcare');
      const entertainmentColor = categoryManager.getCategoryColor('Entertainment');
      const healthcareDark = categoryManager.adjustColorForDarkMode(healthcareColor);
      const entertainmentDark = categoryManager.adjustColorForDarkMode(entertainmentColor);

      const transactions = [
        { id: '1', itemName: 'Doctor', amount: 100, category: 'Healthcare', timestamp: Date.now() },
        { id: '2', itemName: 'Concert', amount: 75, category: 'Entertainment', timestamp: Date.now() },
        { id: '3', itemName: 'Groceries', amount: 50, category: 'Food', timestamp: Date.now() }
      ];
      visualizer.updateChart(transactions);

      // Wait for debounced update
      return new Promise(resolve => {
        setTimeout(() => {
          // Act: Update colors for dark theme
          visualizer.updateColorsForTheme('dark');

          // Assert: Check that all custom categories have adjusted colors
          const colors = visualizer.chart.data.datasets[0].backgroundColor;
          expect(colors).toContain(healthcareDark);
          expect(colors).toContain(entertainmentDark);
          expect(colors).toContain('#66BB6A'); // Food - dark mode

          resolve();
        }, 150);
      });
    });
  });

  describe('updateColorsForTheme backward compatibility', () => {
    it('should work without categoryManager (backward compatibility)', () => {
      // Arrange: Create visualizer without category manager
      const visualizerNoManager = new Visualizer(canvasElement);
      
      const transactions = [
        { id: '1', itemName: 'Groceries', amount: 50, category: 'Food', timestamp: Date.now() },
        { id: '2', itemName: 'Bus', amount: 20, category: 'Transport', timestamp: Date.now() }
      ];
      visualizerNoManager.updateChart(transactions);

      // Wait for debounced update
      return new Promise(resolve => {
        setTimeout(() => {
          // Act: Update colors for dark theme
          visualizerNoManager.updateColorsForTheme('dark');

          // Assert: Should use fallback dark mode colors
          const colors = visualizerNoManager.chart.data.datasets[0].backgroundColor;
          expect(colors).toContain('#66BB6A'); // Food - lighter green
          expect(colors).toContain('#42A5F5'); // Transport - lighter blue

          resolve();
        }, 150);
      });
    });
  });

  describe('updateColorsForTheme theme switching', () => {
    it('should switch from light to dark and back to light', () => {
      // Arrange: Set up chart with data
      const transactions = [
        { id: '1', itemName: 'Groceries', amount: 50, category: 'Food', timestamp: Date.now() }
      ];
      visualizer.updateChart(transactions);

      // Wait for debounced update
      return new Promise(resolve => {
        setTimeout(() => {
          // Act: Switch to dark mode
          visualizer.updateColorsForTheme('dark');
          let colors = visualizer.chart.data.datasets[0].backgroundColor;
          expect(colors).toContain('#66BB6A'); // Dark mode color

          // Act: Switch back to light mode
          visualizer.updateColorsForTheme('light');
          colors = visualizer.chart.data.datasets[0].backgroundColor;
          expect(colors).toContain('#4CAF50'); // Light mode color

          resolve();
        }, 150);
      });
    });
  });
});
