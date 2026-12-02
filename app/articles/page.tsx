import type { Metadata } from "next";
import { Suspense } from "react";
import { getPublicArticles, toArticleSummary } from "@/lib/content";
import { ArticleList, ArticleRows } from "../article-list";

export const metadata: Metadata = { title: "글 목록" };

export default function ArticlesPage() {
  const articleSummaries = getPublicArticles().map(toArticleSummary);

  return (
    <main className="shell archive" id="main-content" tabIndex={-1}>
      <h1>글 목록</h1>
      <p className="section-note">AI, 프론트엔드, 실험과 개발 기록을 모았습니다.</p>
      <Suspense fallback={<ArticleRows articles={articleSummaries} />}>
        <ArticleList articles={articleSummaries} />
      </Suspense>
    </main>
  );
}
