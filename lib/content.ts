import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { z } from "zod";

const frontmatterSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  date: z.iso.date(),
  dayOrder: z.number().int().nonnegative().default(0),
  category: z.enum(["ai", "frontend", "experiment", "note"]).default("note"),
  tags: z.array(z.string().trim().min(1)),
  cover: z.string().trim().regex(/^\/(?![/\\])[^\\\s?#]+$/).optional().catch(undefined),
  draft: z.boolean().default(false),
  preview: z.boolean().default(false),
});

export type Category = z.infer<typeof frontmatterSchema>["category"];

export type ArticleSummary = {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  category: Category;
  tags: string[];
  cover?: string;
  preview: boolean;
};

type Article = ArticleSummary & { body: string; draft: boolean; dayOrder: number };

const articlesDirectory = join(process.cwd(), "content", "articles");

export function parseArticle(filename: string, source: string): Article {
  const slug = filename.slice(0, -3);
  const document = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)^---[ \t]*(?:\r?\n|$)/m.exec(source);

  if (!filename.endsWith(".md") || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`글 파일 이름을 확인하세요. ${filename}`);
  }
  if (!document || document.index !== 0) {
    throw new Error(`파일 시작 부분에 frontmatter가 필요합니다. ${filename}`);
  }

  try {
    const { date, ...frontmatter } = frontmatterSchema.parse(parse(document[1], { maxAliasCount: 0 }));
    const body = source.slice(document[0].length).trim();
    if (!body) throw new Error("본문이 비어 있습니다.");

    return { ...frontmatter, slug, body, publishedAt: date };
  } catch (cause) {
    throw new Error(`글 형식이 올바르지 않습니다. ${filename}`, { cause });
  }
}

export function filterPublicArticles(articles: Article[], today: string): Article[] {
  return articles
    .filter((article) => !article.draft && article.publishedAt <= today)
    .sort((first, second) =>
      second.publishedAt.localeCompare(first.publishedAt)
      || second.dayOrder - first.dayOrder
      || first.slug.localeCompare(second.slug),
    );
}

export function getPublicArticles(today = process.env.BLOG_BUILD_DATE): Article[] {
  if (!today) throw new Error("공개 글을 선택하려면 기준 날짜가 필요합니다.");

  const articles = readdirSync(articlesDirectory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map(({ name }) => parseArticle(name, readFileSync(join(articlesDirectory, name), "utf8")));

  return filterPublicArticles(articles, today);
}

export function toArticleSummary({ slug, title, description, publishedAt, category, tags, cover, preview }: Article): ArticleSummary {
  return { slug, title, description, publishedAt, category, tags, cover, preview };
}
