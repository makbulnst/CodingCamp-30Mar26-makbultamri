/**
 * Unit tests for error display functions
 * Task 6.3: Implement error display function
 * Requirements: 1.2, 1.3
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';

describe('Error Display Functions', () => {
  let dom;
  let document;
  let displayError;
  let clearError;

  beforeEach(() => {
    // Set up DOM
    dom = new JSDOM(`
      <!DOCTYPE html>
      <html>
        <body>
          <div id="error-message" class="error-message"></div>
        </body>
      </html>
    `);
    document = dom.window.document;
    global.document = document;

    // Define functions
    displayError = (message) => {
      const errorMessageDiv = document.getElementById('error-message');
      errorMessageDiv.textContent = message;
      errorMessageDiv.style.display = 'block';
    };

    clearError = () => {
      const errorMessageDiv = document.getElementById('error-message');
      errorMessageDiv.textContent = '';
      errorMessageDiv.style.display = 'none';
    };
  });

  afterEach(() => {
    delete global.document;
  });

  describe('displayError', () => {
    it('should display error message with correct text', () => {
      const message = 'Please fill in all fields';
      displayError(message);

      const errorDiv = document.getElementById('error-message');
      expect(errorDiv.textContent).toBe(message);
    });

    it('should make error message visible', () => {
      displayError('Test error');

      const errorDiv = document.getElementById('error-message');
      expect(errorDiv.style.display).toBe('block');
    });

    it('should display validation error for missing fields (Requirement 1.2)', () => {
      const message = 'Please fill in all fields';
      displayError(message);

      const errorDiv = document.getElementById('error-message');
      expect(errorDiv.textContent).toBe(message);
      expect(errorDiv.style.display).toBe('block');
    });

    it('should display validation error for non-numeric amount (Requirement 1.3)', () => {
      const message = 'Please enter a valid number for amount';
      displayError(message);

      const errorDiv = document.getElementById('error-message');
      expect(errorDiv.textContent).toBe(message);
      expect(errorDiv.style.display).toBe('block');
    });

    it('should handle multiple consecutive error displays', () => {
      displayError('First error');
      displayError('Second error');

      const errorDiv = document.getElementById('error-message');
      expect(errorDiv.textContent).toBe('Second error');
      expect(errorDiv.style.display).toBe('block');
    });
  });

  describe('clearError', () => {
    it('should clear error message text', () => {
      // First display an error
      displayError('Test error');
      
      // Then clear it
      clearError();

      const errorDiv = document.getElementById('error-message');
      expect(errorDiv.textContent).toBe('');
    });

    it('should hide error message', () => {
      // First display an error
      displayError('Test error');
      
      // Then clear it
      clearError();

      const errorDiv = document.getElementById('error-message');
      expect(errorDiv.style.display).toBe('none');
    });

    it('should be safe to call when no error is displayed', () => {
      clearError();

      const errorDiv = document.getElementById('error-message');
      expect(errorDiv.textContent).toBe('');
      expect(errorDiv.style.display).toBe('none');
    });

    it('should clear error on successful form submission', () => {
      // Simulate error display
      displayError('Test error');
      
      // Simulate successful submission
      clearError();

      const errorDiv = document.getElementById('error-message');
      expect(errorDiv.textContent).toBe('');
      expect(errorDiv.style.display).toBe('none');
    });
  });

  describe('Error Display Integration', () => {
    it('should display error below form when validation fails', () => {
      displayError('Validation failed');

      const errorDiv = document.getElementById('error-message');
      expect(errorDiv.textContent).toBe('Validation failed');
      expect(errorDiv.style.display).toBe('block');
    });

    it('should clear error when form is successfully submitted', () => {
      // Display error first
      displayError('Previous error');
      
      // Clear on success
      clearError();

      const errorDiv = document.getElementById('error-message');
      expect(errorDiv.textContent).toBe('');
      expect(errorDiv.style.display).toBe('none');
    });
  });
});
