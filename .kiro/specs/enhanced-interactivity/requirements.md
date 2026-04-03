# Requirements Document

## Introduction

The Enhanced Interactivity feature extends the existing Expense Budget Visualizer application with three new capabilities: custom spending categories, flexible transaction sorting, and a dark/light mode theme toggle. These enhancements improve user personalization and usability while maintaining the application's simplicity and client-side architecture. The feature builds upon the existing vanilla JavaScript, HTML, and CSS implementation with Local Storage persistence.

## Glossary

- **Custom_Category**: A user-defined spending category beyond the default Food, Transport, and Fun categories
- **Category_Manager**: The system component responsible for managing both default and custom categories
- **Sort_Controller**: The system component responsible for ordering transactions by different criteria
- **Theme_Manager**: The system component responsible for managing and persisting the dark/light mode preference
- **Default_Category**: One of the three predefined categories: Food, Transport, or Fun
- **Sort_Order**: The direction of sorting, either ascending or descending
- **Theme_Preference**: The user's selected color scheme, either dark or light mode

## Requirements

### Requirement 1: Add Custom Categories

**User Story:** As a user, I want to create my own spending categories, so that I can track expenses that don't fit into Food, Transport, or Fun.

#### Acceptance Criteria

1. THE Category_Manager SHALL provide a user interface for adding custom categories
2. WHEN a user submits a custom category name, THE Category_Manager SHALL validate that the name is non-empty
3. WHEN a user submits a custom category name, THE Category_Manager SHALL validate that the name does not duplicate an existing category name
4. WHEN a custom category is created, THE Category_Manager SHALL add it to the category dropdown in the transaction form
5. WHEN a custom category is created, THE Local_Storage_Manager SHALL persist the custom category list to browser Local Storage
6. THE Category_Manager SHALL assign a unique color to each custom category for chart visualization
7. WHEN the application loads, THE Local_Storage_Manager SHALL retrieve all custom categories from browser Local Storage

### Requirement 2: Delete Custom Categories

**User Story:** As a user, I want to delete custom categories I no longer need, so that I can keep my category list organized.

#### Acceptance Criteria

1. THE Category_Manager SHALL provide a user interface for deleting custom categories
2. THE Category_Manager SHALL prevent deletion of default categories (Food, Transport, Fun)
3. WHEN a custom category is deleted, THE Category_Manager SHALL remove it from the category dropdown
4. WHEN a custom category is deleted, THE Local_Storage_Manager SHALL persist the updated category list to browser Local Storage
5. IF a custom category has associated transactions, THEN THE Category_Manager SHALL reassign those transactions to a default category before deletion
6. WHEN a custom category is deleted, THE Visualizer SHALL update the pie chart immediately

### Requirement 3: Sort Transactions by Amount

**User Story:** As a user, I want to sort my transactions by amount, so that I can quickly identify my largest or smallest expenses.

#### Acceptance Criteria

1. THE Sort_Controller SHALL provide a user interface control for selecting sort criteria
2. WHEN a user selects sort by amount ascending, THE Expense_Tracker SHALL display transactions ordered from lowest to highest amount
3. WHEN a user selects sort by amount descending, THE Expense_Tracker SHALL display transactions ordered from highest to lowest amount
4. THE Sort_Controller SHALL maintain the current sort selection when new transactions are added
5. THE Sort_Controller SHALL maintain the current sort selection when transactions are deleted

### Requirement 4: Sort Transactions by Category

**User Story:** As a user, I want to sort my transactions by category, so that I can see all expenses of the same type grouped together.

#### Acceptance Criteria

1. WHEN a user selects sort by category, THE Expense_Tracker SHALL display transactions grouped by category name in alphabetical order
2. WHILE sorting by category, THE Expense_Tracker SHALL display transactions within each category group sorted by timestamp descending
3. THE Sort_Controller SHALL include both default and custom categories in the sort order
4. THE Sort_Controller SHALL maintain category sort selection when new transactions are added

### Requirement 5: Persist Sort Preference

**User Story:** As a user, I want my sort preference to be remembered, so that I don't have to reselect it every time I open the application.

#### Acceptance Criteria

1. WHEN a user changes the sort criteria, THE Local_Storage_Manager SHALL persist the sort preference to browser Local Storage
2. WHEN the application loads, THE Local_Storage_Manager SHALL retrieve the sort preference from browser Local Storage
3. WHEN the application loads, THE Expense_Tracker SHALL apply the saved sort preference to the transaction list
4. IF no sort preference exists in storage, THEN THE Expense_Tracker SHALL default to sort by timestamp descending

### Requirement 6: Toggle Dark Mode

**User Story:** As a user, I want to switch to a dark color scheme, so that I can use the application comfortably in low-light environments.

#### Acceptance Criteria

1. THE Theme_Manager SHALL provide a user interface toggle control for switching between dark and light modes
2. WHEN a user activates dark mode, THE Theme_Manager SHALL apply a dark color scheme to all UI elements
3. WHEN a user activates dark mode, THE Theme_Manager SHALL update the pie chart colors to be suitable for dark backgrounds
4. THE Theme_Manager SHALL ensure text remains readable in both dark and light modes with sufficient contrast
5. WHEN the theme changes, THE Theme_Manager SHALL apply the new theme within 100ms

### Requirement 7: Toggle Light Mode

**User Story:** As a user, I want to switch to a light color scheme, so that I can use the application in bright environments.

#### Acceptance Criteria

1. WHEN a user activates light mode, THE Theme_Manager SHALL apply a light color scheme to all UI elements
2. WHEN a user activates light mode, THE Theme_Manager SHALL restore the original pie chart colors
3. THE Theme_Manager SHALL ensure all UI components are styled consistently in light mode

### Requirement 8: Persist Theme Preference

**User Story:** As a user, I want my theme preference to be remembered, so that the application always opens with my preferred color scheme.

#### Acceptance Criteria

1. WHEN a user changes the theme, THE Local_Storage_Manager SHALL persist the theme preference to browser Local Storage
2. WHEN the application loads, THE Local_Storage_Manager SHALL retrieve the theme preference from browser Local Storage
3. WHEN the application loads, THE Theme_Manager SHALL apply the saved theme preference immediately
4. IF no theme preference exists in storage, THEN THE Theme_Manager SHALL default to light mode

### Requirement 9: Maintain Existing Functionality

**User Story:** As a user, I want all existing features to continue working with custom categories, so that I don't lose any functionality.

#### Acceptance Criteria

1. THE Expense_Tracker SHALL allow creating transactions with custom categories
2. THE Expense_Tracker SHALL allow deleting transactions with custom categories
3. THE Visualizer SHALL display custom categories in the pie chart with their assigned colors
4. THE Expense_Tracker SHALL include transactions with custom categories in the total balance calculation
5. THE Local_Storage_Manager SHALL validate both default and custom categories when loading data

## Technical Constraints

- TC-1: Technology Stack - Extend existing vanilla JavaScript, HTML, and CSS implementation
- TC-2: Data Storage - Use browser Local Storage API for all persistence (categories, sort preference, theme preference)
- TC-3: Browser Compatibility - Must work in modern browsers (Chrome, Firefox, Edge, Safari)
- TC-4: Backward Compatibility - Must handle existing data without custom categories gracefully
- TC-5: Color Generation - Custom category colors must be visually distinct and accessible

## Non-Functional Requirements

- NFR-1: Simplicity - Maintain clean minimal interface, new features should integrate seamlessly
- NFR-2: Performance - Theme switching and sorting should be instant with no noticeable lag
- NFR-3: Accessibility - Dark mode must meet WCAG contrast requirements, all controls must be keyboard accessible
- NFR-4: Data Migration - Existing user data must continue to work without manual intervention

## Storage Schema Extensions

### Custom Categories Storage

**Storage Key:** `expense-tracker-custom-categories`

**Format:**
```json
[
  {
    "name": "Healthcare",
    "color": "#9C27B0"
  },
  {
    "name": "Entertainment",
    "color": "#E91E63"
  }
]
```

### Sort Preference Storage

**Storage Key:** `expense-tracker-sort-preference`

**Format:**
```json
{
  "criteria": "amount",
  "order": "descending"
}
```

**Valid criteria values:** `"timestamp"`, `"amount"`, `"category"`
**Valid order values:** `"ascending"`, `"descending"`

### Theme Preference Storage

**Storage Key:** `expense-tracker-theme-preference`

**Format:**
```json
{
  "mode": "dark"
}
```

**Valid mode values:** `"light"`, `"dark"`
