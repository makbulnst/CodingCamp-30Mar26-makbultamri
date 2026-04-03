/**
 * Simple test runner for CategoryManager - Task 1.2
 * Tests custom category creation logic without vitest
 */

// Mock LocalStorageManager for testing
class MockStorageManager {
  constructor() {
    this.customCategories = [];
  }
  
  saveCustomCategories(categories) {
    this.customCategories = categories;
  }
  
  loadCustomCategories() {
    return this.customCategories;
  }
}

// CategoryManager class (copied from app.js for testing)
class CategoryManager {
  constructor(storageManager, defaultCategories) {
    this.storageManager = storageManager;
    this.defaultCategories = defaultCategories || [];
    this.customCategories = [];
  }

  getAllCategories() {
    return [...this.defaultCategories, ...this.customCategories.map(cat => cat.name)];
  }

  getCustomCategories() {
    return this.customCategories;
  }

  isDefaultCategory(name) {
    return this.defaultCategories.includes(name);
  }

  addCustomCategory(name) {
    const trimmedName = name ? name.trim() : '';
    
    if (!trimmedName) {
      return { message: 'Category name cannot be empty' };
    }

    const allCategories = this.getAllCategories();
    const isDuplicate = allCategories.some(
      existingCategory => existingCategory.toLowerCase() === trimmedName.toLowerCase()
    );
    
    if (isDuplicate) {
      return { message: 'A category with this name already exists' };
    }

    const color = this.generateColor(trimmedName);

    const newCategory = {
      name: trimmedName,
      color: color
    };
    this.customCategories.push(newCategory);

    this.storageManager.saveCustomCategories(this.customCategories);

    return null;
  }

  generateColor(categoryName) {
    let hash = 0;
    for (let i = 0; i < categoryName.length; i++) {
      hash = categoryName.charCodeAt(i) + ((hash << 5) - hash);
      hash = hash & hash;
    }
    
    const hue = Math.abs(hash % 360);
    
    const avoidRanges = [
      [110, 130],
      [200, 220],
      [20, 40]
    ];
    
    let adjustedHue = hue;
    for (const [min, max] of avoidRanges) {
      if (adjustedHue >= min && adjustedHue <= max) {
        adjustedHue = (adjustedHue + 40) % 360;
      }
    }
    
    const saturation = 65;
    const lightness = 50;
    
    return this.hslToHex(adjustedHue, saturation, lightness);
  }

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
}

// Test utilities
let testsPassed = 0;
let testsFailed = 0;

function assert(condition, message) {
  if (condition) {
    testsPassed++;
    console.log(`✓ ${message}`);
  } else {
    testsFailed++;
    console.log(`✗ ${message}`);
  }
}

function assertEqual(actual, expected, message) {
  if (JSON.stringify(actual) === JSON.stringify(expected)) {
    testsPassed++;
    console.log(`✓ ${message}`);
  } else {
    testsFailed++;
    console.log(`✗ ${message}`);
    console.log(`  Expected: ${JSON.stringify(expected)}`);
    console.log(`  Actual: ${JSON.stringify(actual)}`);
  }
}

function assertMatch(actual, pattern, message) {
  if (pattern.test(actual)) {
    testsPassed++;
    console.log(`✓ ${message}`);
  } else {
    testsFailed++;
    console.log(`✗ ${message}`);
    console.log(`  Expected to match: ${pattern}`);
    console.log(`  Actual: ${actual}`);
  }
}

// Run tests
console.log('\n=== CategoryManager Tests - Task 1.2 ===\n');

const defaultCategories = ['Food', 'Transport', 'Fun'];
let storageManager;
let categoryManager;

// Test 1: Add valid custom category (Requirement 1.2)
console.log('Test 1: Add valid custom category');
storageManager = new MockStorageManager();
categoryManager = new CategoryManager(storageManager, defaultCategories);
const result1 = categoryManager.addCustomCategory('Healthcare');
assertEqual(result1, null, 'Should return null for valid category');
assertEqual(categoryManager.getCustomCategories().length, 1, 'Should have 1 custom category');
assertEqual(categoryManager.getCustomCategories()[0].name, 'Healthcare', 'Category name should be Healthcare');
assertMatch(categoryManager.getCustomCategories()[0].color, /^#[0-9a-f]{6}$/i, 'Color should be valid hex');

// Test 2: Trim whitespace from category name (Requirement 1.2)
console.log('\nTest 2: Trim whitespace from category name');
storageManager = new MockStorageManager();
categoryManager = new CategoryManager(storageManager, defaultCategories);
const result2 = categoryManager.addCustomCategory('  Entertainment  ');
assertEqual(result2, null, 'Should return null for valid category with whitespace');
assertEqual(categoryManager.getCustomCategories()[0].name, 'Entertainment', 'Should trim whitespace');

// Test 3: Reject empty category name (Requirement 1.2)
console.log('\nTest 3: Reject empty category name');
storageManager = new MockStorageManager();
categoryManager = new CategoryManager(storageManager, defaultCategories);
const result3 = categoryManager.addCustomCategory('');
assertEqual(result3, { message: 'Category name cannot be empty' }, 'Should reject empty name');
assertEqual(categoryManager.getCustomCategories().length, 0, 'Should have 0 custom categories');

// Test 4: Reject whitespace-only category name (Requirement 1.2)
console.log('\nTest 4: Reject whitespace-only category name');
storageManager = new MockStorageManager();
categoryManager = new CategoryManager(storageManager, defaultCategories);
const result4 = categoryManager.addCustomCategory('   ');
assertEqual(result4, { message: 'Category name cannot be empty' }, 'Should reject whitespace-only name');
assertEqual(categoryManager.getCustomCategories().length, 0, 'Should have 0 custom categories');

// Test 5: Reject duplicate custom category (case-insensitive) (Requirement 1.3)
console.log('\nTest 5: Reject duplicate custom category (case-insensitive)');
storageManager = new MockStorageManager();
categoryManager = new CategoryManager(storageManager, defaultCategories);
categoryManager.addCustomCategory('Healthcare');
const result5 = categoryManager.addCustomCategory('healthcare');
assertEqual(result5, { message: 'A category with this name already exists' }, 'Should reject duplicate');
assertEqual(categoryManager.getCustomCategories().length, 1, 'Should still have 1 custom category');

// Test 6: Reject duplicate default category (case-insensitive) (Requirement 1.3)
console.log('\nTest 6: Reject duplicate default category (case-insensitive)');
storageManager = new MockStorageManager();
categoryManager = new CategoryManager(storageManager, defaultCategories);
const result6 = categoryManager.addCustomCategory('food');
assertEqual(result6, { message: 'A category with this name already exists' }, 'Should reject default category name');
assertEqual(categoryManager.getCustomCategories().length, 0, 'Should have 0 custom categories');

// Test 7: Persist custom categories to storage (Requirement 1.5)
console.log('\nTest 7: Persist custom categories to storage');
storageManager = new MockStorageManager();
categoryManager = new CategoryManager(storageManager, defaultCategories);
categoryManager.addCustomCategory('Healthcare');
assertEqual(storageManager.customCategories.length, 1, 'Should persist to storage');
assertEqual(storageManager.customCategories[0].name, 'Healthcare', 'Persisted name should match');

// Test 8: Generate color is deterministic (Requirement 1.6)
console.log('\nTest 8: Generate color is deterministic');
storageManager = new MockStorageManager();
categoryManager = new CategoryManager(storageManager, defaultCategories);
const color1 = categoryManager.generateColor('Healthcare');
const color2 = categoryManager.generateColor('Healthcare');
assertEqual(color1, color2, 'Same name should generate same color');

// Test 9: Different names generate different colors
console.log('\nTest 9: Different names generate different colors');
storageManager = new MockStorageManager();
categoryManager = new CategoryManager(storageManager, defaultCategories);
const colorA = categoryManager.generateColor('Healthcare');
const colorB = categoryManager.generateColor('Entertainment');
assert(colorA !== colorB, 'Different names should generate different colors');

// Test 10: HSL to Hex conversion
console.log('\nTest 10: HSL to Hex conversion');
storageManager = new MockStorageManager();
categoryManager = new CategoryManager(storageManager, defaultCategories);
const red = categoryManager.hslToHex(0, 100, 50);
const green = categoryManager.hslToHex(120, 100, 50);
const blue = categoryManager.hslToHex(240, 100, 50);
assertEqual(red, '#ff0000', 'Red should be #ff0000');
assertEqual(green, '#00ff00', 'Green should be #00ff00');
assertEqual(blue, '#0000ff', 'Blue should be #0000ff');

// Summary
console.log('\n=== Test Summary ===');
console.log(`Passed: ${testsPassed}`);
console.log(`Failed: ${testsFailed}`);
console.log(`Total: ${testsPassed + testsFailed}`);

if (testsFailed === 0) {
  console.log('\n✓ All tests passed!');
  process.exit(0);
} else {
  console.log('\n✗ Some tests failed!');
  process.exit(1);
}
