/**
 * Test suite for CategoryManager color generation algorithm
 * Tests the generateColor, hslToHex, hexToHSL, and adjustColorForDarkMode methods
 */

// Mock LocalStorageManager for testing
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

// Test color generation algorithm
function testColorGeneration() {
  console.log('=== Testing Color Generation Algorithm ===\n');
  
  const storageManager = new MockStorageManager();
  const categoryManager = new CategoryManager(storageManager, ['Food', 'Transport', 'Fun']);
  
  // Test 1: Deterministic color generation
  console.log('Test 1: Deterministic color generation');
  const color1 = categoryManager.generateColor('Healthcare');
  const color2 = categoryManager.generateColor('Healthcare');
  console.log(`  Healthcare color (1st call): ${color1}`);
  console.log(`  Healthcare color (2nd call): ${color2}`);
  console.log(`  ✓ Same name produces same color: ${color1 === color2}`);
  console.log();
  
  // Test 2: Different names produce different colors
  console.log('Test 2: Different names produce different colors');
  const healthcareColor = categoryManager.generateColor('Healthcare');
  const entertainmentColor = categoryManager.generateColor('Entertainment');
  const educationColor = categoryManager.generateColor('Education');
  console.log(`  Healthcare: ${healthcareColor}`);
  console.log(`  Entertainment: ${entertainmentColor}`);
  console.log(`  Education: ${educationColor}`);
  console.log(`  ✓ All colors are different: ${healthcareColor !== entertainmentColor && entertainmentColor !== educationColor}`);
  console.log();
  
  // Test 3: Valid hex format
  console.log('Test 3: Valid hex format');
  const hexPattern = /^#[0-9A-Fa-f]{6}$/;
  const testColor = categoryManager.generateColor('Test');
  console.log(`  Generated color: ${testColor}`);
  console.log(`  ✓ Valid hex format: ${hexPattern.test(testColor)}`);
  console.log();
  
  // Test 4: HSL to Hex conversion
  console.log('Test 4: HSL to Hex conversion');
  const redHex = categoryManager.hslToHex(0, 100, 50);
  const greenHex = categoryManager.hslToHex(120, 100, 50);
  const blueHex = categoryManager.hslToHex(240, 100, 50);
  console.log(`  Red (0, 100, 50): ${redHex}`);
  console.log(`  Green (120, 100, 50): ${greenHex}`);
  console.log(`  Blue (240, 100, 50): ${blueHex}`);
  console.log(`  ✓ Red is close to #ff0000: ${redHex.toLowerCase() === '#ff0000'}`);
  console.log(`  ✓ Green is close to #00ff00: ${greenHex.toLowerCase() === '#00ff00'}`);
  console.log(`  ✓ Blue is close to #0000ff: ${blueHex.toLowerCase() === '#0000ff'}`);
  console.log();
  
  // Test 5: Hex to HSL conversion
  console.log('Test 5: Hex to HSL conversion');
  const hslRed = categoryManager.hexToHSL('#ff0000');
  const hslGreen = categoryManager.hexToHSL('#00ff00');
  const hslBlue = categoryManager.hexToHSL('#0000ff');
  console.log(`  #ff0000 -> H:${hslRed.h}, S:${hslRed.s}, L:${hslRed.l}`);
  console.log(`  #00ff00 -> H:${hslGreen.h}, S:${hslGreen.s}, L:${hslGreen.l}`);
  console.log(`  #0000ff -> H:${hslBlue.h}, S:${hslBlue.s}, L:${hslBlue.l}`);
  console.log(`  ✓ Red hue is 0: ${hslRed.h === 0}`);
  console.log(`  ✓ Green hue is 120: ${hslGreen.h === 120}`);
  console.log(`  ✓ Blue hue is 240: ${hslBlue.h === 240}`);
  console.log();
  
  // Test 6: Round-trip conversion (HSL -> Hex -> HSL)
  console.log('Test 6: Round-trip conversion (HSL -> Hex -> HSL)');
  const originalH = 180;
  const originalS = 65;
  const originalL = 50;
  const hexFromHSL = categoryManager.hslToHex(originalH, originalS, originalL);
  const hslFromHex = categoryManager.hexToHSL(hexFromHSL);
  console.log(`  Original HSL: H:${originalH}, S:${originalS}, L:${originalL}`);
  console.log(`  Converted to Hex: ${hexFromHSL}`);
  console.log(`  Converted back to HSL: H:${hslFromHex.h}, S:${hslFromHex.s}, L:${hslFromHex.l}`);
  console.log(`  ✓ Hue preserved: ${Math.abs(hslFromHex.h - originalH) <= 1}`);
  console.log(`  ✓ Saturation preserved: ${Math.abs(hslFromHex.s - originalS) <= 1}`);
  console.log(`  ✓ Lightness preserved: ${Math.abs(hslFromHex.l - originalL) <= 1}`);
  console.log();
  
  // Test 7: Dark mode color adjustment
  console.log('Test 7: Dark mode color adjustment');
  const lightColor = '#9C27B0';
  const darkColor = categoryManager.adjustColorForDarkMode(lightColor);
  const lightHSL = categoryManager.hexToHSL(lightColor);
  const darkHSL = categoryManager.hexToHSL(darkColor);
  console.log(`  Light mode color: ${lightColor} (L:${lightHSL.l})`);
  console.log(`  Dark mode color: ${darkColor} (L:${darkHSL.l})`);
  console.log(`  Lightness increase: ${darkHSL.l - lightHSL.l}`);
  console.log(`  ✓ Lightness increased by ~15: ${Math.abs((darkHSL.l - lightHSL.l) - 15) <= 1}`);
  console.log(`  ✓ Hue preserved: ${Math.abs(darkHSL.h - lightHSL.h) <= 1}`);
  console.log(`  ✓ Saturation preserved: ${Math.abs(darkHSL.s - lightHSL.s) <= 1}`);
  console.log();
  
  // Test 8: Dark mode adjustment caps at 75%
  console.log('Test 8: Dark mode adjustment caps at 75%');
  const veryLightColor = categoryManager.hslToHex(180, 65, 70);
  const adjustedColor = categoryManager.adjustColorForDarkMode(veryLightColor);
  const adjustedHSL = categoryManager.hexToHSL(adjustedColor);
  console.log(`  Original lightness: 70%`);
  console.log(`  Adjusted lightness: ${adjustedHSL.l}%`);
  console.log(`  ✓ Capped at 75%: ${adjustedHSL.l <= 75}`);
  console.log();
  
  // Test 9: Avoid default category colors
  console.log('Test 9: Color generation avoids default category hues');
  const testCategories = ['Test1', 'Test2', 'Test3', 'Test4', 'Test5'];
  const avoidRanges = [
    [110, 130],  // Avoid green (Food)
    [200, 220],  // Avoid blue (Transport)
    [20, 40]     // Avoid orange (Fun)
  ];
  
  let allAvoided = true;
  testCategories.forEach(cat => {
    const color = categoryManager.generateColor(cat);
    const hsl = categoryManager.hexToHSL(color);
    const inAvoidRange = avoidRanges.some(([min, max]) => hsl.h >= min && hsl.h <= max);
    console.log(`  ${cat}: ${color} (H:${hsl.h}) - ${inAvoidRange ? 'IN' : 'NOT IN'} avoid range`);
    if (inAvoidRange) allAvoided = false;
  });
  console.log(`  ✓ All colors avoid default category hues: ${allAvoided}`);
  console.log();
  
  console.log('=== All Color Generation Tests Complete ===');
}

// Run tests when script is loaded
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', testColorGeneration);
} else {
  // For Node.js environment
  testColorGeneration();
}
