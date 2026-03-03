export const CATEGORIES = [
  "Food",
  "Transport",
  "Housing",
  "Health",
  "Entertainment",
  "Shopping",
  "Education",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_COLORS: Record<string, string> = {
  Food: "oklch(0.72 0.18 175)", // teal
  Transport: "oklch(0.65 0.2 288)", // purple
  Housing: "oklch(0.78 0.16 80)", // amber
  Health: "oklch(0.65 0.22 40)", // orange
  Entertainment: "oklch(0.7 0.18 220)", // blue
  Shopping: "oklch(0.68 0.2 340)", // pink
  Education: "oklch(0.75 0.16 150)", // green
  Other: "oklch(0.62 0.22 10)", // red
};

export const CATEGORY_BG: Record<string, string> = {
  Food: "bg-[oklch(0.18_0.03_175)] text-[oklch(0.82_0.14_175)] border border-[oklch(0.4_0.1_175)]",
  Transport:
    "bg-[oklch(0.18_0.03_288)] text-[oklch(0.82_0.14_288)] border border-[oklch(0.4_0.1_288)]",
  Housing:
    "bg-[oklch(0.18_0.03_80)] text-[oklch(0.82_0.14_80)] border border-[oklch(0.4_0.1_80)]",
  Health:
    "bg-[oklch(0.18_0.03_40)] text-[oklch(0.82_0.14_40)] border border-[oklch(0.4_0.1_40)]",
  Entertainment:
    "bg-[oklch(0.18_0.03_220)] text-[oklch(0.82_0.14_220)] border border-[oklch(0.4_0.1_220)]",
  Shopping:
    "bg-[oklch(0.18_0.03_340)] text-[oklch(0.82_0.14_340)] border border-[oklch(0.4_0.1_340)]",
  Education:
    "bg-[oklch(0.18_0.03_150)] text-[oklch(0.82_0.14_150)] border border-[oklch(0.4_0.1_150)]",
  Other:
    "bg-[oklch(0.18_0.03_10)] text-[oklch(0.82_0.14_10)] border border-[oklch(0.4_0.1_10)]",
};

export const CATEGORY_ICONS: Record<string, string> = {
  Food: "🍽️",
  Transport: "🚗",
  Housing: "🏠",
  Health: "💊",
  Entertainment: "🎬",
  Shopping: "🛍️",
  Education: "📚",
  Other: "📦",
};

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}
