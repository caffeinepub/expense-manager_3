import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useDeleteExpense } from "@/hooks/useQueries";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Expense } from "../backend.d";

interface DeleteDialogProps {
  expense: Expense | null;
  onClose: () => void;
}

export function DeleteDialog({ expense, onClose }: DeleteDialogProps) {
  const deleteExpense = useDeleteExpense();

  async function handleConfirm() {
    if (!expense) return;
    try {
      await deleteExpense.mutateAsync(expense.id);
      toast.success("Expense deleted");
      onClose();
    } catch {
      toast.error("Failed to delete expense. Please try again.");
    }
  }

  return (
    <AlertDialog open={!!expense} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent
        className="bg-card border-border shadow-card"
        data-ocid="delete_dialog.dialog"
      >
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display text-lg flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-destructive" />
            Delete Expense
          </AlertDialogTitle>
          <AlertDialogDescription className="text-muted-foreground">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-foreground">
              &ldquo;{expense?.title}&rdquo;
            </span>
            ? This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            className="bg-secondary hover:bg-secondary/80 border-border"
            disabled={deleteExpense.isPending}
            data-ocid="delete_dialog.cancel_button"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            disabled={deleteExpense.isPending}
            data-ocid="delete_dialog.confirm_button"
          >
            {deleteExpense.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
