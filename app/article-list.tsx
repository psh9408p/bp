"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import type { ArticleSummary } from "@/lib/content";
import { categoryFilters, formatDate, getCategoryLabel, selectArticles } from "./article-data";

export function ArticleRows({ articles }: { articles: ArticleSummary[] }) {
  if (articles.length === 0) {
    return <p className="empty-state" role="status">이 카테고리에 표시할 글이 없습니다.</p>;
  }

  return (
    <ul className="article-list" aria-label="글 목록">
      {articles.map((article) => (
        <li key={article.slug}>
          <Link className="article-row" href={`/articles/${article.slug}`}>
            <div className="row-content">
              <h3>{article.title}{article.preview && <> <span className="preview-label">샘플</span></>}</h3>
              <p>{article.description}</p>
            </div>
            <div className="row-tags">
              <span className="tag">{getCategoryLabel(article.category)}</span>
              {article.tags[0] && <span className="tag">{article.tags[0]}</span>}
            </div>
            <div className="row-meta">
              <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
              <span className="row-arrow" aria-hidden="true">↗</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function subscribeToHistory(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
}

function readCategory() {
  return new URLSearchParams(window.location.search).get("category");
}

export function ArticleList({ articles }: { articles: ArticleSummary[] }) {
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
      <div className="filters" role="group" aria-label="글 카테고리">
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
      <ArticleRows articles={selection.articles} />
    </>
  );
}
