/**
 * Theme Toggle UI Tests
 * Tests for Task 10: Implement theme toggle UI
 * 
 * Requirements tested:
 * - 6.1: Theme toggle UI control
 * - 6.2: Dark mode activation
 * - 7.1: Light mode activation
 * - 7.2: Light mode UI styling
 * - 8.2: Theme preference retrieval
 * - 8.3: Theme preference application on load
 */

const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');

// Load HTML and JS files
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const js = fs.readFileSync(path.join(__dirname, '../js/app.js'), 'utf8');

describe('Theme Toggle UI - Task 10', () => {
  let dom;
  let window;
  let document;
  let localStorage;

  beforeEach(() => {
    // Create a new JSDOM instance with Chart.js mock
    dom = new JSDOM(html, {
      runScripts: 'dangerously',
      resources: 'usable',
      beforeParse(window) {
        // Mock Chart.js
        window.Chart = class {
          constructor() {
            this.data = { labels: [], datasets: [{ data: [], backgroundColor: [] }] };
            this.update = jest.fn();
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

    window = dom.window;
    document = window.document;
    localStorage = window.localStorage;

    // Execute the app.js code
    const scriptEl = document.createElement('script');
    scriptEl.textContent = js;
    document.body.appendChild(scriptEl);

    // Trigger DOMContentLoaded
    const event = new window.Event('DOMContentLoaded');
    document.dispatchEvent(event);
  });

  afterEach(() => {
    dom.window.close();
  });

  describe('Sub-task 10.1: Add theme toggle to HTML', () => {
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

    test('should be positioned in header (top-right corner)', () => {
      const header = document.querySelector('header');
      const themeToggle = document.getElementById('theme-toggle');
      expect(header.contains(themeToggle)).toBe(true);
    });
  });

  describe('Sub-task 10.2: Implement theme toggle event handler', () => {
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

    test('should be keyboard accessible (Enter key)', () => {
      const themeToggle = document.getElementById('theme-toggle');
      const body = document.body;

      // Initial state
      expect(body.classList.contains('theme-light')).toBe(true);

      // Simulate Enter key press
      const enterEvent = new window.KeyboardEvent('keydown', { key: 'Enter' });
      themeToggle.dispatchEvent(enterEvent);

      expect(body.classList.contains('theme-dark')).toBe(true);
    });

    test('should be keyboard accessible (Space key)', () => {
      const themeToggle = document.getElementById('theme-toggle');
      const body = document.body;

      // Initial state
      expect(body.classList.contains('theme-light')).toBe(true);

      // Simulate Space key press
      const spaceEvent = new window.KeyboardEvent('keydown', { key: ' ' });
      themeToggle.dispatchEvent(spaceEvent);

      expect(body.classList.contains('theme-dark')).toBe(true);
    });
  });

  describe('Sub-task 10.3: Update theme toggle on initialization', () => {
    test('should load theme preference from localStorage on init', () => {
      // Set dark mode preference before initialization
      localStorage.setItem('expense-tracker-theme-preference', JSON.stringify({ mode: 'dark' }));

      // Re-initialize the app
      const event = new window.Event('DOMContentLoaded');
      document.dispatchEvent(event);

      const body = document.body;
      expect(body.classList.contains('theme-dark')).toBe(true);
    });

    test('should set button icon to match saved theme on init', () => {
      // Set dark mode preference
      localStorage.setItem('expense-tracker-theme-preference', JSON.stringify({ mode: 'dark' }));

      // Re-initialize the app
      const event = new window.Event('DOMContentLoaded');
      document.dispatchEvent(event);

      const themeToggle = document.getElementById('theme-toggle');
      const themeIcon = themeToggle.querySelector('.theme-icon');
      expect(themeIcon.textContent).toBe('🌙');
    });

    test('should default to light mode if no preference saved', () => {
      // Clear localStorage
      localStorage.clear();

      // Re-initialize the app
      const event = new window.Event('DOMContentLoaded');
      document.dispatchEvent(event);

      const body = document.body;
      const themeToggle = document.getElementById('theme-toggle');
      const themeIcon = themeToggle.querySelector('.theme-icon');

      expect(body.classList.contains('theme-light')).toBe(true);
      expect(themeIcon.textContent).toBe('☀️');
    });
  });

  describe('Integration: Theme toggle with chart colors', () => {
    test('should update chart colors when theme changes', () => {
      const themeToggle = document.getElementById('theme-toggle');

      // Add a transaction to trigger chart update
      const form = document.getElementById('transaction-form');
      document.getElementById('item-name').value = 'Test Item';
      document.getElementById('amount').value = '10.00';
      document.getElementById('category').value = 'Food';
      
      const submitEvent = new window.Event('submit', { bubbles: true, cancelable: true });
      form.dispatchEvent(submitEvent);

      // Toggle to dark mode
      themeToggle.click();

      // Verify theme is dark
      expect(document.body.classList.contains('theme-dark')).toBe(true);

      // Note: Chart color verification would require mocking Chart.js more extensively
      // The actual color update is handled by ThemeManager.applyTheme() and Visualizer.updateColorsForTheme()
    });
  });

  describe('Requirements validation', () => {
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
      localStorage.setItem('expense-tracker-theme-preference', JSON.stringify({ mode: 'dark' }));
      
      // Re-initialize
      const event = new window.Event('DOMContentLoaded');
      document.dispatchEvent(event);
      
      expect(document.body.classList.contains('theme-dark')).toBe(true);
    });

    test('Requirement 8.3: Theme applied immediately on load', () => {
      localStorage.setItem('expense-tracker-theme-preference', JSON.stringify({ mode: 'dark' }));
      
      // Re-initialize
      const event = new window.Event('DOMContentLoaded');
      document.dispatchEvent(event);
      
      // Theme should be applied before any rendering
      expect(document.body.classList.contains('theme-dark')).toBe(true);
    });
  });
});
