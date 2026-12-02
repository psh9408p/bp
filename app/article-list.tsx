"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import type { ArticleSummary } from "@/lib/content";
import { categoryFilters, formatDate, getCategoryLabel, selectArticles } from "./article-data";
import { getRightmostTextEdge, useFloatingCover } from "./floating-cover";

function measureArticleCover(row: HTMLAnchorElement) {
  const metadata = row.querySelector(".row-meta");
  const content = row.querySelector(".row-content");
  if (!metadata || !content) return null;

  const compactPlacement = { width: 176, compact: true };
  const metadataBounds = metadata.getBoundingClientRect();
  if (metadataBounds.top >= content.getBoundingClientRect().bottom) return compactPlacement;

  const item = row.parentElement;
  const text = [
    ...content.children,
    item?.previousElementSibling?.querySelector("h3"),
    item?.nextElementSibling?.querySelector("h3"),
  ];
  // Leave room on both sides for the rotated thumbnail and its shadow.
  const width = Math.floor(metadataBounds.left - getRightmostTextEdge(text) - 32);
  return width >= 200 ? { width: Math.min(288, width) } : compactPlacement;
}

function ArticleRow({ article }: { article: ArticleSummary }) {
  const { triggerProps, cover } = useFloatingCover(article.cover, "row-cover", measureArticleCover);

  return (
    <li>
      <Link className="article-row" href={`/articles/${article.slug}`} {...triggerProps}>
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
        {cover}
      </Link>
    </li>
  );
}

export function ArticleRows({ articles }: { articles: ArticleSummary[] }) {
  if (articles.length === 0) {
    return <p className="empty-state" role="status">이 카테고리에 표시할 글이 없습니다.</p>;
  }

  return (
    <ul className="article-list" aria-label="글 목록">
      {articles.map((article) => (
        <ArticleRow key={`${article.slug}:${article.cover ?? ""}`} article={article} />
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
