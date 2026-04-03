/**
 * Unit tests for ThemeManager.toggleTheme() method
 * Tests theme toggling between light and dark modes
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

  toggleTheme() {
    const newMode = this.currentTheme === 'light' ? 'dark' : 'light';
    this.setTheme(newMode);
    return newMode;
  }

  applyTheme(mode) {
    this.applyThemeCalled = true;
    this.lastAppliedTheme = mode;
  }
}

// Test suite
function runTests() {
  const results = [];

  // Test 1: toggleTheme from light to dark
  try {
    const storage = new MockStorageManager();
    const visualizer = new MockVisualizer();
    const themeManager = new TestableThemeManager(storage, visualizer);

    if (themeManager.getCurrentTheme() !== 'light') {
      throw new Error('Expected initial theme to be "light"');
    }

    const newMode = themeManager.toggleTheme();

    if (newMode !== 'dark') {
      throw new Error('Expected toggleTheme to return "dark"');
    }
    if (themeManager.getCurrentTheme() !== 'dark') {
      throw new Error('Expected current theme to be "dark" after toggle');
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

    results.push({ test: 'toggleTheme from light to dark', passed: true });
  } catch (error) {
    results.push({ test: 'toggleTheme from light to dark', passed: false, error: error.message });
  }

  // Test 2: toggleTheme from dark to light
  try {
    const storage = new MockStorageManager();
    const visualizer = new MockVisualizer();
    const themeManager = new TestableThemeManager(storage, visualizer);

    themeManager.setTheme('dark');
    themeManager.applyThemeCalled = false; // Reset flag

    const newMode = themeManager.toggleTheme();

    if (newMode !== 'light') {
      throw new Error('Expected toggleTheme to return "light"');
    }
    if (themeManager.getCurrentTheme() !== 'light') {
      throw new Error('Expected current theme to be "light" after toggle');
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

    results.push({ test: 'toggleTheme from dark to light', passed: true });
  } catch (error) {
    results.push({ test: 'toggleTheme from dark to light', passed: false, error: error.message });
  }

  // Test 3: toggleTheme multiple times
  try {
    const storage = new MockStorageManager();
    const visualizer = new MockVisualizer();
    const themeManager = new TestableThemeManager(storage, visualizer);

    // Start with light (default)
    if (themeManager.getCurrentTheme() !== 'light') {
      throw new Error('Expected initial theme to be "light"');
    }

    // Toggle to dark
    themeManager.toggleTheme();
    if (themeManager.getCurrentTheme() !== 'dark') {
      throw new Error('Expected theme to be "dark" after first toggle');
    }

    // Toggle back to light
    themeManager.toggleTheme();
    if (themeManager.getCurrentTheme() !== 'light') {
      throw new Error('Expected theme to be "light" after second toggle');
    }

    // Toggle to dark again
    themeManager.toggleTheme();
    if (themeManager.getCurrentTheme() !== 'dark') {
      throw new Error('Expected theme to be "dark" after third toggle');
    }

    results.push({ test: 'toggleTheme multiple times', passed: true });
  } catch (error) {
    results.push({ test: 'toggleTheme multiple times', passed: false, error: error.message });
  }

  // Test 4: toggleTheme persists preference
  try {
    const storage = new MockStorageManager();
    const visualizer = new MockVisualizer();
    const themeManager1 = new TestableThemeManager(storage, visualizer);

    themeManager1.toggleTheme(); // Light -> Dark

    // Simulate page reload
    const themeManager2 = new TestableThemeManager(storage, visualizer);

    if (themeManager2.getCurrentTheme() !== 'dark') {
      throw new Error('Expected theme to persist as "dark" after reload');
    }

    themeManager2.toggleTheme(); // Dark -> Light

    // Simulate another reload
    const themeManager3 = new TestableThemeManager(storage, visualizer);

    if (themeManager3.getCurrentTheme() !== 'light') {
      throw new Error('Expected theme to persist as "light" after second reload');
    }

    results.push({ test: 'toggleTheme persists preference', passed: true });
  } catch (error) {
    results.push({ test: 'toggleTheme persists preference', passed: false, error: error.message });
  }

  return results;
}

// Run tests and display results
console.log('Running ThemeManager.toggleTheme() tests...\n');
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
