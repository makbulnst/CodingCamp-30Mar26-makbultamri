# Implementation Plan: Expense Budget Visualizer

## Overview

This implementation plan breaks down the Expense Budget Visualizer into discrete coding tasks. The application will be built using vanilla JavaScript, HTML, and CSS with Chart.js for visualization. The implementation follows a modular component-based architecture with three core components: Local_Storage_Manager (data persistence), Expense_Tracker (transaction management), and Visualizer (chart rendering). Each task builds incrementally, with early validation through testing to catch errors quickly.

## Tasks

- [x] 1. Set up project structure and HTML foundation
  - Create `index.html` with semantic HTML structure
  - Add meta tags for responsive design and character encoding
  - Create container divs for total balance, form, transaction list, and chart
  - Include Chart.js CDN link in HTML head
  - Create `css/` and `js/` directories
  - _Requirements: TC-1, TC-3, NFR-1_

- [x] 2. Implement CSS styling for UI components
  - Create `css/styles.css` with clean, minimal design
  - Style total balance display (prominent, large font, bold)
  - Style transaction form (input fields, dropdown, submit button)
  - Style transaction list (scrollable container, max-height 300px, hover effects)
  - Style chart container with responsive sizing
  - Add error message styling (red text, clear visibility)
  - Implement responsive layout for different screen sizes
  - _Requirements: NFR-1, NFR-3_

- [ ] 3. Implement Local_Storage_Manager component
  - [x] 3.1 Create `js/app.js` and implement LocalStorageManager class
    - Implement constructor with storage key parameter
    - Implement `isStorageAvailable()` method to check Local Storage availability
    - Implement `saveTransactions(transactions)` method with JSON serialization
    - Implement `loadTransactions()` method with JSON deserialization
    - Implement `validateData(data)` method to check transaction schema
    - Add error handling for QuotaExceededError
    - Add error handling for corrupted data
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

  - [ ]* 3.2 Write property test for Local_Storage_Manager
    - **Property 1: Transaction Creation and Persistence Round-Trip**
    - **Validates: Requirements 1.1, 1.5, 2.4, 6.1**
    - Test that any valid transaction saved and loaded maintains data integrity

  - [ ]* 3.3 Write unit tests for Local_Storage_Manager
    - Test storage availability check
    - Test save and load with valid data
    - Test handling of corrupted data (returns empty array)
    - Test quota exceeded error handling
    - Test unavailable storage error handling
    - _Requirements: 6.3, 6.4, 6.5_

- [ ] 4. Implement Expense_Tracker component
  - [x] 4.1 Implement ExpenseTracker class structure
    - Implement constructor accepting storageManager and visualizer dependencies
    - Initialize transactions array
    - Implement `getTransactions()` method
    - Implement `getTotalBalance()` method to sum all transaction amounts
    - _Requirements: 4.1, 4.2_

  - [x] 4.2 Implement transaction creation logic
    - Implement `addTransaction(itemName, amount, category)` method
    - Generate unique transaction ID (timestamp-based)
    - Add timestamp to transaction
    - Validate required fields (non-empty itemName, numeric amount, valid category)
    - Return validation errors for invalid input
    - Call storageManager to persist transaction
    - Update UI after successful creation
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

  - [ ]* 4.3 Write property test for transaction creation
    - **Property 2: Invalid Transaction Rejection**
    - **Validates: Requirements 1.2**
    - Test that transactions with missing fields are rejected

  - [x] 4.4 Implement transaction deletion logic
    - Implement `deleteTransaction(transactionId)` method
    - Remove transaction from array by ID
    - Call storageManager to persist updated list
    - Update total balance display
    - Trigger visualizer update
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

  - [ ]* 4.5 Write property test for transaction deletion
    - **Property 6: Transaction Deletion Removes from Storage**
    - **Validates: Requirements 3.1, 3.2**
    - Test that deleted transactions are removed from storage

  - [x] 4.6 Implement UI rendering methods
    - Implement `renderTransactionList()` method to display all transactions
    - Sort transactions by timestamp (most recent first)
    - Create DOM elements for each transaction with delete button
    - Handle empty state (display "No transactions yet" message)
    - Implement `updateTotalDisplay()` method to show total balance
    - _Requirements: 2.1, 2.2, 2.3, 2.5, 4.1_

  - [ ]* 4.7 Write property tests for display logic
    - **Property 4: Complete Transaction Rendering**
    - **Validates: Requirements 2.1, 2.3**
    - **Property 5: Reverse Chronological Display Order**
    - **Validates: Requirements 2.5**
    - **Property 7: Total Balance Equals Sum of Amounts**
    - **Validates: Requirements 4.2, 3.3**

  - [ ]* 4.8 Write unit tests for Expense_Tracker
    - Test adding valid transaction
    - Test validation error for missing fields
    - Test validation error for non-numeric amount
    - Test deleting transaction
    - Test total balance calculation with zero transactions
    - Test total balance calculation with multiple transactions
    - Test empty state display
    - _Requirements: 1.2, 1.3, 2.2, 4.5_

- [ ] 5. Implement Visualizer component
  - [x] 5.1 Implement Visualizer class structure
    - Implement constructor accepting canvas element
    - Initialize Chart.js instance with pie chart configuration
    - Set up category color mapping (Food: green, Transport: blue, Fun: orange)
    - Configure chart options (responsive, legend position, tooltips)
    - _Requirements: 5.6, TC-1_

  - [x] 5.2 Implement chart data aggregation
    - Implement `aggregateByCategory(transactions)` method
    - Sum transaction amounts by category
    - Calculate percentage of total for each category
    - Return category data object with totals, percentages, and colors
    - _Requirements: 5.1, 5.5_

  - [x] 5.3 Implement chart update logic
    - Implement `updateChart(transactions)` method
    - Call aggregateByCategory to get data
    - Update chart labels, data, and colors
    - Call chart.update() to refresh display
    - Handle empty state (display "No data to display" message)
    - _Requirements: 5.2, 5.3, 5.4_

  - [ ]* 5.4 Write property test for chart data
    - **Property 8: Chart Data Reflects Category Aggregation**
    - **Validates: Requirements 5.1, 5.5, 3.4**
    - Test that chart data correctly aggregates by category with correct percentages

  - [ ]* 5.5 Write unit tests for Visualizer
    - Test category aggregation with mixed transactions
    - Test chart update with data
    - Test empty state display
    - Test percentage calculation accuracy
    - _Requirements: 5.1, 5.2, 5.5_

- [ ] 6. Implement form handling and event listeners
  - [x] 6.1 Set up form submission handler
    - Get form element and input field references
    - Add submit event listener to form
    - Prevent default form submission
    - Extract form values (itemName, amount, category)
    - Call expenseTracker.addTransaction with form values
    - Display validation errors if creation fails
    - Clear form fields on successful submission
    - Clear error messages on successful submission
    - _Requirements: 1.1, 1.2, 1.3, 1.6_

  - [x] 6.2 Set up delete button event listeners
    - Add event delegation for delete buttons on transaction list
    - Extract transaction ID from clicked button
    - Call expenseTracker.deleteTransaction with ID
    - _Requirements: 3.1_

  - [x] 6.3 Implement error display function
    - Create function to display validation errors below form
    - Create function to clear error messages
    - Style error messages with red text
    - _Requirements: 1.2, 1.3_

  - [ ]* 6.4 Write property test for form behavior
    - **Property 3: Form Clearing After Creation**
    - **Validates: Requirements 1.6**
    - Test that form fields are cleared after successful transaction creation

  - [ ]* 6.5 Write unit tests for form handling
    - Test form submission with valid data
    - Test form submission with missing fields shows error
    - Test form submission with invalid amount shows error
    - Test form fields cleared after successful submission
    - Test delete button click removes transaction
    - _Requirements: 1.2, 1.3, 1.6, 3.1_

- [ ] 7. Implement application initialization
  - [x] 7.1 Create initialization function
    - Check if Local Storage is available (display error if not)
    - Instantiate LocalStorageManager with storage key
    - Get canvas element for chart
    - Instantiate Visualizer with canvas element
    - Instantiate ExpenseTracker with storageManager and visualizer
    - Load transactions from storage
    - Render initial transaction list
    - Update initial total balance display
    - Update initial chart
    - Set up form and delete button event listeners
    - _Requirements: 2.4, 6.1, 6.3_

  - [x] 7.2 Add DOMContentLoaded event listener
    - Call initialization function when DOM is ready
    - Handle initialization errors gracefully
    - _Requirements: 2.4, 6.1_

  - [ ]* 7.3 Write integration tests for initialization
    - Test application loads with empty storage
    - Test application loads with existing transactions
    - Test application handles storage unavailable error
    - _Requirements: 2.4, 6.1, 6.3_

- [ ] 8. Implement performance optimizations
  - [x] 8.1 Optimize chart updates
    - Ensure chart.update() is called instead of recreating chart
    - Add debouncing if multiple rapid updates occur
    - _Requirements: 5.3, NFR-2_

  - [x] 8.2 Optimize storage operations
    - Ensure storage writes complete within 50ms
    - Add performance logging for storage operations
    - _Requirements: 6.2, NFR-2_

  - [x] 8.3 Optimize UI updates
    - Ensure total balance updates within 100ms
    - Ensure chart updates within 100ms
    - Add smooth transitions for UI changes
    - _Requirements: 4.3, 4.4, 5.3, NFR-2_

- [ ] 9. Final testing and validation
  - [ ] 9.1 Run all unit tests and property tests
    - Verify all tests pass
    - Check test coverage meets 80%+ goal
    - _Requirements: All_

  - [ ] 9.2 Manual browser testing
    - Test in Chrome, Firefox, Edge, Safari
    - Verify responsive design on different screen sizes
    - Test all user interactions (add, delete, view)
    - Verify chart displays correctly
    - Test error scenarios (storage unavailable, quota exceeded)
    - _Requirements: TC-3, NFR-1, NFR-2, NFR-3_

  - [ ] 9.3 Performance validation
    - Verify fast load time
    - Verify responsive UI interactions
    - Verify no noticeable lag when updating data
    - _Requirements: NFR-2_

- [ ] 10. Checkpoint - Ensure all tests pass and application is functional
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples, edge cases, and error conditions
- The implementation uses vanilla JavaScript with no build tools required
- Chart.js is loaded via CDN for simplicity
- All data is stored client-side in browser Local Storage
