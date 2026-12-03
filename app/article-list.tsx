"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import type { ArticleSummary } from "@/lib/content";
import { categoryFilters, getCategoryLabel, selectArticles } from "./article-data";
import { useFloatingCover } from "./floating-cover";

function ArticleRow({ article }: { article: ArticleSummary }) {
  const { triggerProps, cover } = useFloatingCover<HTMLAnchorElement>(article.cover);
  const [, month, day] = article.publishedAt.split("-");

  return (
    <li>
      <Link className="article-row" href={`/articles/${article.slug}`} {...triggerProps}>
        <div data-entrance>
          <div className="row-meta">
            <time data-cover-text dateTime={article.publishedAt}>{month}.{day}.</time>
            <span className="row-category" data-cover-text>{getCategoryLabel(article.category)}</span>
          </div>
          <h3 data-cover-title data-cover-text>{article.title}{article.preview && <span className="preview-label">샘플</span>}</h3>
        </div>
        {cover}
      </Link>
    </li>
  );
}

export function ArticleResults({ title, articles }: { title: string; articles: ArticleSummary[] }) {
  const months = new Map<string, ArticleSummary[]>();

  for (const article of articles) {
    const month = article.publishedAt.slice(0, 7);
    const group = months.get(month);
    if (group) group.push(article);
    else months.set(month, [article]);
  }

  return (
    <>
      <header className="archive-heading" data-entrance>
        <h1 id="articles-heading" data-cover-text>{title}</h1>
        <p aria-live="polite" data-cover-text>글 {articles.length}개</p>
      </header>
      {articles.length === 0 && <p className="empty-state" data-entrance>이 카테고리에 표시할 글이 없습니다.</p>}
      {[...months].map(([key, entries]) => (
        <section className="archive-month" key={key} aria-labelledby={`month-${key}`}>
          <h2 id={`month-${key}`} data-cover-text data-entrance>{key.slice(0, 4)}년 {Number(key.slice(5))}월</h2>
          <ul className="article-list">
            {entries.map((article) => (
              <ArticleRow key={`${article.slug}:${article.cover ?? ""}`} article={article} />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

function subscribeToHistory(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
}

function readCategory() {
  return new URLSearchParams(window.location.search).get("category");
}

export function ArticleList({ title, articles }: { title: string; articles: ArticleSummary[] }) {
  const searchParams = useSearchParams();
  // Native fragment links can create history entries outside the Next.js router.
  const category = useSyncExternalStore(subscribeToHistory, readCategory, () => searchParams.get("category"));
  const selection = selectArticles(articles, category);

  function changeFilter(category: string) {
    if (category === selection.filter.value) return;

    const url = new URL(window.location.href);
    if (category === "all") {
      url.searchParams.delete("category");
    } else {
      url.searchParams.set("category", category);
    }
    window.history.pushState(null, "", url);
  }

  return (
    <>
      <div className="filters" role="group" aria-label="글 카테고리" data-entrance>
        {categoryFilters.map(({ value, label }) => (
          <button
            key={value}
            className="filter-chip"
            type="button"
            aria-pressed={selection.filter.value === value}
            onClick={() => changeFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <ArticleResults title={title} articles={selection.articles} />
    </>
  );
}
