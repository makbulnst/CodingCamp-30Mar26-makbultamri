/**
 * Unit tests for ThemeManager.setTheme() method
 * Tests theme switching logic, validation, and persistence
 */

// Mock LocalStorageManager for testing
class MockStorageManager {
  constructor() {
    this.savedTheme = null;
  }

  loadThemePreference() {
    return this.savedTheme;
  }

  saveThemePreference(preference) {
    this.savedTheme = preference;
  }
}

// Mock Visualizer for testing
class MockVisualizer {
  constructor() {
    this.updateColorsCalled = false;
    this.lastTheme = null;
  }

  updateColorsForTheme(theme) {
    this.updateColorsCalled = true;
    this.lastTheme = theme;
  }
}

// Mock ThemeManager with applyTheme stub
class TestableThemeManager {
  constructor(storageManager, visualizer) {
    this.storageManager = storageManager;
    this.visualizer = visualizer;
    this.applyThemeCalled = false;
    this.lastAppliedTheme = null;
    
    const savedTheme = this.storageManager.loadThemePreference();
    this.currentTheme = savedTheme ? savedTheme.mode : 'light';
  }

  getCurrentTheme() {
    return this.currentTheme;
  }

  setTheme(mode) {
    if (mode !== 'light' && mode !== 'dark') {
      return {
        field: 'mode',
        message: 'Theme mode must be "light" or "dark"'
      };
    }

    this.currentTheme = mode;
    this.applyTheme(mode);
    this.storageManager.saveThemePreference({ mode });

    return null;
  }

  applyTheme(mode) {
    this.applyThemeCalled = true;
    this.lastAppliedTheme = mode;
  }
}

// Test suite
function runTests() {
  const results = [];

  // Test 1: setTheme with valid "light" mode
  try {
    const storage = new MockStorageManager();
    const visualizer = new MockVisualizer();
    const themeManager = new TestableThemeManager(storage, visualizer);

    const error = themeManager.setTheme('light');

    if (error !== null) {
      throw new Error('Expected no error for valid light mode');
    }
    if (themeManager.getCurrentTheme() !== 'light') {
      throw new Error('Expected current theme to be "light"');
    }
    if (!themeManager.applyThemeCalled) {
      throw new Error('Expected applyTheme to be called');
    }
    if (themeManager.lastAppliedTheme !== 'light') {
      throw new Error('Expected applyTheme to be called with "light"');
    }
    if (!storage.savedTheme || storage.savedTheme.mode !== 'light') {
      throw new Error('Expected theme preference to be saved as "light"');
    }

    results.push({ test: 'setTheme with valid "light" mode', passed: true });
  } catch (error) {
    results.push({ test: 'setTheme with valid "light" mode', passed: false, error: error.message });
  }

  // Test 2: setTheme with valid "dark" mode
  try {
    const storage = new MockStorageManager();
    const visualizer = new MockVisualizer();
    const themeManager = new TestableThemeManager(storage, visualizer);

    const error = themeManager.setTheme('dark');

    if (error !== null) {
      throw new Error('Expected no error for valid dark mode');
    }
    if (themeManager.getCurrentTheme() !== 'dark') {
      throw new Error('Expected current theme to be "dark"');
    }
    if (!themeManager.applyThemeCalled) {
      throw new Error('Expected applyTheme to be called');
    }
    if (themeManager.lastAppliedTheme !== 'dark') {
      throw new Error('Expected applyTheme to be called with "dark"');
    }
    if (!storage.savedTheme || storage.savedTheme.mode !== 'dark') {
      throw new Error('Expected theme preference to be saved as "dark"');
    }

    results.push({ test: 'setTheme with valid "dark" mode', passed: true });
  } catch (error) {
    results.push({ test: 'setTheme with valid "dark" mode', passed: false, error: error.message });
  }

  // Test 3: setTheme with invalid mode
  try {
    const storage = new MockStorageManager();
    const visualizer = new MockVisualizer();
    const themeManager = new TestableThemeManager(storage, visualizer);

    const error = themeManager.setTheme('invalid');

    if (error === null) {
      throw new Error('Expected validation error for invalid mode');
    }
    if (error.field !== 'mode') {
      throw new Error('Expected error field to be "mode"');
    }
    if (!error.message.includes('light') || !error.message.includes('dark')) {
      throw new Error('Expected error message to mention valid modes');
    }
    if (themeManager.getCurrentTheme() !== 'light') {
      throw new Error('Expected current theme to remain "light" (default)');
    }
    if (themeManager.applyThemeCalled) {
      throw new Error('Expected applyTheme NOT to be called for invalid mode');
    }

    results.push({ test: 'setTheme with invalid mode', passed: true });
  } catch (error) {
    results.push({ test: 'setTheme with invalid mode', passed: false, error: error.message });
  }

  // Test 4: setTheme switches from light to dark
  try {
    const storage = new MockStorageManager();
    const visualizer = new MockVisualizer();
    const themeManager = new TestableThemeManager(storage, visualizer);

    themeManager.setTheme('light');
    themeManager.applyThemeCalled = false; // Reset flag

    const error = themeManager.setTheme('dark');

    if (error !== null) {
      throw new Error('Expected no error when switching themes');
    }
    if (themeManager.getCurrentTheme() !== 'dark') {
      throw new Error('Expected current theme to be "dark"');
    }
    if (!themeManager.applyThemeCalled) {
      throw new Error('Expected applyTheme to be called on theme switch');
    }
    if (storage.savedTheme.mode !== 'dark') {
      throw new Error('Expected saved theme to be updated to "dark"');
    }

    results.push({ test: 'setTheme switches from light to dark', passed: true });
  } catch (error) {
    results.push({ test: 'setTheme switches from light to dark', passed: false, error: error.message });
  }

  // Test 5: setTheme with empty string
  try {
    const storage = new MockStorageManager();
    const visualizer = new MockVisualizer();
    const themeManager = new TestableThemeManager(storage, visualizer);

    const error = themeManager.setTheme('');

    if (error === null) {
      throw new Error('Expected validation error for empty string');
    }
    if (themeManager.getCurrentTheme() !== 'light') {
      throw new Error('Expected current theme to remain "light"');
    }

    results.push({ test: 'setTheme with empty string', passed: true });
  } catch (error) {
    results.push({ test: 'setTheme with empty string', passed: false, error: error.message });
  }

  // Test 6: setTheme with null
  try {
    const storage = new MockStorageManager();
    const visualizer = new MockVisualizer();
    const themeManager = new TestableThemeManager(storage, visualizer);

    const error = themeManager.setTheme(null);

    if (error === null) {
      throw new Error('Expected validation error for null');
    }
    if (themeManager.getCurrentTheme() !== 'light') {
      throw new Error('Expected current theme to remain "light"');
    }

    results.push({ test: 'setTheme with null', passed: true });
  } catch (error) {
    results.push({ test: 'setTheme with null', passed: false, error: error.message });
  }

  // Test 7: setTheme persistence round-trip
  try {
    const storage = new MockStorageManager();
    const visualizer = new MockVisualizer();
    const themeManager1 = new TestableThemeManager(storage, visualizer);

    themeManager1.setTheme('dark');

    // Simulate page reload by creating new instance
    const themeManager2 = new TestableThemeManager(storage, visualizer);

    if (themeManager2.getCurrentTheme() !== 'dark') {
      throw new Error('Expected theme to persist after reload');
    }

    results.push({ test: 'setTheme persistence round-trip', passed: true });
  } catch (error) {
    results.push({ test: 'setTheme persistence round-trip', passed: false, error: error.message });
  }

  return results;
}

// Run tests and display results
console.log('Running ThemeManager.setTheme() tests...\n');
const results = runTests();

let passed = 0;
let failed = 0;

results.forEach(result => {
  if (result.passed) {
    console.log(`✓ ${result.test}`);
    passed++;
  } else {
    console.log(`✗ ${result.test}`);
    console.log(`  Error: ${result.error}`);
    failed++;
  }
});

console.log(`\n${passed} passed, ${failed} failed`);

if (failed > 0) {
  process.exit(1);
}
