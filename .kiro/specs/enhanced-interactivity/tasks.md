# Implementation Plan: Enhanced Interactivity

## Overview

This implementation plan extends the existing Expense Budget Visualizer with three major enhancements: custom category management, flexible transaction sorting, and dark/light mode theming. The implementation builds upon the existing vanilla JavaScript architecture, adding three new components (CategoryManager, SortController, ThemeManager) that integrate seamlessly with the current ExpenseTracker, Visualizer, and LocalStorageManager components. All new functionality maintains backward compatibility with existing user data and preserves the client-side-only architecture using Local Storage for persistence.

## Tasks

- [ ] 1. Implement CategoryManager component
  - [x] 1.1 Create CategoryManager class structure
    - Implement constructor accepting storageManager and defaultCategories parameters
    - Initialize custom categories array
    - Implement `getAllCategories()` method to return default + custom categories
    - Implement `getCustomCategories()` method to return only custom categories
    - Implement `isDefaultCategory(name)` method to check if category is default
    - _Requirements: 1.1, 1.4, 2.2_

  - [x] 1.2 Implement custom category creation logic
    - Implement `addCustomCategory(name)` method
    - Validate category name is non-empty after trim
    - Validate category name does not duplicate existing category (case-insensitive)
    - Generate unique color using `generateColor(name)` method
    - Add category to custom categories array
    - Call storageManager to persist custom categories
    - Return validation errors for invalid input
    - _Requirements: 1.2, 1.3, 1.5, 1.6_

  - [ ]* 1.3 Write property test for custom category name validation
    - **Property 1: Custom Category Name Validation**
    - **Validates: Requirements 1.2, 1.3**

  - [ ]* 1.4 Write property test for custom category persistence
    - **Property 2: Custom Category Persistence Round-Trip**
    - **Validates: Requirements 1.5, 1.7, 2.4**

  - [x] 1.5 Implement color generation algorithm
    - Implement `generateColor(categoryName)` method using hash-based algorithm
    - Hash category name to numeric value
    - Convert hash to HSL hue (0-360)
    - Avoid hues too close to default categories (green ~120, blue ~210, orange ~30)
    - Use fixed saturation (65%) and lightness (50%) for light mode
    - Implement `hslToHex(h, s, l)` helper method
    - Implement `hexToHSL(hex)` helper method
    - Implement `adjustColorForDarkMode(hexColor)` method (increase lightness by 15%)
    - _Requirements: 1.6, TC-5_

  - [ ]* 1.6 Write property test for color generation
    - **Property 3: Custom Category Color Uniqueness**
    - **Validates: Requirements 1.6**

  - [x] 1.7 Implement custom category deletion logic
    - Implement `deleteCustomCategory(name, transactions)` method
    - Validate category is not a default category
    - Find all transactions with this category
    - Reassign transactions to first default category ("Food")
    - Remove category from custom categories array
    - Call storageManager to persist updated custom categories
    - Call storageManager to persist updated transactions
    - Return validation errors if attempting to delete default category
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

  - [ ]* 1.8 Write property test for default category protection
    - **Property 5: Default Category Protection**
    - **Validates: Requirements 2.2**

  - [ ]* 1.9 Write property test for transaction reassignment
    - **Property 6: Transaction Reassignment on Category Deletion**
    - **Validates: Requirements 2.5**

  - [x] 1.10 Implement category color lookup
    - Implement `getCategoryColor(categoryName)` method
    - Check if category is default, return default color
    - Check if category is custom, return custom color
    - Return fallback color if category not found
    - _Requirements: 1.6, 9.3_

- [ ] 2. Extend LocalStorageManager for new data types
  - [x] 2.1 Implement custom categories storage methods
    - Implement `saveCustomCategories(categories)` method with JSON serialization
    - Implement `loadCustomCategories()` method with JSON deserialization
    - Implement `validateCustomCategoryData(data)` method to check schema
    - Use storage key: `expense-tracker-custom-categories`
    - Handle corrupted data by returning empty array
    - Add error handling for QuotaExceededError
    - _Requirements: 1.5, 1.7, 2.4_

  - [x] 2.2 Implement sort preference storage methods
    - Implement `saveSortPreference(preference)` method with JSON serialization
    - Implement `loadSortPreference()` method with JSON deserialization
    - Implement `validateSortPreferenceData(data)` method to check schema
    - Use storage key: `expense-tracker-sort-preference`
    - Handle corrupted data by returning default preference
    - Validate criteria is one of: "timestamp", "amount", "category"
    - Validate order is one of: "ascending", "descending"
    - _Requirements: 5.1, 5.2_

  - [x] 2.3 Implement theme preference storage methods
    - Implement `saveThemePreference(preference)` method with JSON serialization
    - Implement `loadThemePreference()` method with JSON deserialization
    - Implement `validateThemePreferenceData(data)` method to check schema
    - Use storage key: `expense-tracker-theme-preference`
    - Handle corrupted data by returning default preference (light mode)
    - Validate mode is one of: "light", "dark"
    - _Requirements: 8.1, 8.2_

  - [ ]* 2.4 Write unit tests for LocalStorageManager extensions
    - Test save and load custom categories with valid data
    - Test handling of corrupted custom category data
    - Test save and load sort preference with valid data
    - Test handling of corrupted sort preference data
    - Test save and load theme preference with valid data
    - Test handling of corrupted theme preference data
    - Test quota exceeded error handling for all new data types
    - _Requirements: 1.5, 1.7, 5.1, 5.2, 8.1, 8.2_

- [ ] 3. Implement SortController component
  - [x] 3.1 Create SortController class structure
    - Implement constructor accepting storageManager parameter
    - Initialize sort preference from storage or default
    - Implement `getSortPreference()` method to return current preference
    - Implement `getDefaultPreference()` method to return default (timestamp descending)
    - _Requirements: 3.1, 5.4_

  - [x] 3.2 Implement sort preference management
    - Implement `setSortPreference(criteria, order)` method
    - Validate criteria is one of: "timestamp", "amount", "category"
    - Validate order is one of: "ascending", "descending"
    - Update internal preference state
    - Call storageManager to persist preference
    - Return validation errors for invalid input
    - _Requirements: 5.1, 5.2_

  - [ ]* 3.3 Write property test for sort preference persistence
    - **Property 10: Sort Preference Persistence Round-Trip**
    - **Validates: Requirements 5.1, 5.2, 5.3**

  - [x] 3.4 Implement transaction sorting logic
    - Implement `sortTransactions(transactions, criteria, order)` method
    - For amount sorting: sort by amount in specified order
    - For category sorting: group by category alphabetically, then timestamp descending within groups
    - For timestamp sorting: sort by timestamp in specified order
    - Return sorted copy of transactions array (do not mutate original)
    - _Requirements: 3.2, 3.3, 4.1, 4.2, 4.3_

  - [ ]* 3.5 Write property test for amount sorting correctness
    - **Property 7: Transaction Sorting Correctness**
    - **Validates: Requirements 3.2, 3.3**

  - [ ]* 3.6 Write property test for category sorting correctness
    - **Property 8: Category Sorting Correctness**
    - **Validates: Requirements 4.1, 4.2, 4.3**

  - [ ]* 3.7 Write property test for sort preference maintenance
    - **Property 9: Sort Preference Maintenance**
    - **Validates: Requirements 3.4, 3.5, 4.4**

  - [ ]* 3.8 Write unit tests for SortController
    - Test sort by amount ascending with specific transactions
    - Test sort by amount descending with specific transactions
    - Test sort by category with mixed default and custom categories
    - Test sort by timestamp ascending
    - Test sort by timestamp descending
    - Test empty transaction list sorting
    - Test single transaction sorting
    - Test invalid sort criteria handling
    - _Requirements: 3.2, 3.3, 4.1, 4.2, 4.3_

- [ ] 4. Implement ThemeManager component
  - [x] 4.1 Create ThemeManager class structure
    - Implement constructor accepting storageManager and visualizer parameters
    - Initialize theme preference from storage or default (light mode)
    - Implement `getCurrentTheme()` method to return current theme mode
    - _Requirements: 8.3, 8.4_

  - [x] 4.2 Implement theme switching logic
    - Implement `setTheme(mode)` method
    - Validate mode is "light" or "dark"
    - Update internal theme state
    - Call `applyTheme(mode)` to update UI
    - Call storageManager to persist theme preference
    - Return validation errors for invalid mode
    - _Requirements: 6.1, 6.2, 7.1, 7.2, 8.1_

  - [x] 4.3 Implement theme toggle logic
    - Implement `toggleTheme()` method
    - Switch between light and dark modes
    - Call `setTheme()` with new mode
    - _Requirements: 6.1, 7.1_

  - [x] 4.4 Implement theme application to DOM
    - Implement `applyTheme(mode)` method
    - Add or remove `theme-dark` class on body element
    - Add or remove `theme-light` class on body element
    - Ensure smooth transition (300ms)
    - Call visualizer to update chart colors for theme
    - _Requirements: 6.2, 6.5, 7.1, 7.2, 7.3_

  - [ ]* 4.5 Write property test for theme preference persistence
    - **Property 11: Theme Preference Persistence Round-Trip**
    - **Validates: Requirements 8.1, 8.2, 8.3**

  - [x] 4.6 Implement chart color adaptation for themes
    - Implement `getChartColors(categories)` method
    - For each category, get base color from CategoryManager
    - If dark mode, adjust colors using `adjustColorForDarkMode()`
    - Return color mapping object
    - _Requirements: 6.3, 7.2_

  - [ ]* 4.7 Write unit tests for ThemeManager
    - Test toggle to dark mode
    - Test toggle to light mode
    - Test theme CSS classes applied correctly
    - Test chart colors updated for dark mode
    - Test chart colors updated for light mode
    - Test no theme preference in storage defaults to light
    - Test invalid theme mode handling
    - _Requirements: 6.1, 6.2, 6.3, 7.1, 7.2, 8.3, 8.4_

- [ ] 5. Checkpoint - Ensure all new components work independently
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 6. Modify ExpenseTracker to support custom categories and sorting
  - [x] 6.1 Update ExpenseTracker constructor
    - Add categoryManager parameter to constructor
    - Add sortController parameter to constructor
    - Store references to new components
    - _Requirements: 9.1_

  - [x] 6.2 Modify transaction validation for custom categories
    - Update `addTransaction()` method to validate against all categories
    - Call `categoryManager.getAllCategories()` to get valid categories
    - Update validation error messages
    - _Requirements: 1.4, 9.1, 9.5_

  - [x] 6.3 Modify transaction list rendering for sorting
    - Update `renderTransactionList()` method to accept sort criteria and order
    - Call `sortController.sortTransactions()` to get sorted transactions
    - Render sorted transactions
    - Maintain existing rendering logic (delete buttons, formatting)
    - _Requirements: 3.2, 3.3, 3.4, 3.5, 4.1, 4.2, 4.3, 4.4_

  - [x] 6.4 Add category dropdown update method
    - Implement `updateCategoryDropdown(categories)` method
    - Clear existing options except "Select Category" placeholder
    - Add default categories with visual distinction
    - Add custom categories with visual distinction
    - Maintain selected value if still valid
    - _Requirements: 1.4, 2.3_

  - [ ]* 6.5 Write property test for custom category dropdown integration
    - **Property 4: Custom Category Dropdown Integration**
    - **Validates: Requirements 1.4, 2.3**

  - [ ]* 6.6 Write property test for custom category transaction integration
    - **Property 12: Custom Category Transaction Integration**
    - **Validates: Requirements 9.1, 9.2, 9.3, 9.4**

  - [ ]* 6.7 Write property test for category validation with custom categories
    - **Property 13: Category Validation with Custom Categories**
    - **Validates: Requirements 9.5**

  - [ ]* 6.8 Write unit tests for ExpenseTracker modifications
    - Test adding transaction with custom category
    - Test deleting transaction with custom category
    - Test transaction validation rejects invalid custom category
    - Test category dropdown updates when custom categories change
    - Test rendering with sort by amount
    - Test rendering with sort by category
    - Test rendering with sort by timestamp
    - _Requirements: 9.1, 9.2, 9.5_

- [ ] 7. Modify Visualizer to support custom categories and themes
  - [x] 7.1 Update Visualizer constructor
    - Add categoryManager parameter to constructor (optional for backward compatibility)
    - Store reference to categoryManager
    - _Requirements: 9.3_

  - [x] 7.2 Modify chart data aggregation for custom categories
    - Update `aggregateByCategory()` method to accept categoryManager parameter
    - Get all categories from categoryManager (default + custom)
    - Initialize category data for all categories
    - Get colors from categoryManager instead of hardcoded mapping
    - Maintain existing aggregation logic
    - _Requirements: 9.3_

  - [-] 7.3 Implement chart color update for themes
    - Implement `updateColorsForTheme(theme)` method
    - Get current chart data
    - Update background colors based on theme
    - Call chart.update() to refresh display
    - _Requirements: 6.3, 7.2_

  - [x] 7.4 Modify chart update method for theme awareness
    - Update `updateChart()` method to use theme-aware colors
    - Get current theme from ThemeManager
    - Adjust colors if in dark mode
    - Maintain existing chart update logic
    - _Requirements: 6.3, 7.2_

  - [ ]* 7.5 Write unit tests for Visualizer modifications
    - Test chart displays custom categories with correct colors
    - Test chart colors adjust for dark mode
    - Test chart colors adjust for light mode
    - Test aggregation includes custom categories
    - Test backward compatibility (works without categoryManager)
    - _Requirements: 9.3, 6.3, 7.2_

- [x] 8. Implement category management UI
  - [x] 8.1 Add category management section to HTML
    - Add new section below transaction form
    - Add heading "Manage Categories"
    - Add container for custom category list
    - Add input field for new category name
    - Add "Add Category" button
    - Add error message display area
    - _Requirements: 1.1, 2.1_

  - [x] 8.2 Implement category list rendering
    - Create function `renderCustomCategoryList(categoryManager)`
    - Get custom categories from categoryManager
    - Create DOM elements for each category with delete button
    - Display category name with color preview
    - Handle empty state (no custom categories)
    - _Requirements: 1.1, 2.1_

  - [x] 8.3 Implement add category event handler
    - Get category input field and add button references
    - Add click event listener to add button
    - Extract category name from input
    - Call categoryManager.addCustomCategory()
    - Display validation errors if creation fails
    - Clear input field on success
    - Update category list display
    - Update transaction form category dropdown
    - _Requirements: 1.1, 1.2, 1.3, 1.4_

  - [x] 8.4 Implement delete category event handler
    - Add event delegation for delete buttons on category list
    - Extract category name from clicked button
    - Show confirmation dialog with transaction count
    - Call categoryManager.deleteCustomCategory() if confirmed
    - Update category list display
    - Update transaction form category dropdown
    - Update transaction list (to show reassigned categories)
    - Update chart
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6_

  - [ ]* 8.5 Write unit tests for category management UI
    - Test add category button creates category
    - Test add category with empty name shows error
    - Test add category with duplicate name shows error
    - Test delete category button removes category
    - Test delete category with transactions shows confirmation
    - Test delete default category is prevented
    - Test category list updates after add/delete
    - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 2.5_

- [x] 9. Implement sort controls UI
  - [x] 9.1 Add sort controls to HTML
    - Add sort controls above transaction list
    - Add "Sort by:" label
    - Add dropdown for sort criteria (Most Recent, Oldest First, Highest Amount, Lowest Amount, By Category)
    - Style controls to match existing UI
    - _Requirements: 3.1_

  - [x] 9.2 Implement sort control event handler
    - Get sort dropdown reference
    - Add change event listener to dropdown
    - Extract selected sort criteria and order
    - Call sortController.setSortPreference()
    - Call expenseTracker.renderTransactionList() with new sort
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

  - [x] 9.3 Update sort controls on initialization
    - Load sort preference from sortController
    - Set dropdown value to match saved preference
    - _Requirements: 5.2, 5.3_

  - [ ]* 9.4 Write unit tests for sort controls UI
    - Test sort dropdown changes sort order
    - Test sort preference persists after page reload
    - Test sort preference maintained after adding transaction
    - Test sort preference maintained after deleting transaction
    - _Requirements: 3.1, 3.4, 3.5, 5.2, 5.3_

- [x] 10. Implement theme toggle UI
  - [x] 10.1 Add theme toggle to HTML
    - Add theme toggle button in header (top-right corner)
    - Add sun/moon icons or text labels
    - Style toggle button to match existing UI
    - Ensure keyboard accessibility
    - _Requirements: 6.1, 7.1_

  - [x] 10.2 Implement theme toggle event handler
    - Get theme toggle button reference
    - Add click event listener to button
    - Call themeManager.toggleTheme()
    - Update button icon/label to reflect current theme
    - _Requirements: 6.1, 6.2, 7.1, 7.2_

  - [x] 10.3 Update theme toggle on initialization
    - Load theme preference from themeManager
    - Set button icon/label to match saved theme
    - _Requirements: 8.2, 8.3_

  - [ ]* 10.4 Write unit tests for theme toggle UI
    - Test theme toggle button switches theme
    - Test theme preference persists after page reload
    - Test theme CSS classes applied correctly
    - Test button icon/label updates with theme
    - _Requirements: 6.1, 7.1, 8.2, 8.3_

- [x] 11. Implement CSS for dark mode
  - [x] 11.1 Add CSS custom properties for theming
    - Define CSS variables for light mode colors
    - Define CSS variables for dark mode colors
    - Use variables throughout existing CSS
    - _Requirements: 6.2, 7.1, NFR-3_

  - [x] 11.2 Implement dark mode color scheme
    - Add `.theme-dark` class styles
    - Override CSS variables for dark mode
    - Ensure 4.5:1 contrast ratio for text (WCAG AA)
    - Ensure 3:1 contrast ratio for UI components
    - _Requirements: 6.2, 6.4, NFR-3_

  - [x] 11.3 Add smooth theme transition
    - Add CSS transitions for color changes (300ms)
    - Apply transitions to background, text, borders
    - Ensure transitions don't affect layout
    - _Requirements: 6.5_

  - [x] 11.4 Style new UI components
    - Style category management section
    - Style sort controls
    - Style theme toggle button
    - Ensure consistent styling with existing components
    - Ensure responsive design for new components
    - _Requirements: NFR-1_

  - [ ]* 11.5 Write manual accessibility tests
    - Verify dark mode meets WCAG AA contrast requirements
    - Verify light mode meets WCAG AA contrast requirements
    - Verify keyboard navigation works for all new controls
    - Verify screen reader compatibility
    - _Requirements: NFR-3_

- [ ] 12. Update application initialization
  - [ ] 12.1 Modify initializeApp function
    - Initialize CategoryManager with storageManager and default categories
    - Load custom categories from storage
    - Initialize SortController with storageManager
    - Load sort preference from storage
    - Initialize ThemeManager with storageManager and visualizer
    - Load and apply theme preference before rendering
    - Pass categoryManager and sortController to ExpenseTracker constructor
    - Update category dropdown with all categories
    - Apply saved sort preference to initial render
    - _Requirements: 1.7, 5.2, 5.3, 8.2, 8.3_

  - [ ] 12.2 Set up event handlers for new features
    - Call setupCategoryManagementUI() to wire category UI
    - Call setupSortControls() to wire sort UI
    - Call setupThemeToggle() to wire theme UI
    - _Requirements: 1.1, 2.1, 3.1, 6.1, 7.1_

  - [ ]* 12.3 Write integration tests for initialization
    - Test application loads with no custom categories
    - Test application loads with existing custom categories
    - Test application loads with saved sort preference
    - Test application loads with saved theme preference
    - Test application loads with all saved preferences
    - Test backward compatibility with existing data
    - _Requirements: 1.7, 5.2, 5.3, 8.2, 8.3, NFR-4_

- [x] 13. Implement backward compatibility handling
  - [x] 13.1 Handle missing custom categories gracefully
    - If loadCustomCategories() returns empty, use only default categories
    - Ensure existing transactions with default categories still work
    - Log warning if custom category data is corrupted
    - _Requirements: NFR-4_

  - [x] 13.2 Handle missing sort preference gracefully
    - If loadSortPreference() returns null, use default (timestamp descending)
    - Ensure transaction list renders correctly with default sort
    - _Requirements: 5.4, NFR-4_

  - [x] 13.3 Handle missing theme preference gracefully
    - If loadThemePreference() returns null, use default (light mode)
    - Ensure UI renders correctly in light mode
    - _Requirements: 8.4, NFR-4_

  - [ ]* 13.4 Write backward compatibility tests
    - Test loading transactions without custom categories
    - Test loading transactions when no custom categories exist
    - Test loading transactions when no sort preference exists
    - Test loading transactions when no theme preference exists
    - Test existing transaction validation still works
    - _Requirements: NFR-4_

- [ ] 14. Final testing and validation
  - [ ] 14.1 Run all unit tests and property tests
    - Verify all tests pass
    - Check test coverage meets 80%+ goal
    - Verify all 13 correctness properties are tested
    - _Requirements: All_

  - [ ] 14.2 Manual browser testing
    - Test custom category creation and deletion
    - Test transaction sorting by all criteria
    - Test theme toggle between light and dark modes
    - Test all features work together
    - Test in Chrome, Firefox, Edge, Safari
    - Verify responsive design on different screen sizes
    - _Requirements: TC-3, NFR-1, NFR-2_

  - [ ] 14.3 Performance validation
    - Verify theme switching is instant (< 100ms)
    - Verify sorting is instant with no lag
    - Verify category operations are responsive
    - _Requirements: NFR-2_

  - [ ] 14.4 Accessibility validation
    - Verify dark mode contrast meets WCAG AA
    - Verify keyboard navigation works for all controls
    - Test with screen reader
    - _Requirements: NFR-3_

  - [ ] 14.5 Backward compatibility validation
    - Test with existing user data (no custom categories)
    - Verify no data loss or errors
    - Verify smooth upgrade experience
    - _Requirements: NFR-4_

- [ ] 15. Checkpoint - Ensure all tests pass and feature is complete
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples, edge cases, and error conditions
- The implementation extends existing vanilla JavaScript with no build tools required
- All new data is stored client-side in browser Local Storage with three new keys
- Backward compatibility is maintained - existing user data continues to work without migration
- Custom category colors are generated deterministically using a hash-based algorithm
- Dark mode meets WCAG AA contrast requirements for accessibility
- Sort preferences and theme preferences persist across sessions
