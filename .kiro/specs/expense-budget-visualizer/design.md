# Design Document: Expense Budget Visualizer

## Overview

The Expense Budget Visualizer is a client-side web application built with vanilla JavaScript, HTML, and CSS that enables users to track expenses and visualize spending patterns. The application architecture follows a modular component-based design with three primary components: Expense_Tracker (transaction management), Visualizer (chart rendering), and Local_Storage_Manager (data persistence). All data is stored locally in the browser using the Local Storage API, eliminating the need for backend infrastructure.

The application provides a single-page interface where users can add transactions through a form, view their transaction history in a scrollable list, see their total spending at a glance, and visualize spending distribution across three categories (Food, Transport, Fun) using an interactive pie chart powered by Chart.js.

## Architecture

### System Components

The application follows a modular architecture with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────┐
│                     User Interface                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ Input Form   │  │ Transaction  │  │ Pie Chart    │  │
│  │              │  │ List         │  │ Visualization│  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
           │                  │                  │
           ▼                  ▼                  ▼
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│ Expense_Tracker  │  │   Visualizer     │  │ Local_Storage_   │
│                  │◄─┤                  │◄─┤ Manager          │
│ - Add transaction│  │ - Render chart   │  │ - Save data      │
│ - Delete trans.  │  │ - Update chart   │  │ - Load data      │
│ - Calculate total│  │ - Handle empty   │  │ - Validate data  │
│ - Validate input │  │   state          │  │ - Handle errors  │
└──────────────────┘  └──────────────────┘  └──────────────────┘
           │                                          │
           └──────────────────────────────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │ Browser Local    │
                    │ Storage API      │
                    └──────────────────┘
```

### Component Responsibilities

**Expense_Tracker**
- Manages transaction lifecycle (create, read, delete)
- Validates user input (required fields, numeric amounts)
- Calculates and updates total balance
- Coordinates with Local_Storage_Manager for persistence
- Updates UI in response to data changes

**Visualizer**
- Integrates Chart.js library for pie chart rendering
- Aggregates transaction data by category
- Calculates percentages for each category
- Updates chart when transaction data changes
- Handles empty state display

**Local_Storage_Manager**
- Abstracts Local Storage API interactions
- Serializes/deserializes transaction data (JSON format)
- Validates data integrity on load
- Handles storage errors (quota exceeded, unavailable)
- Provides error feedback to user

### Data Flow

1. User submits transaction → Expense_Tracker validates → Local_Storage_Manager persists → UI updates
2. Page load → Local_Storage_Manager retrieves data → Expense_Tracker populates UI → Visualizer renders chart
3. User deletes transaction → Expense_Tracker removes → Local_Storage_Manager updates → UI and chart refresh

## Components and Interfaces

### Expense_Tracker Component

**Public Interface:**
```javascript
class ExpenseTracker {
  // Initialize tracker with storage manager and visualizer
  constructor(storageManager, visualizer)
  
  // Add a new transaction
  addTransaction(itemName, amount, category)
  
  // Delete a transaction by ID
  deleteTransaction(transactionId)
  
  // Get all transactions
  getTransactions()
  
  // Calculate total balance
  getTotalBalance()
  
  // Render transaction list to DOM
  renderTransactionList()
  
  // Update total balance display
  updateTotalDisplay()
}
```

**Responsibilities:**
- Form validation (non-empty fields, numeric amounts)
- Transaction creation with unique IDs
- Transaction deletion with cascade updates
- Total balance calculation
- DOM manipulation for transaction list
- Event listener management for form submission and delete buttons

### Visualizer Component

**Public Interface:**
```javascript
class Visualizer {
  // Initialize with Chart.js canvas element
  constructor(canvasElement)
  
  // Update chart with transaction data
  updateChart(transactions)
  
  // Aggregate spending by category
  aggregateByCategory(transactions)
  
  // Destroy and recreate chart
  refreshChart(categoryData)
}
```

**Responsibilities:**
- Chart.js instance management
- Category aggregation logic
- Color mapping for categories (Food: green, Transport: blue, Fun: orange)
- Percentage calculation
- Empty state handling (display message when no data)
- Chart update optimization (destroy old instance before creating new)

### Local_Storage_Manager Component

**Public Interface:**
```javascript
class LocalStorageManager {
  // Initialize with storage key
  constructor(storageKey)
  
  // Save transactions to Local Storage
  saveTransactions(transactions)
  
  // Load transactions from Local Storage
  loadTransactions()
  
  // Check if Local Storage is available
  isStorageAvailable()
  
  // Validate loaded data structure
  validateData(data)
}
```

**Responsibilities:**
- JSON serialization/deserialization
- Local Storage availability check
- Data validation (array structure, transaction schema)
- Error handling (quota exceeded, corrupted data, unavailable storage)
- Storage key management

## Data Models

### Transaction Model

```javascript
{
  id: String,           // Unique identifier (timestamp-based or UUID)
  itemName: String,     // Name of expense item (required, non-empty)
  amount: Number,       // Expense amount (required, positive number)
  category: String,     // One of: "Food", "Transport", "Fun" (required)
  timestamp: Number     // Unix timestamp of creation (for sorting)
}
```

**Validation Rules:**
- `id`: Must be unique, auto-generated
- `itemName`: Required, non-empty string after trim
- `amount`: Required, must be numeric, must be positive
- `category`: Required, must be one of the three predefined values
- `timestamp`: Auto-generated on creation

### Storage Format

**Local Storage Key:** `expense-tracker-transactions`

**Storage Structure:**
```javascript
[
  {
    id: "1234567890123",
    itemName: "Lunch",
    amount: 12.50,
    category: "Food",
    timestamp: 1234567890123
  },
  {
    id: "1234567890124",
    itemName: "Bus fare",
    amount: 2.75,
    category: "Transport",
    timestamp: 1234567890124
  }
]
```

**Storage Constraints:**
- Maximum size: Limited by browser Local Storage quota (typically 5-10MB)
- Format: JSON array of transaction objects
- Encoding: UTF-8

### Category Aggregation Model

```javascript
{
  Food: {
    total: Number,      // Sum of all Food transactions
    percentage: Number, // Percentage of total spending
    color: String       // Chart color (e.g., "#4CAF50")
  },
  Transport: {
    total: Number,
    percentage: Number,
    color: String       // (e.g., "#2196F3")
  },
  Fun: {
    total: Number,
    percentage: Number,
    color: String       // (e.g., "#FF9800")
  }
}
```

## UI/UX Design

### Layout Structure

```
┌─────────────────────────────────────────────────────┐
│                 Expense Tracker                      │
│                                                      │
│  Total Balance: $XXX.XX                             │
│                                                      │
│  ┌────────────────────────────────────────────┐    │
│  │ Add Transaction                             │    │
│  │                                             │    │
│  │ Item Name: [________________]              │    │
│  │ Amount:    [________________]              │    │
│  │ Category:  [▼ Select Category]             │    │
│  │                                             │    │
│  │            [Add Transaction]                │    │
│  └────────────────────────────────────────────┘    │
│                                                      │
│  ┌────────────────────────────────────────────┐    │
│  │ Transaction History                         │    │
│  │ ┌────────────────────────────────────────┐ │    │
│  │ │ Lunch - $12.50 (Food)           [X]    │ │    │
│  │ │ Bus fare - $2.75 (Transport)    [X]    │ │    │
│  │ │ Movie - $15.00 (Fun)            [X]    │ │    │
│  │ └────────────────────────────────────────┘ │    │
│  └────────────────────────────────────────────┘    │
│                                                      │
│  ┌────────────────────────────────────────────┐    │
│  │ Spending Distribution                       │    │
│  │                                             │    │
│  │         [Pie Chart Visualization]           │    │
│  │                                             │    │
│  └────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────┘
```

### Input Form Design

**Form Fields:**
- Item Name: Text input, placeholder "e.g., Lunch"
- Amount: Number input, placeholder "0.00", step="0.01"
- Category: Dropdown select with options: Food, Transport, Fun

**Validation Feedback:**
- Display error message below form when validation fails
- Error message styling: Red text, clear description
- Clear error message on successful submission

**Form Behavior:**
- Clear all fields after successful submission
- Focus returns to item name field
- Submit button disabled during processing (prevent double-submit)

### Transaction List Design

**List Item Structure:**
```
[Item Name] - $[Amount] ([Category])  [Delete Button]
```

**Styling:**
- Scrollable container (max-height: 300px)
- Each item has hover effect
- Delete button appears as "X" or trash icon
- Most recent transactions at top
- Empty state: "No transactions yet. Add your first expense!"

**Interaction:**
- Click delete button → confirm deletion → remove from list
- Smooth removal animation (fade out)

### Total Balance Display

**Position:** Top of page, prominent placement
**Format:** "Total Balance: $XXX.XX"
**Styling:** Large font size, bold, distinct color
**Update:** Smooth transition animation when value changes

### Pie Chart Visualization

**Chart Configuration:**
- Type: Pie chart (Chart.js)
- Size: Responsive, maintains aspect ratio
- Legend: Display category names with colors
- Tooltips: Show amount and percentage on hover
- Empty state: "No data to display. Add transactions to see your spending distribution."

**Category Colors:**
- Food: Green (#4CAF50)
- Transport: Blue (#2196F3)
- Fun: Orange (#FF9800)

**Chart Updates:**
- Animate transitions when data changes
- Maintain chart instance, update data rather than recreate (performance)

## Integration Approach

### Chart.js Integration

**Library Version:** Chart.js v4.x (latest stable)

**Loading Strategy:**
```html
<!-- CDN approach for simplicity -->
<script src="https://cdn.jsdelivr.net/npm/chart.js@4"></script>
```

**Initialization:**
```javascript
// Create chart instance in Visualizer constructor
this.chart = new Chart(canvasElement, {
  type: 'pie',
  data: {
    labels: [],
    datasets: [{
      data: [],
      backgroundColor: []
    }]
  },
  options: {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom'
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            // Custom tooltip showing amount and percentage
          }
        }
      }
    }
  }
});
```

**Update Pattern:**
```javascript
// Update existing chart data
updateChart(transactions) {
  const categoryData = this.aggregateByCategory(transactions);
  this.chart.data.labels = Object.keys(categoryData);
  this.chart.data.datasets[0].data = Object.values(categoryData).map(c => c.total);
  this.chart.data.datasets[0].backgroundColor = Object.values(categoryData).map(c => c.color);
  this.chart.update();
}
```

### Local Storage Integration

**Storage Key Convention:** `expense-tracker-transactions`

**Save Operation:**
```javascript
saveTransactions(transactions) {
  try {
    const json = JSON.stringify(transactions);
    localStorage.setItem(this.storageKey, json);
  } catch (error) {
    if (error.name === 'QuotaExceededError') {
      // Handle quota exceeded
    }
    throw error;
  }
}
```

**Load Operation:**
```javascript
loadTransactions() {
  try {
    const json = localStorage.getItem(this.storageKey);
    if (!json) return [];
    
    const data = JSON.parse(json);
    if (!this.validateData(data)) {
      console.error('Invalid data structure');
      return [];
    }
    return data;
  } catch (error) {
    console.error('Failed to load transactions:', error);
    return [];
  }
}
```

**Availability Check:**
```javascript
isStorageAvailable() {
  try {
    const test = '__storage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (error) {
    return false;
  }
}
```

## Local Storage Implementation Details

### Data Persistence Strategy

**Write Operations:**
- Trigger: After every add or delete transaction
- Timing: Synchronous (within 50ms requirement)
- Error handling: Display user-facing error message if save fails

**Read Operations:**
- Trigger: On application initialization (page load)
- Fallback: Empty array if no data or corrupted data
- Validation: Check array structure and transaction schema

### Data Validation

**Schema Validation:**
```javascript
validateData(data) {
  if (!Array.isArray(data)) return false;
  
  return data.every(transaction => {
    return transaction.id &&
           typeof transaction.itemName === 'string' &&
           typeof transaction.amount === 'number' &&
           transaction.amount > 0 &&
           ['Food', 'Transport', 'Fun'].includes(transaction.category) &&
           typeof transaction.timestamp === 'number';
  });
}
```

**Corruption Handling:**
- If validation fails, log error to console
- Return empty array (fresh start)
- Optionally: Display warning message to user about data loss

### Storage Quota Management

**Quota Exceeded Handling:**
- Catch `QuotaExceededError` exception
- Display error message: "Storage limit reached. Please delete some transactions."
- Prevent new transaction creation until space is available
- Consider implementing data export feature for backup

**Storage Size Estimation:**
- Average transaction: ~150 bytes
- 5MB quota: ~33,000 transactions (well beyond typical use)
- No automatic cleanup needed for normal usage


## Error Handling

### Input Validation Errors

**Missing Fields:**
- Error Message: "Please fill in all fields"
- Display Location: Below form, above submit button
- Styling: Red text with warning icon
- Recovery: User corrects input and resubmits

**Invalid Amount:**
- Error Message: "Please enter a valid number for amount"
- Trigger: Non-numeric input or negative number
- Display Location: Below amount field
- Recovery: User enters valid numeric value

**Invalid Category:**
- Prevention: Dropdown only allows valid selections
- Fallback: If somehow invalid, default to first category (Food)

### Storage Errors

**Local Storage Unavailable:**
- Detection: On application initialization
- Error Message: "Local Storage is not available. This application requires Local Storage to function."
- Display: Modal or prominent banner at top of page
- Action: Disable all functionality, provide explanation

**Quota Exceeded:**
- Detection: On save operation
- Error Message: "Storage limit reached. Please delete some transactions to free up space."
- Display: Alert or toast notification
- Action: Prevent new transaction creation, allow deletion

**Corrupted Data:**
- Detection: On load, during validation
- Error Message: "Data corruption detected. Starting with empty transaction list."
- Display: Console warning + optional user notification
- Action: Clear corrupted data, start fresh

### Chart Rendering Errors

**Chart.js Load Failure:**
- Detection: Check if Chart.js is loaded before initialization
- Error Message: "Failed to load chart library. Visualization unavailable."
- Display: In place of chart
- Action: Application continues without visualization

**Empty Data State:**
- Not an error, but handled gracefully
- Display: "No data to display. Add transactions to see your spending distribution."
- Action: Show placeholder message instead of empty chart

### Error Recovery Strategy

**Graceful Degradation:**
- If visualization fails, core functionality (add/delete/list) continues
- If storage fails, display error but don't crash application
- Log all errors to console for debugging

**User Feedback:**
- All errors provide clear, actionable messages
- No technical jargon in user-facing messages
- Provide guidance on how to resolve the issue

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Transaction Creation and Persistence Round-Trip

*For any* valid transaction (with non-empty item name, positive numeric amount, and valid category), creating the transaction and then reloading the application should result in the transaction being present in the loaded data with all fields intact.

**Validates: Requirements 1.1, 1.5, 2.4, 6.1**

### Property 2: Invalid Transaction Rejection

*For any* transaction with missing fields (empty item name, missing amount, or missing category), attempting to create the transaction should result in a validation error and the transaction should not be added to the list or persisted to storage.

**Validates: Requirements 1.2**

### Property 3: Form Clearing After Creation

*For any* valid transaction, after successfully creating the transaction, all form fields should be empty and ready for the next entry.

**Validates: Requirements 1.6**

### Property 4: Complete Transaction Rendering

*For any* list of transactions, the rendered display should include all transactions with each showing its complete data (item name, amount, and category).

**Validates: Requirements 2.1, 2.3**

### Property 5: Reverse Chronological Display Order

*For any* list of transactions with different timestamps, the display order should be reverse chronological (most recent first).

**Validates: Requirements 2.5**

### Property 6: Transaction Deletion Removes from Storage

*For any* transaction in the list, deleting that transaction should result in it being removed from both the display and Local Storage.

**Validates: Requirements 3.1, 3.2**

### Property 7: Total Balance Equals Sum of Amounts

*For any* list of transactions, the displayed total balance should equal the sum of all transaction amounts.

**Validates: Requirements 4.2, 3.3**

### Property 8: Chart Data Reflects Category Aggregation

*For any* list of transactions, the pie chart data should show the correct total spending for each category, with amounts and percentages that sum to 100% of the total.

**Validates: Requirements 5.1, 5.5, 3.4**

## Testing Strategy

### Dual Testing Approach

The testing strategy employs both unit tests and property-based tests to ensure comprehensive coverage:

**Unit Tests** focus on:
- Specific examples that demonstrate correct behavior
- Edge cases (empty states, boundary conditions)
- Error conditions (storage unavailable, quota exceeded, corrupted data)
- Integration points (Chart.js initialization, Local Storage API calls)

**Property-Based Tests** focus on:
- Universal properties that hold for all inputs
- Comprehensive input coverage through randomization
- Validating correctness properties defined in this design document

Both approaches are complementary and necessary. Unit tests catch concrete bugs and verify specific scenarios, while property tests verify general correctness across a wide range of inputs.

### Property-Based Testing Configuration

**Library Selection:** 
- JavaScript: Use `fast-check` library for property-based testing
- Installation: `npm install --save-dev fast-check`

**Test Configuration:**
- Minimum 100 iterations per property test (due to randomization)
- Each property test must reference its design document property
- Tag format: `// Feature: expense-budget-visualizer, Property {number}: {property_text}`

**Example Property Test Structure:**
```javascript
// Feature: expense-budget-visualizer, Property 1: Transaction Creation and Persistence Round-Trip
test('transaction creation and persistence round-trip', () => {
  fc.assert(
    fc.property(
      fc.record({
        itemName: fc.string({ minLength: 1 }),
        amount: fc.float({ min: 0.01, max: 10000 }),
        category: fc.constantFrom('Food', 'Transport', 'Fun')
      }),
      (transaction) => {
        // Test implementation
      }
    ),
    { numRuns: 100 }
  );
});
```

### Unit Testing Strategy

**Test Categories:**

1. **Transaction Management Tests**
   - Add valid transaction (example)
   - Add transaction with missing fields (error case)
   - Delete transaction (example)
   - Empty state display (edge case)

2. **Storage Tests**
   - Save and load transactions (integration)
   - Handle corrupted data (error case)
   - Handle quota exceeded (error case)
   - Handle unavailable storage (error case)

3. **Calculation Tests**
   - Total balance with zero transactions (edge case)
   - Total balance with single transaction (example)
   - Category aggregation with mixed transactions (example)

4. **UI Tests**
   - Form validation feedback (example)
   - Transaction list rendering (example)
   - Chart rendering with data (example)
   - Chart empty state (edge case)

**Testing Tools:**
- Test Framework: Jest or Vitest
- DOM Testing: jsdom or happy-dom
- Mocking: Mock Local Storage API for isolated tests

### Test Coverage Goals

- Unit test coverage: 80%+ of code paths
- Property tests: All 8 correctness properties implemented
- Edge cases: All error conditions tested
- Integration: Chart.js and Local Storage integration verified

### Testing Best Practices

- Keep tests isolated (no shared state between tests)
- Mock external dependencies (Local Storage, Chart.js)
- Use descriptive test names
- Test one behavior per test
- Avoid testing implementation details
- Focus on observable behavior and outputs
