import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Expense {
    id: bigint;
    title: string;
    date: string;
    createdAt: bigint;
    notes?: string;
    category: string;
    amount: number;
}
export interface CategoryTotal {
    total: number;
    category: string;
}
export interface backendInterface {
    addExpense(title: string, amount: number, category: string, date: string, notes: string | null): Promise<bigint>;
    deleteExpense(id: bigint): Promise<void>;
    getAllExpenses(): Promise<Array<Expense>>;
    getExpensesByCategory(category: string): Promise<Array<Expense>>;
    getExpensesInDateRange(startDate: string, endDate: string): Promise<Array<Expense>>;
    getSpendingBreakdownByCategory(): Promise<Array<CategoryTotal>>;
    getTotalSpending(): Promise<number>;
    initialize(): Promise<void>;
    updateExpense(id: bigint, title: string, amount: number, category: string, date: string, notes: string | null): Promise<void>;
}
