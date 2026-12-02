import type { ArticleSummary, Category } from "@/lib/content";

const categoryLabels = {
  ai: "AI",
  frontend: "Frontend",
  experiment: "Experiment",
  note: "Note",
} satisfies Record<Category, string>;

export const categoryFilters = [
  { value: "all", label: "All" },
  ...Object.entries(categoryLabels).map(([value, label]) => ({ value, label })),
];

export function getCategoryLabel(category: Category) {
  return categoryLabels[category];
}

export function selectArticles(articles: ArticleSummary[], category: string | null) {
  const filter = categoryFilters.find(({ value }) => value === category) ?? categoryFilters[0];

  return {
    filter,
    articles: filter.value === "all"
      ? articles
      : articles.filter((article) => article.category === filter.value),
  };
}

export function formatDate(date: string) {
  return `${date.replaceAll("-", ". ")}.`;
}
