/**
 * Test runner for theme chart colors tests
 * Run with: node test/run-theme-chart-colors-test.js
 */

const puppeteer = require('puppeteer');
const path = require('path');

async function runTests() {
  console.log('Starting theme chart colors tests...\n');
  
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  try {
    const page = await browser.newPage();
    
    // Set up console message handling
    const messages = [];
    page.on('console', msg => {
      const text = msg.text();
      messages.push(text);
      console.log(text);
    });
    
    // Navigate to test HTML file
    const testFile = path.join(__dirname, 'theme-chart-colors-test.html');
    await page.goto(`file://${testFile}`, { waitUntil: 'networkidle0' });
    
    // Wait for tests to complete
    await page.waitForFunction(
      () => window.testResults !== undefined,
      { timeout: 10000 }
    );
    
    // Get test results
    const results = await page.evaluate(() => window.testResults);
    
    console.log('\n' + '='.repeat(50));
    console.log('TEST SUMMARY');
    console.log('='.repeat(50));
    console.log(`Total: ${results.total}`);
    console.log(`Passed: ${results.passed}`);
    console.log(`Failed: ${results.failed}`);
    
    if (results.failed > 0) {
      console.log('\nFailed tests:');
      results.failures.forEach(failure => {
        console.log(`  ❌ ${failure}`);
      });
      process.exit(1);
    } else {
      console.log('\n✅ All tests passed!');
      process.exit(0);
    }
    
  } catch (error) {
    console.error('Error running tests:', error);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

runTests();
