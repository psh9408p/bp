import type { ArticleSummary, Category } from "@/lib/content";

export const homeArticleLimit = 6;
export const archivePageSize = 10;

const categoryLabels = {
  ai: "AI",
  frontend: "Frontend",
  experiment: "Experiment",
  note: "Note",
} satisfies Record<Category, string>;

export const categoryFilters = [
  { value: "all", label: "전체" },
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

export function paginateArticles(articles: ArticleSummary[], pageParam: string | null) {
  const pageCount = Math.max(1, Math.ceil(articles.length / archivePageSize));
  const requested = pageParam && /^[1-9]\d*$/.test(pageParam) ? Number(pageParam) : 1;
  const page = Number.isSafeInteger(requested) ? Math.min(requested, pageCount) : 1;
  const offset = (page - 1) * archivePageSize;

  return { page, pageCount, articles: articles.slice(offset, offset + archivePageSize) };
}

export function formatDate(date: string) {
  return `${date.replaceAll("-", ". ")}.`;
}
