/**
 * Test runner for CategoryManager.getCategoryColor() method
 */

// Mock LocalStorageManager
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
  process.exit(1);
}
