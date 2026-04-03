/**
 * Test Runner for Backward Compatibility Tests
 * 
 * Runs backward compatibility tests for Task 13
 */

const { execSync } = require('child_process');
const path = require('path');

console.log('Running Backward Compatibility Tests...\n');

try {
  const testFile = path.join(__dirname, 'backward-compatibility.test.js');
  execSync(`node "${testFile}"`, { stdio: 'inherit' });
  
  console.log('\n✓ All backward compatibility tests passed successfully!');
  process.exit(0);
} catch (error) {
  console.error('\n✗ Backward compatibility tests failed');
  process.exit(1);
}
