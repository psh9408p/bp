import type { Metadata } from "next";
import { Suspense } from "react";
import { getPublicArticles, toArticleSummary } from "@/lib/content";
import { ArticleList, ArticleResults } from "../article-list";

export const metadata: Metadata = { title: "글 목록" };

export default function ArticlesPage() {
  const articleSummaries = getPublicArticles().map(toArticleSummary);

  return (
    <main className="shell archive" id="main-content" tabIndex={-1}>
      <Suspense fallback={<ArticleResults title="글 아카이브" articles={articleSummaries} />}>
        <ArticleList title="글 아카이브" articles={articleSummaries} />
      </Suspense>
    </main>
  );
}
