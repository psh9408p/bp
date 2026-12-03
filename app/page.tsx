import { Suspense } from "react";
import { getPublicArticles, toArticleSummary } from "@/lib/content";
import { homeArticleLimit } from "./article-data";
import { ArticleList, ArticleResults } from "./article-list";

export default function Home() {
  const articles = getPublicArticles().map(toArticleSummary);

  return (
    <main id="main-content" className="shell home" tabIndex={-1}>
      <section id="articles" aria-labelledby="articles-heading">
        <Suspense fallback={<ArticleResults title="최근 글" articles={articles.slice(0, homeArticleLimit)} />}>
          <ArticleList title="최근 글" articles={articles} home />
        </Suspense>
      </section>
    </main>
  );
}
