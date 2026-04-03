# Design Document: Enhanced Interactivity

## Overview

The Enhanced Interactivity feature extends the existing Expense Budget Visualizer with three major capabilities: custom category management, flexible transaction sorting, and dark/light mode theming. This design maintains the application's vanilla JavaScript architecture while adding new components that integrate seamlessly with the existing ExpenseTracker, Visualizer, and LocalStorageManager.

The enhancement introduces three new components: CategoryManager (handles custom category creation, deletion, and color assignment), SortController (manages transaction ordering by amount, category, or timestamp), and ThemeManager (controls dark/light mode switching and persistence). All new functionality preserves backward compatibility with existing user data and maintains the application's client-side-only architecture using Local Storage for persistence.

The design prioritizes minimal disruption to existing code while providing powerful new features. Custom categories receive auto-generated colors using a deterministic algorithm, sort preferences persist across sessions, and theme changes apply instantly with smooth transitions. The architecture ensures that existing transactions continue to work without migration, and all three default categories (Food, Transport, Fun) remain protected from deletion.

## Architecture

### System Components

The enhanced architecture adds three new components while maintaining the existing structure:

```
┌─────────────────────────────────────────────────────────────────┐
│                        User Interface                            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐   │
│  │ Input    │  │Transaction│  │ Pie Chart│  │ Theme Toggle │   │
│  │ Form     │  │ List      │  │ Visual   │  │ & Category   │   │
│  │          │  │ + Sort    │  │          │  │ Manager UI   │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────────┘   │
└─────────────────────────────────────────────────────────────────┘
       │              │              │              │
       ▼              ▼              ▼              ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ Expense      │ │ Sort         │ │ Category     │ │ Theme        │
│ Tracker      │ │ Controller   │ │ Manager      │ │ Manager      │
│              │ │              │ │              │ │              │
│ - Add trans. │ │ - Sort by    │ │ - Add custom │ │ - Toggle     │
│ - Delete     │ │   amount     │ │   category   │ │   dark/light │
│ - Calculate  │ │ - Sort by    │ │ - Delete     │ │ - Apply      │
│ - Validate   │ │   category   │ │   custom     │ │   theme      │
│              │ │ - Sort by    │ │ - Generate   │ │ - Update     │
│              │ │   timestamp  │ │   colors     │ │   chart      │
└──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘
       │              │              │              │
       └──────────────┴──────────────┴──────────────┘
                      │
                      ▼
            ┌──────────────────┐
            │ Visualizer       │
            │                  │
            │ - Render chart   │
            │ - Update colors  │
            │ - Handle custom  │
            │   categories     │
            └──────────────────┘
                      │
                      ▼
            ┌──────────────────┐
            │ Local Storage    │
            │ Manager          │
            │                  │
            │ - Transactions   │
            │ - Custom cats    │
            │ - Sort pref      │
            │ - Theme pref     │
            └──────────────────┘
                      │
                      ▼
            ┌──────────────────┐
            │ Browser Local    │
            │ Storage API      │
            └──────────────────┘
```

### Component Responsibilities

**CategoryManager (NEW)**
- Manages custom category creation and deletion
- Validates category names (non-empty, no duplicates)
- Generates unique colors for custom categories
- Protects default categories from deletion
- Reassigns transactions when categories are deleted
- Coordinates with LocalStorageManager for persistence

**SortController (NEW)**
- Manages transaction sort order (amount, category, timestamp)
- Maintains sort preference across operations
- Provides sort criteria to ExpenseTracker for rendering
- Coordinates with LocalStorageManager for preference persistence

**ThemeManager (NEW)**
- Manages dark/light mode toggle
- Applies CSS classes for theme switching
- Updates chart colors for theme compatibility
- Coordinates with LocalStorageManager for preference persistence
- Ensures WCAG contrast compliance

**ExpenseTracker (MODIFIED)**
- Extended to work with custom categories
- Accepts sort criteria from SortController
- Validates transactions against both default and custom categories
- Renders transactions in specified sort order

**Visualizer (MODIFIED)**
- Extended to handle custom category colors
- Adapts chart colors for dark/light themes
- Maintains color consistency across theme changes

**LocalStorageManager (MODIFIED)**
- Extended to manage three new storage keys:
  - `expense-tracker-custom-categories`
  - `expense-tracker-sort-preference`
  - `expense-tracker-theme-preference`
- Validates custom category data structure
- Provides separate methods for each data type

### Data Flow

**Custom Category Creation:**
1. User submits category name → CategoryManager validates → LocalStorageManager persists → Category dropdown updates → Visualizer prepares color mapping

**Transaction Sorting:**
1. User selects sort criteria → SortController updates preference → LocalStorageManager persists → ExpenseTracker re-renders list in new order

**Theme Toggle:**
1. User clicks theme toggle → ThemeManager applies CSS classes → LocalStorageManager persists → Visualizer updates chart colors → UI reflects new theme

**Custom Category Deletion:**
1. User deletes category → CategoryManager validates (not default) → Reassigns transactions to default category → LocalStorageManager persists changes → UI updates

## Components and Interfaces

### CategoryManager Component

**Public Interface:**
```javascript
class CategoryManager {
  // Initialize with storage manager and default categories
  constructor(storageManager, defaultCategories)
  
  // Get all categories (default + custom)
  getAllCategories()
  
  // Get only custom categories
  getCustomCategories()
  
  // Add a new custom category
  addCustomCategory(name)
  
  // Delete a custom category
  deleteCustomCategory(name, transactions)
  
  // Check if category is default
  isDefaultCategory(name)
  
  // Generate color for custom category
  generateColor(categoryName)
  
  // Get color for any category
  getCategoryColor(categoryName)
}
```

**Responsibilities:**
- Category name validation (non-empty, no duplicates)
- Custom category persistence
- Color generation using deterministic algorithm
- Protection of default categories
- Transaction reassignment on category deletion
- Category dropdown population

**Color Generation Algorithm:**
Uses a deterministic hash-based approach to generate visually distinct colors:
1. Hash the category name to a numeric value
2. Use hash to generate HSL color (varying hue, fixed saturation/lightness)
3. Ensure sufficient contrast with both light and dark backgrounds
4. Avoid colors too similar to default categories

### SortController Component

**Public Interface:**
```javascript
class SortController {
  // Initialize with storage manager
  constructor(storageManager)
  
  // Get current sort preference
  getSortPreference()
  
  // Set sort preference
  setSortPreference(criteria, order)
  
  // Sort transactions array
  sortTransactions(transactions, criteria, order)
  
  // Get default sort preference
  getDefaultPreference()
}
```

**Responsibilities:**
- Sort preference persistence
- Transaction array sorting logic
- Sort criteria validation
- Default preference management
- UI control state management

**Sorting Logic:**
- Amount ascending: lowest to highest
- Amount descending: highest to lowest
- Category: alphabetical by category name, then timestamp descending within each group
- Timestamp descending: most recent first (default)

### ThemeManager Component

**Public Interface:**
```javascript
class ThemeManager {
  // Initialize with storage manager and visualizer
  constructor(storageManager, visualizer)
  
  // Get current theme
  getCurrentTheme()
  
  // Set theme (light or dark)
  setTheme(mode)
  
  // Toggle between light and dark
  toggleTheme()
  
  // Apply theme to DOM
  applyTheme(mode)
  
  // Get theme-appropriate chart colors
  getChartColors(categories)
}
```

**Responsibilities:**
- Theme preference persistence
- CSS class application for theme switching
- Chart color adaptation for themes
- Smooth transition animations
- WCAG contrast compliance
- Default theme management

**Theme Application:**
- Applies `theme-dark` or `theme-light` class to body element
- Updates CSS custom properties for colors
- Adjusts chart colors for visibility
- Maintains 4.5:1 contrast ratio minimum

### ExpenseTracker Component (Modifications)

**Modified Methods:**
```javascript
// Modified to accept custom categories
addTransaction(itemName, amount, category)

// Modified to use sort controller
renderTransactionList(sortCriteria, sortOrder)

// New method to update category dropdown
updateCategoryDropdown(categories)
```

**New Responsibilities:**
- Validate against both default and custom categories
- Render transactions in specified sort order
- Update category dropdown when custom categories change

### Visualizer Component (Modifications)

**Modified Methods:**
```javascript
// Modified to handle custom category colors
aggregateByCategory(transactions, categoryManager)

// New method to update colors for theme
updateColorsForTheme(theme)
```

**New Responsibilities:**
- Use CategoryManager for color lookup
- Adapt colors for dark/light themes
- Handle dynamic category list

### LocalStorageManager Component (Modifications)

**New Methods:**
```javascript
// Save/load custom categories
saveCustomCategories(categories)
loadCustomCategories()
validateCustomCategoryData(data)

// Save/load sort preference
saveSortPreference(preference)
loadSortPreference()
validateSortPreferenceData(data)

// Save/load theme preference
saveThemePreference(preference)
loadThemePreference()
validateThemePreferenceData(data)
```

**New Responsibilities:**
- Manage three additional storage keys
- Validate new data structures
- Provide default values when data missing

## Data Models

### Custom Category Model

```javascript
{
  name: String,    // Category name (required, non-empty, unique)
  color: String    // Hex color code (e.g., "#9C27B0")
}
```

**Validation Rules:**
- `name`: Required, non-empty after trim, unique across all categories
- `color`: Valid hex color code, sufficient contrast for accessibility

**Storage Format:**
```javascript
// Storage Key: expense-tracker-custom-categories
[
  {
    name: "Healthcare",
    color: "#9C27B0"
  },
  {
    name: "Entertainment",
    color: "#E91E63"
  }
]
```

### Sort Preference Model

```javascript
{
  criteria: String,  // One of: "timestamp", "amount", "category"
  order: String      // One of: "ascending", "descending"
}
```

**Validation Rules:**
- `criteria`: Must be one of the three valid values
- `order`: Must be "ascending" or "descending"
- Default: `{ criteria: "timestamp", order: "descending" }`

**Storage Format:**
```javascript
// Storage Key: expense-tracker-sort-preference
{
  criteria: "amount",
  order: "descending"
}
```

### Theme Preference Model

```javascript
{
  mode: String  // One of: "light", "dark"
}
```

**Validation Rules:**
- `mode`: Must be "light" or "dark"
- Default: `{ mode: "light" }`

**Storage Format:**
```javascript
// Storage Key: expense-tracker-theme-preference
{
  mode: "dark"
}
```

### Modified Transaction Model

The transaction model remains unchanged, but validation now includes custom categories:

```javascript
{
  id: String,
  itemName: String,
  amount: Number,
  category: String,  // Now validates against default + custom categories
  timestamp: Number
}
```

**Modified Validation:**
- `category`: Must be one of default categories OR a valid custom category

## UI/UX Design

### Category Management UI

**Location:** New section below the transaction form

**Layout:**
```
┌────────────────────────────────────────────┐
│ Manage Categories                          │
│                                            │
│ Custom Categories:                         │
│ ┌────────────────────────────────────────┐│
│ │ Healthcare                      [×]    ││
│ │ Entertainment                   [×]    ││
│ └────────────────────────────────────────┘│
│                                            │
│ Add Category: [________________] [Add]    │
└────────────────────────────────────────────┘
```

**Features:**
- List of custom categories with delete buttons
- Input field and button to add new category
- Visual indication that default categories cannot be deleted
- Color preview next to each category name

**Interaction:**
- Click delete button → confirm deletion → reassign transactions → update UI
- Enter category name → click Add → validate → add to list → update dropdown

### Sort Controls UI

**Location:** Above transaction list, below "Transaction History" heading

**Layout:**
```
┌────────────────────────────────────────────┐
│ Transaction History                        │
│                                            │
│ Sort by: [▼ Most Recent] [▼ Descending]  │
│ ┌────────────────────────────────────────┐│
│ │ Transaction items...                   ││
│ └────────────────────────────────────────┘│
└────────────────────────────────────────────┘
```

**Sort Criteria Options:**
- Most Recent (timestamp descending) - default
- Oldest First (timestamp ascending)
- Highest Amount (amount descending)
- Lowest Amount (amount ascending)
- By Category (category alphabetical)

**Interaction:**
- Select sort criteria → list re-renders immediately → preference persists
- Sort selection remains visible and active

### Theme Toggle UI

**Location:** Top-right corner of header

**Layout:**
```
┌─────────────────────────────────────────────────────┐
│ Expense Tracker                    [☀️ / 🌙]       │
└─────────────────────────────────────────────────────┘
```

**Features:**
- Toggle switch or button with sun/moon icons
- Smooth transition animation (300ms)
- Visual feedback on hover
- Keyboard accessible

**Interaction:**
- Click toggle → theme switches immediately → preference persists
- Smooth fade transition for colors
- Chart colors update automatically

### Modified Category Dropdown

**Enhanced Dropdown:**
```
Category: [▼ Select Category]
  ├─ Food (default)
  ├─ Transport (default)
  ├─ Fun (default)
  ├─ Healthcare (custom)
  └─ Entertainment (custom)
```

**Features:**
- Visual distinction between default and custom categories
- Dynamically updates when custom categories added/deleted
- Maintains selection state during updates

## Dark Mode Color Scheme

### Color Palette

**Dark Mode Colors:**
```css
--bg-primary: #1a1a1a        /* Main background */
--bg-secondary: #2d2d2d      /* Card/section backgrounds */
--bg-tertiary: #3a3a3a       /* Input backgrounds */
--text-primary: #e0e0e0      /* Main text */
--text-secondary: #b0b0b0    /* Secondary text */
--accent-primary: #667eea    /* Primary accent (buttons) */
--accent-secondary: #764ba2  /* Secondary accent */
--border-color: #404040      /* Borders */
--error-bg: #3d1f1f          /* Error background */
--error-text: #ff6b6b        /* Error text */
```

**Light Mode Colors (existing):**
```css
--bg-primary: #7369d5        /* Main background */
--bg-secondary: #ffffff      /* Card/section backgrounds */
--bg-tertiary: #f8f9fa       /* Input backgrounds */
--text-primary: #333333      /* Main text */
--text-secondary: #6c757d    /* Secondary text */
--accent-primary: #667eea    /* Primary accent */
--accent-secondary: #764ba2  /* Secondary accent */
--border-color: #e9ecef      /* Borders */
--error-bg: #f8d7da          /* Error background */
--error-text: #dc3545        /* Error text */
```

### Chart Colors for Dark Mode

**Default Categories (Dark Mode):**
- Food: #66BB6A (lighter green)
- Transport: #42A5F5 (lighter blue)
- Fun: #FFA726 (lighter orange)

**Custom Category Colors:**
- Automatically adjusted for dark mode by increasing lightness by 15%
- Maintains hue and saturation for consistency

### Contrast Requirements

All color combinations meet WCAG AA standards:
- Normal text: 4.5:1 contrast ratio minimum
- Large text: 3:1 contrast ratio minimum
- UI components: 3:1 contrast ratio minimum

## Color Generation Algorithm

### Algorithm Overview

Custom categories receive colors using a deterministic hash-based algorithm:

```javascript
generateColor(categoryName) {
  // 1. Hash the category name to a number
  let hash = 0;
  for (let i = 0; i < categoryName.length; i++) {
    hash = categoryName.charCodeAt(i) + ((hash << 5) - hash);
    hash = hash & hash; // Convert to 32-bit integer
  }
  
  // 2. Convert hash to hue (0-360)
  const hue = Math.abs(hash % 360);
  
  // 3. Avoid hues too close to default categories
  // Food: ~120 (green), Transport: ~210 (blue), Fun: ~30 (orange)
  const avoidRanges = [
    [110, 130],  // Avoid green
    [200, 220],  // Avoid blue
    [20, 40]     // Avoid orange
  ];
  
  let adjustedHue = hue;
  for (const [min, max] of avoidRanges) {
    if (adjustedHue >= min && adjustedHue <= max) {
      adjustedHue = (adjustedHue + 40) % 360;
    }
  }
  
  // 4. Generate HSL color with fixed saturation and lightness
  const saturation = 65;  // Vibrant but not overwhelming
  const lightness = 50;   // Medium lightness for light mode
  
  // 5. Convert to hex
  return this.hslToHex(adjustedHue, saturation, lightness);
}

// Helper: Convert HSL to hex
hslToHex(h, s, l) {
  s /= 100;
  l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;
  
  if (h >= 0 && h < 60) { r = c; g = x; b = 0; }
  else if (h >= 60 && h < 120) { r = x; g = c; b = 0; }
  else if (h >= 120 && h < 180) { r = 0; g = c; b = x; }
  else if (h >= 180 && h < 240) { r = 0; g = x; b = c; }
  else if (h >= 240 && h < 300) { r = x; g = 0; b = c; }
  else if (h >= 300 && h < 360) { r = c; g = 0; b = x; }
  
  const toHex = (val) => {
    const hex = Math.round((val + m) * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

// Adjust color for dark mode
adjustColorForDarkMode(hexColor) {
  // Convert hex to HSL
  const hsl = this.hexToHSL(hexColor);
  
  // Increase lightness by 15% for dark mode
  hsl.l = Math.min(hsl.l + 15, 75);
  
  // Convert back to hex
  return this.hslToHex(hsl.h, hsl.s, hsl.l);
}
```

### Algorithm Properties

- **Deterministic:** Same category name always produces same color
- **Distinct:** Colors are visually distinguishable from each other
- **Accessible:** All colors meet WCAG contrast requirements
- **Consistent:** Colors remain consistent across sessions
- **Theme-aware:** Automatically adjusts for dark/light mode

## Integration Approach

### Backward Compatibility Strategy

**Existing Data Handling:**
- Transactions without custom categories continue to work
- Missing storage keys default to sensible values
- No data migration required

**Graceful Degradation:**
- If custom categories fail to load, app uses only default categories
- If sort preference fails to load, defaults to timestamp descending
- If theme preference fails to load, defaults to light mode

### Component Integration

**CategoryManager Integration:**
1. Initialize CategoryManager on app load
2. Load custom categories from storage
3. Update ExpenseTracker's category validation
4. Update Visualizer's color mapping
5. Populate category dropdown

**SortController Integration:**
1. Initialize SortController on app load
2. Load sort preference from storage
3. Pass sort criteria to ExpenseTracker.renderTransactionList()
4. Update UI controls to reflect current sort

**ThemeManager Integration:**
1. Initialize ThemeManager on app load
2. Load theme preference from storage
3. Apply theme immediately (before first render)
4. Register with Visualizer for chart color updates
5. Set up toggle event listeners

### Modified Initialization Flow

```javascript
function initializeApp() {
  // 1. Initialize storage manager (existing)
  const storageManager = new LocalStorageManager('expense-tracker-transactions');
  
  // 2. Initialize category manager (new)
  const categoryManager = new CategoryManager(
    storageManager,
    ['Food', 'Transport', 'Fun']
  );
  
  // 3. Initialize sort controller (new)
  const sortController = new SortController(storageManager);
  
  // 4. Initialize visualizer (existing)
  const visualizer = new Visualizer(canvasElement);
  
  // 5. Initialize theme manager (new)
  const themeManager = new ThemeManager(storageManager, visualizer);
  
  // 6. Apply theme before rendering (new)
  const theme = themeManager.getCurrentTheme();
  themeManager.applyTheme(theme);
  
  // 7. Initialize expense tracker (existing, with modifications)
  const expenseTracker = new ExpenseTracker(
    storageManager,
    visualizer,
    categoryManager,  // new parameter
    sortController    // new parameter
  );
  
  // 8. Load and render (existing, with modifications)
  expenseTracker.transactions = storageManager.loadTransactions();
  const sortPref = sortController.getSortPreference();
  expenseTracker.renderTransactionList(sortPref.criteria, sortPref.order);
  expenseTracker.updateTotalDisplay();
  visualizer.updateChart(expenseTracker.transactions, categoryManager);
  
  // 9. Set up event handlers (existing + new)
  setupFormHandler(expenseTracker);
  setupDeleteButtonListeners(expenseTracker);
  setupCategoryManagementUI(categoryManager, expenseTracker);  // new
  setupSortControls(sortController, expenseTracker);           // new
  setupThemeToggle(themeManager);                              // new
}
```

## Error Handling

### Category Management Errors

**Duplicate Category Name:**
- Error Message: "A category with this name already exists"
- Display: Below category input field
- Recovery: User enters different name

**Empty Category Name:**
- Error Message: "Category name cannot be empty"
- Display: Below category input field
- Recovery: User enters valid name

**Delete Category with Transactions:**
- Behavior: Automatically reassign transactions to "Food" (first default category)
- Confirmation: "This category has X transactions. They will be moved to Food. Continue?"
- Recovery: User confirms or cancels

**Cannot Delete Default Category:**
- Error Message: "Default categories cannot be deleted"
- Display: Disable delete button for default categories
- Prevention: UI prevents attempt

### Sort Preference Errors

**Invalid Sort Criteria:**
- Fallback: Default to timestamp descending
- Log: Console warning about invalid data
- Recovery: Automatic, transparent to user

**Storage Load Failure:**
- Fallback: Use default sort preference
- Display: No user-facing error (graceful degradation)
- Recovery: Automatic

### Theme Preference Errors

**Invalid Theme Mode:**
- Fallback: Default to light mode
- Log: Console warning about invalid data
- Recovery: Automatic, transparent to user

**Storage Load Failure:**
- Fallback: Use light mode
- Display: No user-facing error (graceful degradation)
- Recovery: Automatic

### Storage Errors

**Quota Exceeded (with new data):**
- Error Message: "Storage limit reached. Cannot save preferences."
- Display: Toast notification
- Recovery: Core functionality continues, preferences not persisted

**Storage Unavailable:**
- Error Message: "Cannot save preferences. Changes will be lost on page reload."
- Display: Warning banner
- Recovery: App functions but without persistence


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Custom Category Name Validation

*For any* string input as a category name, if the string is empty or contains only whitespace, the CategoryManager should reject it with a validation error, and if the string duplicates an existing category name (case-insensitive), the CategoryManager should reject it with a duplicate error.

**Validates: Requirements 1.2, 1.3**

### Property 2: Custom Category Persistence Round-Trip

*For any* valid custom category name, creating the category and then reloading the application should result in the category being present in the loaded custom category list with the same name and color.

**Validates: Requirements 1.5, 1.7, 2.4**

### Property 3: Custom Category Color Uniqueness

*For any* set of custom category names, each category should be assigned a color, and the color generation should be deterministic (same name always produces same color).

**Validates: Requirements 1.6**

### Property 4: Custom Category Dropdown Integration

*For any* custom category that is created, the category should appear in the transaction form's category dropdown, and when the category is deleted, it should be removed from the dropdown.

**Validates: Requirements 1.4, 2.3**

### Property 5: Default Category Protection

*For any* default category (Food, Transport, Fun), attempting to delete that category should fail or be prevented by the UI.

**Validates: Requirements 2.2**

### Property 6: Transaction Reassignment on Category Deletion

*For any* custom category with associated transactions, deleting that category should result in all those transactions being reassigned to a default category, and no transactions should be lost.

**Validates: Requirements 2.5**

### Property 7: Transaction Sorting Correctness

*For any* list of transactions, when sorted by amount ascending, each transaction should have an amount less than or equal to the next transaction's amount, and when sorted by amount descending, each transaction should have an amount greater than or equal to the next transaction's amount.

**Validates: Requirements 3.2, 3.3**

### Property 8: Category Sorting Correctness

*For any* list of transactions with mixed categories (default and custom), when sorted by category, transactions should be grouped by category name in alphabetical order, and within each group, transactions should be ordered by timestamp descending.

**Validates: Requirements 4.1, 4.2, 4.3**

### Property 9: Sort Preference Maintenance

*For any* sort preference (criteria and order), after setting the preference, adding a new transaction, and deleting a transaction, the sort preference should remain unchanged and the transaction list should remain sorted according to that preference.

**Validates: Requirements 3.4, 3.5, 4.4**

### Property 10: Sort Preference Persistence Round-Trip

*For any* valid sort preference (criteria and order), setting the preference and then reloading the application should result in the preference being restored and applied to the transaction list.

**Validates: Requirements 5.1, 5.2, 5.3**

### Property 11: Theme Preference Persistence Round-Trip

*For any* theme mode (light or dark), setting the theme and then reloading the application should result in the theme being restored and applied to the UI immediately.

**Validates: Requirements 8.1, 8.2, 8.3**

### Property 12: Custom Category Transaction Integration

*For any* custom category, transactions created with that category should be included in the total balance calculation, should appear in the transaction list, should be deletable, and should appear in the pie chart visualization with the category's assigned color.

**Validates: Requirements 9.1, 9.2, 9.3, 9.4**

### Property 13: Category Validation with Custom Categories

*For any* transaction data loaded from storage, the LocalStorageManager should validate that the transaction's category is either a default category or a valid custom category, and should reject transactions with invalid categories.

**Validates: Requirements 9.5**

## Testing Strategy

### Dual Testing Approach

The testing strategy employs both unit tests and property-based tests to ensure comprehensive coverage:

**Unit Tests** focus on:
- Specific examples that demonstrate correct behavior (UI elements exist, theme toggle works)
- Edge cases (empty category list, no sort preference in storage, no theme preference in storage)
- Error conditions (duplicate category names, deleting default categories, storage failures)
- Integration points (category dropdown updates, chart color updates, theme CSS application)

**Property-Based Tests** focus on:
- Universal properties that hold for all inputs (sorting correctness, persistence round-trips)
- Comprehensive input coverage through randomization (various category names, transaction lists, sort preferences)
- Validating correctness properties defined in this design document

Both approaches are complementary and necessary. Unit tests catch concrete bugs and verify specific scenarios, while property tests verify general correctness across a wide range of inputs. For example, a unit test might verify that a specific category name "Healthcare" can be added, while a property test verifies that any valid category name can be added and persisted correctly.

### Property-Based Testing Configuration

**Library Selection:**
- JavaScript: Use `fast-check` library for property-based testing
- Installation: `npm install --save-dev fast-check`

**Test Configuration:**
- Minimum 100 iterations per property test (due to randomization)
- Each property test must reference its design document property
- Tag format: `// Feature: enhanced-interactivity, Property {number}: {property_text}`

**Example Property Test Structure:**

```javascript
// Feature: enhanced-interactivity, Property 2: Custom Category Persistence Round-Trip
test('custom category persistence round-trip', () => {
  fc.assert(
    fc.property(
      fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0),
      (categoryName) => {
        // Create category
        const categoryManager = new CategoryManager(storageManager, defaultCategories);
        const result = categoryManager.addCustomCategory(categoryName);
        expect(result).toBeNull(); // No error
        
        // Simulate reload
        const newCategoryManager = new CategoryManager(storageManager, defaultCategories);
        const loadedCategories = newCategoryManager.getCustomCategories();
        
        // Verify category exists with same name and color
        const found = loadedCategories.find(c => c.name === categoryName.trim());
        expect(found).toBeDefined();
        expect(found.color).toBeDefined();
      }
    ),
    { numRuns: 100 }
  );
});

// Feature: enhanced-interactivity, Property 7: Transaction Sorting Correctness
test('transaction sorting by amount', () => {
  fc.assert(
    fc.property(
      fc.array(
        fc.record({
          id: fc.string(),
          itemName: fc.string({ minLength: 1 }),
          amount: fc.float({ min: 0.01, max: 10000 }),
          category: fc.constantFrom('Food', 'Transport', 'Fun'),
          timestamp: fc.integer({ min: 1000000000000, max: 9999999999999 })
        }),
        { minLength: 2, maxLength: 50 }
      ),
      (transactions) => {
        const sortController = new SortController(storageManager);
        
        // Test ascending
        const ascending = sortController.sortTransactions(transactions, 'amount', 'ascending');
        for (let i = 0; i < ascending.length - 1; i++) {
          expect(ascending[i].amount).toBeLessThanOrEqual(ascending[i + 1].amount);
        }
        
        // Test descending
        const descending = sortController.sortTransactions(transactions, 'amount', 'descending');
        for (let i = 0; i < descending.length - 1; i++) {
          expect(descending[i].amount).toBeGreaterThanOrEqual(descending[i + 1].amount);
        }
      }
    ),
    { numRuns: 100 }
  );
});
```

### Unit Testing Strategy

**Test Categories:**

1. **Category Management Tests**
   - Add valid custom category (example)
   - Add duplicate category name (error case)
   - Add empty category name (error case)
   - Delete custom category (example)
   - Attempt to delete default category (error case)
   - Delete category with transactions (example with reassignment verification)
   - Category dropdown updates (integration)

2. **Sorting Tests**
   - Sort by amount ascending with specific transactions (example)
   - Sort by amount descending with specific transactions (example)
   - Sort by category with mixed categories (example)
   - Sort by timestamp (example)
   - Empty transaction list sorting (edge case)
   - Single transaction sorting (edge case)

3. **Theme Tests**
   - Toggle to dark mode (example)
   - Toggle to light mode (example)
   - Theme CSS classes applied (integration)
   - Chart colors updated for theme (integration)
   - No theme preference in storage (edge case)

4. **Storage Tests**
   - Save and load custom categories (integration)
   - Save and load sort preference (integration)
   - Save and load theme preference (integration)
   - Handle corrupted custom category data (error case)
   - Handle invalid sort preference data (error case)
   - Handle invalid theme preference data (error case)

5. **Integration Tests**
   - Create transaction with custom category (integration)
   - Delete transaction with custom category (integration)
   - Custom category appears in chart (integration)
   - Sort preference persists across operations (integration)
   - Theme preference persists across reload (integration)

**Testing Tools:**
- Test Framework: Jest or Vitest
- DOM Testing: jsdom or happy-dom
- Mocking: Mock Local Storage API for isolated tests
- Property Testing: fast-check for property-based tests

### Test Coverage Goals

- Unit test coverage: 80%+ of code paths
- Property tests: All 13 correctness properties implemented
- Edge cases: All error conditions and edge cases tested
- Integration: All component interactions verified

### Testing Best Practices

- Keep tests isolated (no shared state between tests)
- Mock external dependencies (Local Storage, DOM elements)
- Use descriptive test names that explain what is being tested
- Test one behavior per test
- Avoid testing implementation details
- Focus on observable behavior and outputs
- Use property tests for universal rules, unit tests for specific examples
- Ensure property test generators produce valid and diverse inputs
- Verify property test failures provide clear counterexamples

### Backward Compatibility Testing

**Critical Tests:**
- Load existing transactions without custom categories (should work)
- Load transactions when no custom categories exist (should work)
- Load transactions when no sort preference exists (should default correctly)
- Load transactions when no theme preference exists (should default correctly)
- Existing transaction validation still works (should accept default categories)

These tests ensure that users with existing data can upgrade to the enhanced version without any data loss or functionality issues.
