import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useGetAllExpenses,
  useGetCategoryBreakdown,
  useGetTotalSpending,
} from "@/hooks/useQueries";
import {
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  formatCurrency,
  formatDate,
} from "@/utils/categories";
import { ArrowRight, Receipt, TrendingUp, Trophy } from "lucide-react";
import { motion } from "motion/react";
import { useMemo } from "react";
import type { Expense } from "../backend.d";

interface DashboardProps {
  onViewAll: () => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

function StatCard({
  title,
  value,
  icon: Icon,
  sub,
  ocid,
  loading,
  accent,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
  sub?: string;
  ocid: string;
  loading: boolean;
  accent?: string;
}) {
  return (
    <motion.div variants={itemVariants}>
      <Card
        className="bg-card border-border shadow-card overflow-hidden relative"
        data-ocid={ocid}
      >
        <div
          className="absolute inset-0 opacity-5"
          style={{
            background: `radial-gradient(circle at top right, ${accent ?? "oklch(0.72 0.18 175)"}, transparent 60%)`,
          }}
        />
        <CardHeader className="pb-2 pt-5 px-5">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-muted-foreground tracking-wide uppercase">
              {title}
            </CardTitle>
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{
                background: `${accent ?? "oklch(0.72 0.18 175)"}20`,
              }}
            >
              <Icon
                className="w-4.5 h-4.5"
                style={{ color: accent ?? "oklch(0.72 0.18 175)" }}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          {loading ? (
            <Skeleton className="h-8 w-32 bg-muted" />
          ) : (
            <p className="text-3xl font-display font-bold tracking-tight text-foreground">
              {value}
            </p>
          )}
          {sub && !loading && (
            <p className="text-xs text-muted-foreground mt-1">{sub}</p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

function CategoryBar({
  category,
  total,
  percentage,
  index,
}: {
  category: string;
  total: number;
  percentage: number;
  index: number;
}) {
  const color = CATEGORY_COLORS[category] ?? "oklch(0.72 0.18 175)";
  const icon = CATEGORY_ICONS[category] ?? "📦";

  return (
    <motion.div
      className="space-y-2"
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.06, duration: 0.3 }}
    >
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2">
          <span>{icon}</span>
          <span className="font-medium text-foreground">{category}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-muted-foreground text-xs">
            {percentage.toFixed(1)}%
          </span>
          <span
            className="font-semibold font-display tabular-nums"
            style={{ color }}
          >
            {formatCurrency(total)}
          </span>
        </div>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{
            delay: index * 0.06 + 0.1,
            duration: 0.6,
            ease: [0.4, 0, 0.2, 1],
          }}
        />
      </div>
    </motion.div>
  );
}

function RecentExpenseRow({
  expense,
  index,
}: {
  expense: Expense;
  index: number;
}) {
  const color = CATEGORY_COLORS[expense.category] ?? "oklch(0.72 0.18 175)";
  const icon = CATEGORY_ICONS[expense.category] ?? "📦";

  return (
    <motion.div
      className="flex items-center gap-3 py-3 border-b border-border last:border-0"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center text-base shrink-0"
        style={{ background: `${color}18` }}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">
          {expense.title}
        </p>
        <p className="text-xs text-muted-foreground">
          {formatDate(expense.date)}
        </p>
      </div>
      <div className="text-right shrink-0">
        <p
          className="text-sm font-semibold font-display tabular-nums"
          style={{ color }}
        >
          {formatCurrency(expense.amount)}
        </p>
        <p className="text-xs text-muted-foreground">{expense.category}</p>
      </div>
    </motion.div>
  );
}

export function Dashboard({ onViewAll }: DashboardProps) {
  const { data: expenses = [], isLoading: expensesLoading } =
    useGetAllExpenses();
  const { data: total = 0, isLoading: totalLoading } = useGetTotalSpending();
  const { data: breakdown = [], isLoading: breakdownLoading } =
    useGetCategoryBreakdown();

  const topCategory = useMemo(() => {
    if (!breakdown.length) return null;
    return breakdown.reduce((a, b) => (a.total > b.total ? a : b));
  }, [breakdown]);

  const sortedBreakdown = useMemo(() => {
    return [...breakdown].sort((a, b) => b.total - a.total);
  }, [breakdown]);

  const recentExpenses = useMemo(() => {
    return [...expenses]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [expenses]);

  const isLoading = expensesLoading || totalLoading;

  return (
    <motion.div
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Spent"
          value={formatCurrency(total)}
          icon={TrendingUp}
          ocid="dashboard.total_card"
          loading={isLoading}
          accent="oklch(0.72 0.18 175)"
        />
        <StatCard
          title="Total Expenses"
          value={String(expenses.length)}
          icon={Receipt}
          sub={
            expenses.length === 1
              ? "1 transaction"
              : `${expenses.length} transactions`
          }
          ocid="dashboard.expenses_count_card"
          loading={expensesLoading}
          accent="oklch(0.65 0.2 288)"
        />
        <StatCard
          title="Top Category"
          value={topCategory?.category ?? "—"}
          icon={Trophy}
          sub={topCategory ? formatCurrency(topCategory.total) : undefined}
          ocid="dashboard.top_category_card"
          loading={breakdownLoading}
          accent="oklch(0.78 0.16 80)"
        />
      </div>

      {/* Two-column layout on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Category Breakdown */}
        <motion.div variants={itemVariants} className="lg:col-span-3">
          <Card
            className="bg-card border-border shadow-card h-full"
            data-ocid="dashboard.category_breakdown_section"
          >
            <CardHeader className="pb-3">
              <CardTitle className="font-display text-base font-semibold">
                Spending by Category
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 px-5 pb-5">
              {breakdownLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="space-y-2">
                      <div className="flex justify-between">
                        <Skeleton className="h-4 w-24 bg-muted" />
                        <Skeleton className="h-4 w-16 bg-muted" />
                      </div>
                      <Skeleton className="h-2 w-full bg-muted" />
                    </div>
                  ))}
                </div>
              ) : sortedBreakdown.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground text-sm">
                  No spending data yet
                </div>
              ) : (
                sortedBreakdown.map((item, i) => (
                  <CategoryBar
                    key={item.category}
                    category={item.category}
                    total={item.total}
                    percentage={total > 0 ? (item.total / total) * 100 : 0}
                    index={i}
                  />
                ))
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Expenses */}
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <Card className="bg-card border-border shadow-card h-full">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="font-display text-base font-semibold">
                  Recent Expenses
                </CardTitle>
                <button
                  type="button"
                  onClick={onViewAll}
                  className="text-xs text-primary hover:text-primary/80 flex items-center gap-1 transition-colors"
                >
                  View all <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </CardHeader>
            <CardContent
              className="px-5 pb-5"
              data-ocid="dashboard.recent_list"
            >
              {expensesLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="flex items-center gap-3 py-2">
                      <Skeleton className="w-9 h-9 rounded-lg bg-muted" />
                      <div className="flex-1 space-y-1.5">
                        <Skeleton className="h-3.5 w-32 bg-muted" />
                        <Skeleton className="h-3 w-20 bg-muted" />
                      </div>
                      <Skeleton className="h-4 w-16 bg-muted" />
                    </div>
                  ))}
                </div>
              ) : recentExpenses.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground text-sm">
                  No recent expenses
                </div>
              ) : (
                recentExpenses.map((expense, i) => (
                  <RecentExpenseRow
                    key={String(expense.id)}
                    expense={expense}
                    index={i}
                  />
                ))
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
