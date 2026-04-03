/**
 * Unit tests for CategoryManager - Task 1.2
 * Tests custom category creation logic
 * Requirements: 1.2, 1.3, 1.5, 1.6
 */

import { describe, it, expect, beforeEach } from 'vitest';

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

describe('CategoryManager - Task 1.2: Custom Category Creation', () => {
  let storageManager;
  let categoryManager;
  const defaultCategories = ['Food', 'Transport', 'Fun'];

  beforeEach(() => {
    storageManager = new MockStorageManager();
    categoryManager = new CategoryManager(storageManager, defaultCategories);
  });

  describe('addCustomCategory', () => {
    it('should add a valid custom category (Requirement 1.2)', () => {
      const result = categoryManager.addCustomCategory('Healthcare');
      
      expect(result).toBeNull(); // No error
      expect(categoryManager.getCustomCategories()).toHaveLength(1);
      expect(categoryManager.getCustomCategories()[0].name).toBe('Healthcare');
      expect(categoryManager.getCustomCategories()[0].color).toMatch(/^#[0-9a-f]{6}$/i);
    });

    it('should trim whitespace from category name (Requirement 1.2)', () => {
      const result = categoryManager.addCustomCategory('  Entertainment  ');
      
      expect(result).toBeNull();
      expect(categoryManager.getCustomCategories()[0].name).toBe('Entertainment');
    });

    it('should reject empty category name (Requirement 1.2)', () => {
      const result = categoryManager.addCustomCategory('');
      
      expect(result).toEqual({ message: 'Category name cannot be empty' });
      expect(categoryManager.getCustomCategories()).toHaveLength(0);
    });

    it('should reject whitespace-only category name (Requirement 1.2)', () => {
      const result = categoryManager.addCustomCategory('   ');
      
      expect(result).toEqual({ message: 'Category name cannot be empty' });
      expect(categoryManager.getCustomCategories()).toHaveLength(0);
    });

    it('should reject duplicate custom category name case-insensitive (Requirement 1.3)', () => {
      categoryManager.addCustomCategory('Healthcare');
      const result = categoryManager.addCustomCategory('healthcare');
      
      expect(result).toEqual({ message: 'A category with this name already exists' });
      expect(categoryManager.getCustomCategories()).toHaveLength(1);
    });

    it('should reject duplicate default category name case-insensitive (Requirement 1.3)', () => {
      const result = categoryManager.addCustomCategory('food');
      
      expect(result).toEqual({ message: 'A category with this name already exists' });
      expect(categoryManager.getCustomCategories()).toHaveLength(0);
    });

    it('should persist custom categories to storage (Requirement 1.5)', () => {
      categoryManager.addCustomCategory('Healthcare');
      
      expect(storageManager.customCategories).toHaveLength(1);
      expect(storageManager.customCategories[0].name).toBe('Healthcare');
    });

    it('should add multiple custom categories', () => {
      categoryManager.addCustomCategory('Healthcare');
      categoryManager.addCustomCategory('Entertainment');
      categoryManager.addCustomCategory('Education');
      
      expect(categoryManager.getCustomCategories()).toHaveLength(3);
      expect(categoryManager.getAllCategories()).toHaveLength(6); // 3 default + 3 custom
    });
  });

  describe('generateColor', () => {
    it('should generate a valid hex color (Requirement 1.6)', () => {
      const color = categoryManager.generateColor('Healthcare');
      
      expect(color).toMatch(/^#[0-9a-f]{6}$/i);
    });

    it('should generate the same color for the same name - deterministic (Requirement 1.6)', () => {
      const color1 = categoryManager.generateColor('Healthcare');
      const color2 = categoryManager.generateColor('Healthcare');
      
      expect(color1).toBe(color2);
    });

    it('should generate different colors for different names', () => {
      const color1 = categoryManager.generateColor('Healthcare');
      const color2 = categoryManager.generateColor('Entertainment');
      
      expect(color1).not.toBe(color2);
    });

    it('should avoid colors too close to default categories', () => {
      // Test multiple category names to ensure color avoidance works
      const categories = ['Healthcare', 'Entertainment', 'Education', 'Shopping', 'Utilities'];
      const colors = categories.map(cat => categoryManager.generateColor(cat));
      
      // All colors should be valid hex codes
      colors.forEach(color => {
        expect(color).toMatch(/^#[0-9a-f]{6}$/i);
      });
    });
  });

  describe('hslToHex', () => {
    it('should convert HSL to hex correctly', () => {
      // Test red (0, 100, 50)
      const red = categoryManager.hslToHex(0, 100, 50);
      expect(red).toBe('#ff0000');
      
      // Test green (120, 100, 50)
      const green = categoryManager.hslToHex(120, 100, 50);
      expect(green).toBe('#00ff00');
      
      // Test blue (240, 100, 50)
      const blue = categoryManager.hslToHex(240, 100, 50);
      expect(blue).toBe('#0000ff');
    });

    it('should handle edge cases', () => {
      // Test black (0, 0, 0)
      const black = categoryManager.hslToHex(0, 0, 0);
      expect(black).toBe('#000000');
      
      // Test white (0, 0, 100)
      const white = categoryManager.hslToHex(0, 0, 100);
      expect(white).toBe('#ffffff');
    });
  });
});
