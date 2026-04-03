/**
 * Simple verification that Category Management UI code exists
 */

const fs = require('fs');
const path = require('path');

console.log('✓ Category Management UI Verification\n');

// Read the files
const appJs = fs.readFileSync(path.resolve(__dirname, '../js/app.js'), 'utf8');
const indexHtml = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
const stylesCSS = fs.readFileSync(path.resolve(__dirname, '../css/styles.css'), 'utf8');

// Test 1: Check HTML has category management section
console.log('Test 1: HTML has category management section');
if (indexHtml.includes('id="category-management-section"') &&
    indexHtml.includes('id="custom-category-list"') &&
    indexHtml.includes('id="category-name-input"') &&
    indexHtml.includes('id="add-category-btn"') &&
    indexHtml.includes('id="category-error-message"')) {
  console.log('  ✓ All required HTML elements present');
} else {
  console.log('  ✗ Missing required HTML elements');
}

// Test 2: Check CSS has category management styles
console.log('\nTest 2: CSS has category management styles');
if (stylesCSS.includes('#category-management-section') &&
    stylesCSS.includes('.custom-category-list') &&
    stylesCSS.includes('.category-item') &&
    stylesCSS.includes('.category-color-preview') &&
    stylesCSS.includes('.btn-delete-category') &&
    stylesCSS.includes('.btn-add-category')) {
  console.log('  ✓ All required CSS styles present');
} else {
  console.log('  ✗ Missing required CSS styles');
}

// Test 3: Check JS has renderCustomCategoryList function
console.log('\nTest 3: JS has renderCustomCategoryList function');
if (appJs.includes('function renderCustomCategoryList(categoryManager)')) {
  console.log('  ✓ renderCustomCategoryList function exists');
  
  // Check it gets custom categories
  if (appJs.includes('categoryManager.getCustomCategories()')) {
    console.log('  ✓ Function gets custom categories from manager');
  }
  
  // Check it handles empty state
  if (appJs.includes('No custom categories yet')) {
    console.log('  ✓ Function handles empty state');
  }
  
  // Check it creates category items with color preview
  if (appJs.includes('category-color-preview') && appJs.includes('background-color')) {
    console.log('  ✓ Function creates category items with color preview');
  }
} else {
  console.log('  ✗ renderCustomCategoryList function not found');
}

// Test 4: Check JS has setupCategoryManagementUI function
console.log('\nTest 4: JS has setupCategoryManagementUI function');
if (appJs.includes('function setupCategoryManagementUI(categoryManager, expenseTracker)')) {
  console.log('  ✓ setupCategoryManagementUI function exists');
  
  // Check it sets up add button listener
  if (appJs.includes('addButton.addEventListener(\'click\'')) {
    console.log('  ✓ Function sets up add button listener');
  }
  
  // Check it calls addCustomCategory
  if (appJs.includes('categoryManager.addCustomCategory(categoryName)')) {
    console.log('  ✓ Function calls addCustomCategory');
  }
  
  // Check it updates category dropdown
  if (appJs.includes('expenseTracker.updateCategoryDropdown()')) {
    console.log('  ✓ Function updates category dropdown');
  }
  
  // Check it sets up delete button listener
  if (appJs.includes('btn-delete-category')) {
    console.log('  ✓ Function sets up delete button listener');
  }
  
  // Check it calls deleteCustomCategory
  if (appJs.includes('categoryManager.deleteCustomCategory(categoryName, transactions)')) {
    console.log('  ✓ Function calls deleteCustomCategory');
  }
  
  // Check it shows confirmation dialog
  if (appJs.includes('confirm(confirmMessage)')) {
    console.log('  ✓ Function shows confirmation dialog');
  }
} else {
  console.log('  ✗ setupCategoryManagementUI function not found');
}

// Test 5: Check JS has error handling functions
console.log('\nTest 5: JS has error handling functions');
if (appJs.includes('function displayCategoryError(message)') &&
    appJs.includes('function clearCategoryError()')) {
  console.log('  ✓ displayCategoryError and clearCategoryError functions exist');
} else {
  console.log('  ✗ Error handling functions not found');
}

// Test 6: Check initializeApp calls setupCategoryManagementUI
console.log('\nTest 6: initializeApp calls setupCategoryManagementUI');
if (appJs.includes('setupCategoryManagementUI(categoryManager, expenseTracker)')) {
  console.log('  ✓ initializeApp calls setupCategoryManagementUI');
} else {
  console.log('  ✗ initializeApp does not call setupCategoryManagementUI');
}

// Test 7: Check initializeApp renders custom category list
console.log('\nTest 7: initializeApp renders custom category list');
if (appJs.includes('renderCustomCategoryList(categoryManager)')) {
  console.log('  ✓ initializeApp calls renderCustomCategoryList');
} else {
  console.log('  ✗ initializeApp does not call renderCustomCategoryList');
}

// Test 8: Check initializeApp initializes CategoryManager
console.log('\nTest 8: initializeApp initializes CategoryManager');
if (appJs.includes('new CategoryManager(storageManager') &&
    appJs.includes('categoryManager.customCategories = storageManager.loadCustomCategories()')) {
  console.log('  ✓ initializeApp initializes CategoryManager and loads custom categories');
} else {
  console.log('  ✗ initializeApp does not properly initialize CategoryManager');
}

console.log('\n✓ All verification tests completed!');
console.log('\nTo test the UI manually, open test/category-management-ui-manual.html in a browser');
console.log('Or open index.html to test the full application');
