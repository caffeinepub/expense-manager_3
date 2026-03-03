import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAddExpense, useUpdateExpense } from "@/hooks/useQueries";
import { CATEGORIES } from "@/utils/categories";
import { Loader2, Pencil, Plus } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Expense } from "../backend.d";

interface ExpenseFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingExpense?: Expense | null;
}

interface FormState {
  title: string;
  amount: string;
  category: string;
  date: string;
  notes: string;
}

interface FormErrors {
  title?: string;
  amount?: string;
  category?: string;
  date?: string;
}

const today = new Date().toISOString().split("T")[0];

const emptyForm: FormState = {
  title: "",
  amount: "",
  category: "",
  date: today,
  notes: "",
};

export function ExpenseForm({
  open,
  onOpenChange,
  editingExpense,
}: ExpenseFormProps) {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});

  const addExpense = useAddExpense();
  const updateExpense = useUpdateExpense();

  const isEditing = !!editingExpense;
  const isPending = addExpense.isPending || updateExpense.isPending;

  useEffect(() => {
    if (open) {
      if (editingExpense) {
        setForm({
          title: editingExpense.title,
          amount: String(editingExpense.amount),
          category: editingExpense.category,
          date: editingExpense.date,
          notes: editingExpense.notes ?? "",
        });
      } else {
        setForm(emptyForm);
      }
      setErrors({});
    }
  }, [open, editingExpense]);

  function validate(): boolean {
    const newErrors: FormErrors = {};
    if (!form.title.trim()) newErrors.title = "Title is required";
    const amt = Number.parseFloat(form.amount);
    if (!form.amount || Number.isNaN(amt) || amt <= 0)
      newErrors.amount = "Enter a valid amount greater than 0";
    if (!form.category) newErrors.category = "Category is required";
    if (!form.date) newErrors.date = "Date is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      title: form.title.trim(),
      amount: Number.parseFloat(form.amount),
      category: form.category,
      date: form.date,
      notes: form.notes.trim() || null,
    };

    try {
      if (isEditing && editingExpense) {
        await updateExpense.mutateAsync({ id: editingExpense.id, ...payload });
        toast.success("Expense updated successfully");
      } else {
        await addExpense.mutateAsync(payload);
        toast.success("Expense added successfully");
      }
      onOpenChange(false);
    } catch {
      toast.error("Failed to save expense. Please try again.");
    }
  }

  function setField<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-[480px] bg-card border-border shadow-card"
        data-ocid="expense_form.modal"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl flex items-center gap-2">
            {isEditing ? (
              <>
                <Pencil className="w-5 h-5 text-primary" />
                Edit Expense
              </>
            ) : (
              <>
                <Plus className="w-5 h-5 text-primary" />
                Add Expense
              </>
            )}
          </DialogTitle>
        </DialogHeader>

        <motion.form
          onSubmit={handleSubmit}
          className="space-y-4 mt-2"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Title */}
          <div className="space-y-1.5">
            <Label
              htmlFor="expense-title"
              className="text-sm font-medium text-foreground"
            >
              Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="expense-title"
              placeholder="e.g. Grocery run at Whole Foods"
              value={form.title}
              onChange={(e) => setField("title", e.target.value)}
              className="bg-input border-border focus-visible:ring-primary"
              data-ocid="expense_form.title_input"
              autoFocus
            />
            {errors.title && (
              <p className="text-xs text-destructive">{errors.title}</p>
            )}
          </div>

          {/* Amount */}
          <div className="space-y-1.5">
            <Label
              htmlFor="expense-amount"
              className="text-sm font-medium text-foreground"
            >
              Amount <span className="text-destructive">*</span>
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold select-none">
                $
              </span>
              <Input
                id="expense-amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={form.amount}
                onChange={(e) => setField("amount", e.target.value)}
                className="pl-7 bg-input border-border focus-visible:ring-primary"
                data-ocid="expense_form.amount_input"
              />
            </div>
            {errors.amount && (
              <p className="text-xs text-destructive">{errors.amount}</p>
            )}
          </div>

          {/* Category + Date row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-foreground">
                Category <span className="text-destructive">*</span>
              </Label>
              <Select
                value={form.category}
                onValueChange={(v) => setField("category", v)}
              >
                <SelectTrigger
                  className="bg-input border-border focus:ring-primary"
                  data-ocid="expense_form.category_select"
                >
                  <SelectValue placeholder="Select..." />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {CATEGORIES.map((cat) => (
                    <SelectItem
                      key={cat}
                      value={cat}
                      className="cursor-pointer"
                    >
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category && (
                <p className="text-xs text-destructive">{errors.category}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="expense-date"
                className="text-sm font-medium text-foreground"
              >
                Date <span className="text-destructive">*</span>
              </Label>
              <Input
                id="expense-date"
                type="date"
                value={form.date}
                onChange={(e) => setField("date", e.target.value)}
                className="bg-input border-border focus-visible:ring-primary"
                data-ocid="expense_form.date_input"
              />
              {errors.date && (
                <p className="text-xs text-destructive">{errors.date}</p>
              )}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <Label
              htmlFor="expense-notes"
              className="text-sm font-medium text-foreground"
            >
              Notes{" "}
              <span className="text-muted-foreground text-xs">(optional)</span>
            </Label>
            <Textarea
              id="expense-notes"
              placeholder="Any additional notes..."
              value={form.notes}
              onChange={(e) => setField("notes", e.target.value)}
              className="bg-input border-border focus-visible:ring-primary resize-none h-20"
              data-ocid="expense_form.notes_textarea"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
              data-ocid="expense_form.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 glow-primary"
              disabled={isPending}
              data-ocid="expense_form.submit_button"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {isEditing ? "Updating..." : "Adding..."}
                </>
              ) : isEditing ? (
                "Update Expense"
              ) : (
                "Add Expense"
              )}
            </Button>
          </div>
        </motion.form>
      </DialogContent>
    </Dialog>
  );
}
