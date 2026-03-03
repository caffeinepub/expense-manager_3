import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CategoryTotal, Expense } from "../backend.d";
import { useActor } from "./useActor";

export function useInitialize() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["initialize"],
    queryFn: async () => {
      if (!actor) return null;
      await actor.initialize();
      return true;
    },
    enabled: !!actor && !isFetching,
    staleTime: Number.POSITIVE_INFINITY,
  });
}

export function useGetAllExpenses() {
  const { actor, isFetching } = useActor();
  return useQuery<Expense[]>({
    queryKey: ["expenses"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllExpenses();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetTotalSpending() {
  const { actor, isFetching } = useActor();
  return useQuery<number>({
    queryKey: ["totalSpending"],
    queryFn: async () => {
      if (!actor) return 0;
      return actor.getTotalSpending();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCategoryBreakdown() {
  const { actor, isFetching } = useActor();
  return useQuery<CategoryTotal[]>({
    queryKey: ["categoryBreakdown"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getSpendingBreakdownByCategory();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddExpense() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      title,
      amount,
      category,
      date,
      notes,
    }: {
      title: string;
      amount: number;
      category: string;
      date: string;
      notes: string | null;
    }) => {
      if (!actor) throw new Error("No actor available");
      return actor.addExpense(title, amount, category, date, notes);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["totalSpending"] });
      queryClient.invalidateQueries({ queryKey: ["categoryBreakdown"] });
    },
  });
}

export function useUpdateExpense() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      title,
      amount,
      category,
      date,
      notes,
    }: {
      id: bigint;
      title: string;
      amount: number;
      category: string;
      date: string;
      notes: string | null;
    }) => {
      if (!actor) throw new Error("No actor available");
      return actor.updateExpense(id, title, amount, category, date, notes);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["totalSpending"] });
      queryClient.invalidateQueries({ queryKey: ["categoryBreakdown"] });
    },
  });
}

export function useDeleteExpense() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("No actor available");
      return actor.deleteExpense(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["totalSpending"] });
      queryClient.invalidateQueries({ queryKey: ["categoryBreakdown"] });
    },
  });
}
