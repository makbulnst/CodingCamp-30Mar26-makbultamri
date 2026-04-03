#!/usr/bin/env node

/**
 * Test runner for theme preference storage tests
 */

import { execSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('Theme Preference Storage Tests');
console.log('================================\n');

try {
  execSync('node test/theme-preference-storage.test.js', {
    stdio: 'inherit',
    cwd: path.resolve(__dirname, '..')
  });
  console.log('\n✓ All theme preference storage tests passed!');
} catch (error) {
  console.error('\n✗ Some tests failed');
  process.exit(1);
}
