export type PartnerId = "pouria" | "my-darling";

export type BudgetType = "fixed" | "percentage";
export type TransactionType = "income" | "expense";
export type PurposeTypeValue =
  | "Essential"
  | "Lifestyle"
  | "Hobby"
  | "Investment"
  | "Saving"
  | "Debt"
  | "Other";

export type GoalType =
  | "Saving"
  | "Investment"
  | "Purchase"
  | "Debt Payoff"
  | "Emergency Fund"
  | "Other";

export type GoalStatus = "active" | "completed" | "paused" | "archived";
export type GoalPriority = "High" | "Medium" | "Low";
export type RecurringFrequency = "weekly" | "biweekly" | "monthly" | "yearly";
export type CalendarStatus = "unpaid" | "paid" | "skipped";

export interface Profile {
  id: PartnerId;
  fullName: string;
  email: string;
  roleLabel: string;
  avatar: string;
  accent: string;
}

export interface Workspace {
  id: string;
  name: string;
  currency: "CAD";
  budgetResetDay: number;
  theme: "light" | "dark";
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  budgetType: BudgetType;
  archived: boolean;
  icon: string;
  color: string;
}

export interface Subcategory {
  id: string;
  categoryId: string;
  name: string;
}

export interface PurposeType {
  id: string;
  value: PurposeTypeValue;
  color: string;
}

export interface StoreVendor {
  id: string;
  name: string;
}

export interface BudgetCategoryPlan {
  id: string;
  categoryId: string;
  type: BudgetType;
  fixedAmount?: number;
  percentage?: number;
}

export interface MonthlyBudget {
  id: string;
  monthKey: string;
  monthLabel: string;
  expectedIncomePouria: number;
  expectedIncomeDarling: number;
  maxTotalSpending: number;
  plannedSavingInvestment: number;
  locked: boolean;
  lockedSnapshot?: {
    totalIncome: number;
    categoryAmounts: Record<string, number>;
  };
  categories: BudgetCategoryPlan[];
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  date: string;
  categoryId: string;
  subcategoryId?: string;
  purposeType: PurposeTypeValue;
  vendorOrSource: string;
  personId: PartnerId;
  paymentMethod: string;
  goalId?: string;
  note?: string;
  recurring: boolean;
}

export interface RecurringItem {
  id: string;
  title: string;
  type: TransactionType;
  amount: number;
  categoryId: string;
  subcategoryId?: string;
  purposeType: PurposeTypeValue;
  vendorOrSource: string;
  assignedTo: PartnerId | "both";
  frequency: RecurringFrequency;
  dueLabel: string;
  startDate: string;
  endDate?: string;
  reminderEnabled: boolean;
  reminderDaysBefore: number;
  autoCreateTransaction: boolean;
  status: "active" | "inactive";
}

export interface Goal {
  id: string;
  title: string;
  goalType: GoalType;
  targetAmount: number;
  currentAmount: number;
  startDate: string;
  targetDate?: string;
  priority: GoalPriority;
  status: GoalStatus;
  contributors: Array<PartnerId>;
  linkedCategoryId?: string;
  notes?: string;
}

export interface CalendarEventItem {
  id: string;
  title: string;
  amount: number;
  dueDate: string;
  assignedTo: PartnerId | "both";
  status: CalendarStatus;
  reminderDaysBefore: number;
  notes?: string;
  recurringItemId?: string;
  transactionId?: string;
}

export interface AppSettings {
  notificationsEnabled: boolean;
  exportFormat: "csv" | "pdf";
}

export interface FinanceSeedData {
  workspace: Workspace;
  profiles: Profile[];
  categories: Category[];
  subcategories: Subcategory[];
  purposeTypes: PurposeType[];
  stores: StoreVendor[];
  monthlyBudget: MonthlyBudget;
  transactions: Transaction[];
  recurringItems: RecurringItem[];
  goals: Goal[];
  calendarEvents: CalendarEventItem[];
  settings: AppSettings;
}
