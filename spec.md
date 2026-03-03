# Expense Manager

## Current State
New project. No existing backend or frontend code.

## Requested Changes (Diff)

### Add
- Expense entries with fields: title, amount, category, date, optional notes
- Categories: Food, Transport, Housing, Health, Entertainment, Shopping, Education, Other
- Dashboard with total spending summary and recent expenses
- Expense list view with filtering by category and date range
- Add/Edit/Delete expense functionality
- Monthly spending breakdown by category
- Sample expense data for demonstration

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan

### Backend (Motoko)
- `Expense` type: id, title, amount (Float), category, date (Text/timestamp), notes (optional Text), createdAt
- `addExpense(title, amount, category, date, notes)` -> Expense
- `updateExpense(id, title, amount, category, date, notes)` -> Result
- `deleteExpense(id)` -> Result
- `getExpenses()` -> [Expense]
- `getExpensesByCategory(category)` -> [Expense]
- `getTotalSpending()` -> Float
- `getSpendingByCategory()` -> [(category, Float)]

### Frontend (React + TypeScript)
- Dashboard page: total spending card, spending by category chart, recent 5 expenses list
- Expenses page: full list with search/filter by category and date range, sortable
- Add/Edit expense modal form
- Delete confirmation dialog
- Navigation between Dashboard and Expenses views
- Responsive layout
