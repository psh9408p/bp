import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import Markdown, { defaultUrlTransform } from "react-markdown";
import { getPublicArticles } from "@/lib/content";
import { formatDate, getCategoryLabel } from "../../article-data";

// Resolve the article before sending a response so unknown slugs return HTTP 404.
export const instant = false;

export function generateStaticParams() {
  const articles = getPublicArticles();
  return articles.length ? articles.map(({ slug }) => ({ slug })) : [{ slug: "__empty" }];
}

const getArticle = cache((slug: string) => getPublicArticles().find((article) => article.slug === slug) ?? notFound());

export async function generateMetadata({ params }: PageProps<"/articles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);

  return {
    title: article.title,
    description: article.description,
    robots: article.preview ? { index: false } : undefined,
  };
}

export default async function ArticlePage({ params }: PageProps<"/articles/[slug]">) {
  const { slug } = await params;
  const article = getArticle(slug);

  return (
    <main id="main-content" className="shell article-page" tabIndex={-1}>
      <article>
        <Link href="/articles" className="text-link back-link" data-entrance><span aria-hidden="true">←</span> 글 목록</Link>
        <header className="article-header">
          <span className="tag" data-entrance>{getCategoryLabel(article.category)}</span>
          <h1 data-entrance>{article.title}</h1>
          <p className="article-description" data-entrance>{article.description}</p>
          <div className="article-meta" data-entrance>
            <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
            {article.preview && <span>샘플 글</span>}
          </div>
        </header>
        <div className="article-body">
          <Markdown
            skipHtml
            allowElement={(element) => element.tagName !== "img" ||
              (typeof element.properties.src === "string" && /^\/(?![/\\])[^\\]*$/.test(element.properties.src))}
            urlTransform={defaultUrlTransform}
          >
            {article.body}
          </Markdown>
        </div>
        <ul className="tags article-tags" aria-label="글 태그" data-entrance>
          {article.tags.map((tag) => <li className="tag" key={tag}>{tag}</li>)}
        </ul>
      </article>
    </main>
  );
}
