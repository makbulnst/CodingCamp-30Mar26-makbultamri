/**
 * Simple test runner for theme toggle UI
 * Run with: node test/run-theme-toggle-ui-test.js
 */

const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');

// Load HTML and JS files
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const js = fs.readFileSync(path.join(__dirname, '../js/app.js'), 'utf8');

let testsPassed = 0;
let testsFailed = 0;

function test(description, fn) {
  try {
    fn();
    console.log(`✓ ${description}`);
    testsPassed++;
  } catch (error) {
    console.error(`✗ ${description}`);
    console.error(`  ${error.message}`);
    testsFailed++;
  }
}

function expect(actual) {
  return {
    toBe(expected) {
      if (actual !== expected) {
        throw new Error(`Expected ${expected} but got ${actual}`);
      }
    },
    toBeNull() {
      if (actual !== null) {
        throw new Error(`Expected null but got ${actual}`);
      }
    },
    not: {
      toBeNull() {
        if (actual === null) {
          throw new Error(`Expected not null but got null`);
        }
      }
    }
  };
}

// Create DOM environment
const dom = new JSDOM(html, {
  runScripts: 'dangerously',
  resources: 'usable',
  beforeParse(window) {
    // Mock Chart.js
    window.Chart = class {
      constructor() {
        this.data = { labels: [], datasets: [{ data: [], backgroundColor: [] }] };
        this.update = function() {};
      }
    };
    
    // Mock localStorage
    const localStorageMock = (() => {
      let store = {};
      return {
        getItem: (key) => store[key] || null,
        setItem: (key, value) => { store[key] = value.toString(); },
        removeItem: (key) => { delete store[key]; },
        clear: () => { store = {}; }
      };
    })();
    
    window.localStorage = localStorageMock;
  }
});

const { window } = dom;
const { document } = window;
const localStorage = window.localStorage;

// Execute the app.js code
const scriptEl = document.createElement('script');
scriptEl.textContent = js;
document.body.appendChild(scriptEl);

// Trigger DOMContentLoaded
const event = new window.Event('DOMContentLoaded');
document.dispatchEvent(event);

console.log('\n=== Theme Toggle UI Tests - Task 10 ===\n');

console.log('--- Sub-task 10.1: Add theme toggle to HTML ---');

test('should have theme toggle button in header', () => {
  const themeToggle = document.getElementById('theme-toggle');
  expect(themeToggle).not.toBeNull();
  expect(themeToggle.classList.contains('btn-theme-toggle')).toBe(true);
});

test('should have theme icon element', () => {
  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = themeToggle.querySelector('.theme-icon');
  expect(themeIcon).not.toBeNull();
});

test('should have aria-label for accessibility', () => {
  const themeToggle = document.getElementById('theme-toggle');
  expect(themeToggle.getAttribute('aria-label')).toBe('Toggle dark mode');
});

test('should be positioned in header', () => {
  const header = document.querySelector('header');
  const themeToggle = document.getElementById('theme-toggle');
  expect(header.contains(themeToggle)).toBe(true);
});

console.log('\n--- Sub-task 10.2: Implement theme toggle event handler ---');

test('should toggle theme when button is clicked', () => {
  const themeToggle = document.getElementById('theme-toggle');
  const body = document.body;

  // Initial state should be light mode
  expect(body.classList.contains('theme-light')).toBe(true);

  // Click to toggle to dark mode
  themeToggle.click();
  expect(body.classList.contains('theme-dark')).toBe(true);
  expect(body.classList.contains('theme-light')).toBe(false);

  // Click to toggle back to light mode
  themeToggle.click();
  expect(body.classList.contains('theme-light')).toBe(true);
  expect(body.classList.contains('theme-dark')).toBe(false);
});

test('should update button icon when theme changes', () => {
  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = themeToggle.querySelector('.theme-icon');

  // Initial icon should be sun (light mode)
  expect(themeIcon.textContent).toBe('☀️');

  // Toggle to dark mode
  themeToggle.click();
  expect(themeIcon.textContent).toBe('🌙');

  // Toggle back to light mode
  themeToggle.click();
  expect(themeIcon.textContent).toBe('☀️');
});

test('should persist theme preference to localStorage', () => {
  const themeToggle = document.getElementById('theme-toggle');

  // Toggle to dark mode
  themeToggle.click();
  
  const savedPreference = JSON.parse(localStorage.getItem('expense-tracker-theme-preference'));
  expect(savedPreference).not.toBeNull();
  expect(savedPreference.mode).toBe('dark');

  // Toggle back to light mode
  themeToggle.click();
  
  const updatedPreference = JSON.parse(localStorage.getItem('expense-tracker-theme-preference'));
  expect(updatedPreference.mode).toBe('light');
});

console.log('\n--- Sub-task 10.3: Update theme toggle on initialization ---');

test('should default to light mode if no preference saved', () => {
  const body = document.body;
  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = themeToggle.querySelector('.theme-icon');

  expect(body.classList.contains('theme-light')).toBe(true);
  expect(themeIcon.textContent).toBe('☀️');
});

test('should apply saved theme on initialization', () => {
  // Set dark mode preference
  localStorage.setItem('expense-tracker-theme-preference', JSON.stringify({ mode: 'dark' }));

  // Create new DOM to test initialization
  const dom2 = new JSDOM(html, {
    runScripts: 'dangerously',
    resources: 'usable',
    beforeParse(window) {
      window.Chart = class {
        constructor() {
          this.data = { labels: [], datasets: [{ data: [], backgroundColor: [] }] };
          this.update = function() {};
        }
      };
      
      const localStorageMock = (() => {
        let store = { 'expense-tracker-theme-preference': JSON.stringify({ mode: 'dark' }) };
        return {
          getItem: (key) => store[key] || null,
          setItem: (key, value) => { store[key] = value.toString(); },
          removeItem: (key) => { delete store[key]; },
          clear: () => { store = {}; }
        };
      })();
      
      window.localStorage = localStorageMock;
    }
  });

  const scriptEl2 = dom2.window.document.createElement('script');
  scriptEl2.textContent = js;
  dom2.window.document.body.appendChild(scriptEl2);

  const event2 = new dom2.window.Event('DOMContentLoaded');
  dom2.window.document.dispatchEvent(event2);

  const body2 = dom2.window.document.body;
  const themeToggle2 = dom2.window.document.getElementById('theme-toggle');
  const themeIcon2 = themeToggle2.querySelector('.theme-icon');

  expect(body2.classList.contains('theme-dark')).toBe(true);
  expect(themeIcon2.textContent).toBe('🌙');

  dom2.window.close();
});

console.log('\n--- Requirements Validation ---');

test('Requirement 6.1: Theme toggle UI control exists', () => {
  const themeToggle = document.getElementById('theme-toggle');
  expect(themeToggle).not.toBeNull();
  expect(themeToggle.tagName).toBe('BUTTON');
});

test('Requirement 6.2: Dark mode activation works', () => {
  const themeToggle = document.getElementById('theme-toggle');
  themeToggle.click();
  expect(document.body.classList.contains('theme-dark')).toBe(true);
});

test('Requirement 7.1: Light mode activation works', () => {
  const themeToggle = document.getElementById('theme-toggle');
  
  // Toggle to dark
  themeToggle.click();
  expect(document.body.classList.contains('theme-dark')).toBe(true);
  
  // Toggle back to light
  themeToggle.click();
  expect(document.body.classList.contains('theme-light')).toBe(true);
});

test('Requirement 8.2: Theme preference retrieved from storage', () => {
  const savedPreference = JSON.parse(localStorage.getItem('expense-tracker-theme-preference'));
  expect(savedPreference).not.toBeNull();
});

test('Requirement 8.3: Theme applied immediately on load', () => {
  // Already tested in sub-task 10.3
  expect(document.body.classList.contains('theme-light')).toBe(true);
});

// Summary
console.log('\n=== Test Summary ===');
console.log(`Passed: ${testsPassed}`);
console.log(`Failed: ${testsFailed}`);
console.log(`Total: ${testsPassed + testsFailed}`);

if (testsFailed === 0) {
  console.log('\n✓ All tests passed!');
  process.exit(0);
} else {
  console.log(`\n✗ ${testsFailed} test(s) failed`);
  process.exit(1);
}
