import { Dashboard } from "@/components/Dashboard";
import { ExpenseForm } from "@/components/ExpenseForm";
import { ExpensesList } from "@/components/ExpensesList";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { useActor } from "@/hooks/useActor";
import { useInitialize } from "@/hooks/useQueries";
import {
  AlertCircle,
  LayoutDashboard,
  List,
  Loader2,
  Plus,
  Wallet,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

type Tab = "dashboard" | "expenses";

export default function App() {
  const { actor, isFetching: actorFetching } = useActor();
  const { isLoading: initLoading, isError: initError } = useInitialize();

  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [addOpen, setAddOpen] = useState(false);

  // When actor first becomes available, initialize is triggered via useInitialize
  const isBooting = actorFetching || (!!actor && initLoading);

  if (isBooting) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center bg-background gap-4"
        data-ocid="app.loading_state"
      >
        <div className="relative">
          <div className="w-14 h-14 rounded-2xl bg-card border border-border flex items-center justify-center shadow-glow">
            <Wallet className="w-7 h-7 text-primary" />
          </div>
          <Loader2 className="absolute -bottom-1 -right-1 w-5 h-5 text-primary animate-spin" />
        </div>
        <div className="text-center">
          <p className="font-display text-base font-semibold text-foreground">
            Loading ExpenseTrack
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Preparing your financial data...
          </p>
        </div>
      </div>
    );
  }

  if (initError) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center bg-background gap-4 px-6"
        data-ocid="app.error_state"
      >
        <div className="w-14 h-14 rounded-2xl bg-destructive/10 border border-destructive/30 flex items-center justify-center">
          <AlertCircle className="w-7 h-7 text-destructive" />
        </div>
        <div className="text-center max-w-sm">
          <p className="font-display text-base font-semibold text-foreground">
            Failed to load
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Could not connect to the backend. Please try refreshing the page.
          </p>
        </div>
        <Button
          onClick={() => window.location.reload()}
          className="bg-primary text-primary-foreground"
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background noise-bg flex flex-col">
      <Toaster position="top-right" theme="dark" richColors />

      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center">
              <Wallet className="w-4 h-4 text-primary" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight text-foreground">
              ExpenseTrack
            </span>
          </div>

          {/* Nav */}
          <nav className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setActiveTab("dashboard")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                activeTab === "dashboard"
                  ? "bg-accent text-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
              }`}
              data-ocid="nav.dashboard_tab"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("expenses")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                activeTab === "expenses"
                  ? "bg-accent text-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
              }`}
              data-ocid="nav.expenses_tab"
            >
              <List className="w-4 h-4" />
              <span className="hidden sm:inline">Expenses</span>
            </button>
          </nav>

          {/* Add Button */}
          <Button
            onClick={() => setAddOpen(true)}
            className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-glow gap-1.5"
            size="sm"
            data-ocid="expense_form.open_modal_button"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Expense</span>
            <span className="sm:hidden">Add</span>
          </Button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-6">
        {/* Page title row */}
        <div className="mb-6">
          <AnimatePresence mode="wait">
            {activeTab === "dashboard" ? (
              <motion.div
                key="dashboard-title"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.18 }}
              >
                <h1 className="font-display text-2xl font-bold text-foreground">
                  Financial Overview
                </h1>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Your spending summary and recent activity
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="expenses-title"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.18 }}
              >
                <h1 className="font-display text-2xl font-bold text-foreground">
                  All Expenses
                </h1>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Manage, filter, and track every transaction
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Tab content */}
        <AnimatePresence mode="wait">
          {activeTab === "dashboard" ? (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.22 }}
            >
              <Dashboard onViewAll={() => setActiveTab("expenses")} />
            </motion.div>
          ) : (
            <motion.div
              key="expenses"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.22 }}
            >
              <ExpensesList />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-5">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()}. Built with ❤️ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:text-primary/80 transition-colors underline underline-offset-2"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>

      {/* Add Expense Modal */}
      <ExpenseForm
        open={addOpen}
        onOpenChange={setAddOpen}
        editingExpense={null}
      />
    </div>
  );
}
