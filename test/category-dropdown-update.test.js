/**
 * Unit tests for ExpenseTracker.updateCategoryDropdown method
 * Tests Requirements 1.4, 2.3
 */

// Mock DOM setup
function setupDOM() {
  document.body.innerHTML = `
    <select id="category">
      <option value="">Select Category</option>
      <option value="Food">Food</option>
      <option value="Transport">Transport</option>
      <option value="Fun">Fun</option>
    </select>
  `;
}

// Mock LocalStorageManager
class MockStorageManager {
  constructor() {
    this.data = {};
  }
  
  saveCustomCategories(categories) {
    this.data.customCategories = categories;
  }
  
  loadCustomCategories() {
    return this.data.customCategories || [];
  }
}

// Import classes (in browser environment, these are already loaded)
// For Node.js testing, you would need to import them

console.log('Starting ExpenseTracker.updateCategoryDropdown tests...\n');

// Test 1: Update dropdown with no custom categories
console.log('Test 1: Update dropdown with no custom categories');
setupDOM();
const storageManager1 = new MockStorageManager();
const categoryManager1 = new CategoryManager(storageManager1, ['Food', 'Transport', 'Fun']);
const sortController1 = new SortController(storageManager1);
const visualizer1 = { updateChart: () => {} };
const tracker1 = new ExpenseTracker(storageManager1, visualizer1, categoryManager1, sortController1);

tracker1.updateCategoryDropdown();

const select1 = document.getElementById('category');
const options1 = Array.from(select1.options).map(opt => ({ value: opt.value, text: opt.textContent }));

console.log('Options:', options1);
console.assert(options1.length === 4, 'Should have 4 options (placeholder + 3 defaults)');
console.assert(options1[0].value === '', 'First option should be placeholder');
console.assert(options1[1].text === 'Food (default)', 'Food should be marked as default');
console.assert(options1[2].text === 'Transport (default)', 'Transport should be marked as default');
console.assert(options1[3].text === 'Fun (default)', 'Fun should be marked as default');
console.log('✓ Test 1 passed\n');

// Test 2: Update dropdown with custom categories
console.log('Test 2: Update dropdown with custom categories');
setupDOM();
const storageManager2 = new MockStorageManager();
const categoryManager2 = new CategoryManager(storageManager2, ['Food', 'Transport', 'Fun']);
categoryManager2.addCustomCategory('Healthcare');
categoryManager2.addCustomCategory('Entertainment');

const sortController2 = new SortController(storageManager2);
const visualizer2 = { updateChart: () => {} };
const tracker2 = new ExpenseTracker(storageManager2, visualizer2, categoryManager2, sortController2);

tracker2.updateCategoryDropdown();

const select2 = document.getElementById('category');
const options2 = Array.from(select2.options).map(opt => ({ value: opt.value, text: opt.textContent }));

console.log('Options:', options2);
console.assert(options2.length === 6, 'Should have 6 options (placeholder + 3 defaults + 2 custom)');
console.assert(options2[4].text === 'Healthcare (custom)', 'Healthcare should be marked as custom');
console.assert(options2[5].text === 'Entertainment (custom)', 'Entertainment should be marked as custom');
console.log('✓ Test 2 passed\n');

// Test 3: Maintain selected value if still valid
console.log('Test 3: Maintain selected value if still valid');
setupDOM();
const storageManager3 = new MockStorageManager();
const categoryManager3 = new CategoryManager(storageManager3, ['Food', 'Transport', 'Fun']);
categoryManager3.addCustomCategory('Healthcare');

const sortController3 = new SortController(storageManager3);
const visualizer3 = { updateChart: () => {} };
const tracker3 = new ExpenseTracker(storageManager3, visualizer3, categoryManager3, sortController3);

// Set initial selection
const select3 = document.getElementById('category');
select3.value = 'Food';
console.log('Initial selection:', select3.value);

// Update dropdown
tracker3.updateCategoryDropdown();

console.log('Selection after update:', select3.value);
console.assert(select3.value === 'Food', 'Food should still be selected');
console.log('✓ Test 3 passed\n');

// Test 4: Clear selection if previously selected category is removed
console.log('Test 4: Clear selection if previously selected category is removed');
setupDOM();
const storageManager4 = new MockStorageManager();
const categoryManager4 = new CategoryManager(storageManager4, ['Food', 'Transport', 'Fun']);
categoryManager4.addCustomCategory('Healthcare');

const sortController4 = new SortController(storageManager4);
const visualizer4 = { updateChart: () => {} };
const tracker4 = new ExpenseTracker(storageManager4, visualizer4, categoryManager4, sortController4);

// Manually add Healthcare option and select it
const select4 = document.getElementById('category');
const healthcareOption = document.createElement('option');
healthcareOption.value = 'Healthcare';
healthcareOption.textContent = 'Healthcare';
select4.appendChild(healthcareOption);
select4.value = 'Healthcare';
console.log('Initial selection:', select4.value);

// Delete Healthcare category
categoryManager4.deleteCustomCategory('Healthcare', []);

// Update dropdown
tracker4.updateCategoryDropdown();

console.log('Selection after update:', select4.value);
console.assert(select4.value === '', 'Selection should be cleared since Healthcare was removed');
console.log('✓ Test 4 passed\n');

// Test 5: Visual distinction between default and custom categories
console.log('Test 5: Visual distinction between default and custom categories');
setupDOM();
const storageManager5 = new MockStorageManager();
const categoryManager5 = new CategoryManager(storageManager5, ['Food', 'Transport', 'Fun']);
categoryManager5.addCustomCategory('Healthcare');

const sortController5 = new SortController(storageManager5);
const visualizer5 = { updateChart: () => {} };
const tracker5 = new ExpenseTracker(storageManager5, visualizer5, categoryManager5, sortController5);

tracker5.updateCategoryDropdown();

const select5 = document.getElementById('category');
const options5 = Array.from(select5.options);

const defaultOptions = options5.filter(opt => opt.textContent.includes('(default)'));
const customOptions = options5.filter(opt => opt.textContent.includes('(custom)'));

console.log('Default options:', defaultOptions.map(opt => opt.textContent));
console.log('Custom options:', customOptions.map(opt => opt.textContent));
console.assert(defaultOptions.length === 3, 'Should have 3 default options');
console.assert(customOptions.length === 1, 'Should have 1 custom option');
console.log('✓ Test 5 passed\n');

console.log('All ExpenseTracker.updateCategoryDropdown tests passed! ✓');
