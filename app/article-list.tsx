"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Fragment, useSyncExternalStore } from "react";
import type { ArticleSummary } from "@/lib/content";
import { categoryFilters, getCategoryLabel, homeArticleLimit, paginateArticles, selectArticles } from "./article-data";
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

export function ArticleResults({ title, articles, total = articles.length }: { title: string; articles: ArticleSummary[]; total?: number }) {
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
        <p aria-live="polite" data-cover-text>글 {total}개</p>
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

function readLocationQuery() {
  return window.location.search.slice(1);
}

function archiveHref(category: string, page: number) {
  const query = new URLSearchParams();
  if (category !== "all") query.set("category", category);
  if (page > 1) query.set("page", String(page));
  const search = query.toString();
  return `/articles${search ? `?${search}` : ""}#articles-heading`;
}

function ArchivePagination({ category, page, pageCount }: { category: string; page: number; pageCount: number }) {
  const numbers = [...new Set([1, page - 1, page, page + 1, pageCount])]
    .filter((number) => number >= 1 && number <= pageCount)
    .sort((a, b) => a - b);

  return (
    <nav className="archive-pages" aria-label="글 목록 페이지">
      {page > 1 ? <a href={archiveHref(category, page - 1)}>← 이전</a> : <span aria-disabled="true">← 이전</span>}
      <div className="page-numbers">
        {numbers.map((number, index) => (
          <Fragment key={number}>
            {index > 0 && number - numbers[index - 1] > 1 && <span aria-hidden="true">…</span>}
            {page === number
              ? <span aria-current="page" aria-label={`${number}페이지`}>{number}</span>
              : <a href={archiveHref(category, number)} aria-label={`${number}페이지`}>{number}</a>}
          </Fragment>
        ))}
      </div>
      {page < pageCount ? <a href={archiveHref(category, page + 1)}>다음 →</a> : <span aria-disabled="true">다음 →</span>}
    </nav>
  );
}

export function ArticleList({ title, articles, home = false }: { title: string; articles: ArticleSummary[]; home?: boolean }) {
  const searchParams = useSearchParams();
  // Native fragment links can create history entries outside the Next.js router.
  const query = new URLSearchParams(useSyncExternalStore(subscribeToHistory, readLocationQuery, () => searchParams.toString()));
  const selection = selectArticles(articles, query.get("category"));
  const pagination = home ? null : paginateArticles(selection.articles, query.get("page"));
  const visibleArticles = pagination?.articles ?? selection.articles.slice(0, homeArticleLimit);

  function changeFilter(category: string) {
    if (category === selection.filter.value) return;

    const url = new URL(window.location.href);
    if (category === "all") {
      url.searchParams.delete("category");
    } else {
      url.searchParams.set("category", category);
    }
    url.searchParams.delete("page");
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
      <ArticleResults title={title} articles={visibleArticles} total={home ? visibleArticles.length : selection.articles.length} />
      {home && (
        <div className="archive-more" data-entrance>
          <Link href="/articles">전체 글 {articles.length}개 보기 <span aria-hidden="true">→</span></Link>
        </div>
      )}
      {pagination && pagination.pageCount > 1 && (
        <ArchivePagination category={selection.filter.value} page={pagination.page} pageCount={pagination.pageCount} />
      )}
    </>
  );
}
