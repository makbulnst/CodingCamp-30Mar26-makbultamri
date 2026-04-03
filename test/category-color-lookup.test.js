/**
 * Unit tests for CategoryManager.getCategoryColor() method
 * Tests Requirements 1.6, 9.3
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

// Test Suite
function runTests() {
  console.log('=== CategoryManager.getCategoryColor() Tests ===\n');
  
  let passCount = 0;
  let failCount = 0;
  
  // Test 1: Get color for default category "Food"
  try {
    const storageManager = new MockStorageManager();
    const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
    
    const color = categoryManager.getCategoryColor('Food');
    
    if (color === '#4CAF50') {
      console.log('✓ Test 1 PASSED: Returns correct color for Food');
      passCount++;
    } else {
      console.error(`✗ Test 1 FAILED: Expected #4CAF50, got ${color}`);
      failCount++;
    }
  } catch (error) {
    console.error(`✗ Test 1 FAILED: ${error.message}`);
    failCount++;
  }
  
  // Test 2: Get color for default category "Transport"
  try {
    const storageManager = new MockStorageManager();
    const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
    
    const color = categoryManager.getCategoryColor('Transport');
    
    if (color === '#2196F3') {
      console.log('✓ Test 2 PASSED: Returns correct color for Transport');
      passCount++;
    } else {
      console.error(`✗ Test 2 FAILED: Expected #2196F3, got ${color}`);
      failCount++;
    }
  } catch (error) {
    console.error(`✗ Test 2 FAILED: ${error.message}`);
    failCount++;
  }
  
  // Test 3: Get color for default category "Fun"
  try {
    const storageManager = new MockStorageManager();
    const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
    
    const color = categoryManager.getCategoryColor('Fun');
    
    if (color === '#FF9800') {
      console.log('✓ Test 3 PASSED: Returns correct color for Fun');
      passCount++;
    } else {
      console.error(`✗ Test 3 FAILED: Expected #FF9800, got ${color}`);
      failCount++;
    }
  } catch (error) {
    console.error(`✗ Test 3 FAILED: ${error.message}`);
    failCount++;
  }
  
  // Test 4: Get color for custom category
  try {
    const storageManager = new MockStorageManager();
    const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
    
    // Add a custom category
    categoryManager.addCustomCategory('Healthcare');
    
    const color = categoryManager.getCategoryColor('Healthcare');
    
    // The color should be a valid hex color (starts with #)
    if (color && color.startsWith('#') && color.length === 7) {
      console.log(`✓ Test 4 PASSED: Returns valid color for custom category (${color})`);
      passCount++;
    } else {
      console.error(`✗ Test 4 FAILED: Expected valid hex color, got ${color}`);
      failCount++;
    }
  } catch (error) {
    console.error(`✗ Test 4 FAILED: ${error.message}`);
    failCount++;
  }
  
  // Test 5: Get color for non-existent category (fallback)
  try {
    const storageManager = new MockStorageManager();
    const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
    
    const color = categoryManager.getCategoryColor('NonExistent');
    
    if (color === '#9E9E9E') {
      console.log('✓ Test 5 PASSED: Returns fallback color for non-existent category');
      passCount++;
    } else {
      console.error(`✗ Test 5 FAILED: Expected #9E9E9E, got ${color}`);
      failCount++;
    }
  } catch (error) {
    console.error(`✗ Test 5 FAILED: ${error.message}`);
    failCount++;
  }
  
  // Test 6: Custom category color is deterministic
  try {
    const storageManager = new MockStorageManager();
    const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
    
    // Add a custom category
    categoryManager.addCustomCategory('Entertainment');
    const color1 = categoryManager.getCategoryColor('Entertainment');
    
    // Create a new instance and add the same category
    const storageManager2 = new MockStorageManager();
    const categoryManager2 = new CategoryManager(storageManager2, ['Food', 'Transport', 'Fun']);
    categoryManager2.addCustomCategory('Entertainment');
    const color2 = categoryManager2.getCategoryColor('Entertainment');
    
    if (color1 === color2) {
      console.log(`✓ Test 6 PASSED: Custom category color is deterministic (${color1})`);
      passCount++;
    } else {
      console.error(`✗ Test 6 FAILED: Expected same color, got ${color1} and ${color2}`);
      failCount++;
    }
  } catch (error) {
    console.error(`✗ Test 6 FAILED: ${error.message}`);
    failCount++;
  }
  
  // Test 7: Multiple custom categories have different colors
  try {
    const storageManager = new MockStorageManager();
    const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
    
    // Add multiple custom categories
    categoryManager.addCustomCategory('Healthcare');
    categoryManager.addCustomCategory('Entertainment');
    categoryManager.addCustomCategory('Education');
    
    const color1 = categoryManager.getCategoryColor('Healthcare');
    const color2 = categoryManager.getCategoryColor('Entertainment');
    const color3 = categoryManager.getCategoryColor('Education');
    
    if (color1 !== color2 && color2 !== color3 && color1 !== color3) {
      console.log('✓ Test 7 PASSED: Multiple custom categories have different colors');
      passCount++;
    } else {
      console.error(`✗ Test 7 FAILED: Expected different colors, got ${color1}, ${color2}, ${color3}`);
      failCount++;
    }
  } catch (error) {
    console.error(`✗ Test 7 FAILED: ${error.message}`);
    failCount++;
  }
  
  // Summary
  console.log('\n=== Test Summary ===');
  console.log(`Total: ${passCount + failCount}`);
  console.log(`Passed: ${passCount}`);
  console.log(`Failed: ${failCount}`);
  
  if (failCount === 0) {
    console.log('\n✓ All tests passed!');
  } else {
    console.log(`\n✗ ${failCount} test(s) failed`);
  }
}

// Run tests if in Node.js environment
if (typeof module !== 'undefined' && module.exports) {
  // Load the CategoryManager from app.js
  const fs = require('fs');
  const path = require('path');
  const appCode = fs.readFileSync(path.join(__dirname, '../js/app.js'), 'utf8');
  eval(appCode);
  
  runTests();
}
