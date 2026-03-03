import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetAllExpenses } from "@/hooks/useQueries";
import {
  CATEGORIES,
  CATEGORY_BG,
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  formatCurrency,
  formatDate,
} from "@/utils/categories";
import { PackageOpen, Pencil, Search, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import type { Expense } from "../backend.d";
import { DeleteDialog } from "./DeleteDialog";
import { ExpenseForm } from "./ExpenseForm";

export function ExpensesList() {
  const { data: expenses = [], isLoading } = useGetAllExpenses();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);
  const [editTarget, setEditTarget] = useState<Expense | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  const filtered = useMemo(() => {
    let list = [...expenses].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((e) => e.title.toLowerCase().includes(q));
    }
    if (categoryFilter !== "all") {
      list = list.filter((e) => e.category === categoryFilter);
    }
    return list;
  }, [expenses, search, categoryFilter]);

  function handleEdit(expense: Expense) {
    setEditTarget(expense);
    setEditOpen(true);
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search expenses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-input border-border focus-visible:ring-primary"
            data-ocid="expenses.search_input"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger
            className="w-full sm:w-[180px] bg-input border-border focus:ring-primary"
            data-ocid="expenses.category_select"
          >
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent className="bg-popover border-border">
            <SelectItem value="all">All Categories</SelectItem>
            {CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {CATEGORY_ICONS[cat]} {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-2" data-ocid="app.loading_state">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="flex items-center gap-4 p-4 rounded-lg bg-card border border-border"
            >
              <Skeleton className="w-10 h-10 rounded-lg bg-muted" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-48 bg-muted" />
                <Skeleton className="h-3 w-28 bg-muted" />
              </div>
              <Skeleton className="h-5 w-20 bg-muted" />
              <div className="flex gap-2">
                <Skeleton className="h-8 w-8 rounded bg-muted" />
                <Skeleton className="h-8 w-8 rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <motion.div
          className="flex flex-col items-center justify-center py-16 space-y-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          data-ocid="expenses.empty_state"
        >
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
            <PackageOpen className="w-8 h-8 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground text-sm font-medium">
            {expenses.length === 0
              ? "No expenses yet — add your first one!"
              : "No expenses match your filters"}
          </p>
          {(search || categoryFilter !== "all") && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearch("");
                setCategoryFilter("all");
              }}
            >
              Clear filters
            </Button>
          )}
        </motion.div>
      ) : (
        <motion.div
          className="space-y-2"
          data-ocid="expenses.list"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: { opacity: 1, transition: { staggerChildren: 0.04 } },
          }}
        >
          <AnimatePresence>
            {filtered.map((expense, index) => (
              <ExpenseRow
                key={String(expense.id)}
                expense={expense}
                index={index + 1}
                onEdit={() => handleEdit(expense)}
                onDelete={() => setDeleteTarget(expense)}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Dialogs */}
      <DeleteDialog
        expense={deleteTarget}
        onClose={() => setDeleteTarget(null)}
      />
      <ExpenseForm
        open={editOpen}
        onOpenChange={(open) => {
          setEditOpen(open);
          if (!open) setEditTarget(null);
        }}
        editingExpense={editTarget}
      />
    </div>
  );
}

function ExpenseRow({
  expense,
  index,
  onEdit,
  onDelete,
}: {
  expense: Expense;
  index: number;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const color = CATEGORY_COLORS[expense.category] ?? "oklch(0.72 0.18 175)";
  const icon = CATEGORY_ICONS[expense.category] ?? "📦";
  const badgeClass =
    CATEGORY_BG[expense.category] ??
    "bg-muted text-muted-foreground border border-border";

  return (
    <motion.div
      className="group flex items-center gap-3 p-4 rounded-lg bg-card border border-border hover:border-primary/30 transition-colors"
      variants={{
        hidden: { opacity: 0, y: 8 },
        visible: { opacity: 1, y: 0 },
      }}
      exit={{ opacity: 0, scale: 0.97 }}
      data-ocid={`expenses.item.${index}`}
      layout
    >
      {/* Icon */}
      <div
        className="w-10 h-10 rounded-lg flex items-center justify-center text-lg shrink-0"
        style={{ background: `${color}18` }}
      >
        {icon}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">
          {expense.title}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs text-muted-foreground">
            {formatDate(expense.date)}
          </span>
          {expense.notes && (
            <span className="text-xs text-muted-foreground truncate max-w-[160px]">
              · {expense.notes}
            </span>
          )}
        </div>
      </div>

      {/* Category badge — hidden on mobile */}
      <span
        className={`hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium shrink-0 ${badgeClass}`}
      >
        {expense.category}
      </span>

      {/* Amount */}
      <div className="text-right shrink-0">
        <p
          className="text-base font-semibold font-display tabular-nums"
          style={{ color }}
        >
          {formatCurrency(expense.amount)}
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 shrink-0">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 opacity-60 hover:opacity-100 hover:bg-accent/60 hover:text-primary transition-all"
          onClick={onEdit}
          data-ocid={`expenses.edit_button.${index}`}
          aria-label={`Edit ${expense.title}`}
        >
          <Pencil className="w-3.5 h-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 opacity-60 hover:opacity-100 hover:bg-destructive/10 hover:text-destructive transition-all"
          onClick={onDelete}
          data-ocid={`expenses.delete_button.${index}`}
          aria-label={`Delete ${expense.title}`}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </Button>
      </div>
    </motion.div>
  );
}
