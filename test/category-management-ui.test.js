/**
 * Unit tests for Category Management UI (Task 8)
 * Tests the UI components for adding and deleting custom categories
 */

const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');

// Load the HTML and JavaScript files
const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
const appJs = fs.readFileSync(path.resolve(__dirname, '../js/app.js'), 'utf8');

describe('Category Management UI Tests', () => {
  let dom;
  let window;
  let document;
  let localStorage;

  beforeEach(() => {
    // Create a new JSDOM instance for each test
    dom = new JSDOM(html, {
      runScripts: 'dangerously',
      resources: 'usable',
      url: 'http://localhost'
    });
    
    window = dom.window;
    document = window.document;
    
    // Mock localStorage
    localStorage = {
      data: {},
      getItem(key) {
        return this.data[key] || null;
      },
      setItem(key, value) {
        this.data[key] = value;
      },
      removeItem(key) {
        delete this.data[key];
      },
      clear() {
        this.data = {};
      }
    };
    
    window.localStorage = localStorage;
    
    // Mock Chart.js
    window.Chart = class {
      constructor() {
        this.data = { labels: [], datasets: [{ data: [], backgroundColor: [] }] };
      }
      update() {}
    };
    
    // Execute the app.js code in the JSDOM context
    const scriptEl = document.createElement('script');
    scriptEl.textContent = appJs;
    document.body.appendChild(scriptEl);
  });

  afterEach(() => {
    dom.window.close();
  });

  test('Category management section exists in HTML', () => {
    const section = document.getElementById('category-management-section');
    expect(section).toBeTruthy();
    expect(section.querySelector('h2').textContent).toBe('Manage Categories');
  });

  test('Category input field and add button exist', () => {
    const input = document.getElementById('category-name-input');
    const button = document.getElementById('add-category-btn');
    
    expect(input).toBeTruthy();
    expect(button).toBeTruthy();
    expect(button.textContent).toBe('Add Category');
  });

  test('Custom category list container exists', () => {
    const list = document.getElementById('custom-category-list');
    expect(list).toBeTruthy();
  });

  test('Category error message container exists', () => {
    const errorDiv = document.getElementById('category-error-message');
    expect(errorDiv).toBeTruthy();
  });

  test('Empty state is displayed when no custom categories exist', () => {
    const list = document.getElementById('custom-category-list');
    const emptyState = list.querySelector('.empty-state');
    
    expect(emptyState).toBeTruthy();
    expect(emptyState.textContent).toContain('No custom categories yet');
  });
});

console.log('Category Management UI tests completed');
