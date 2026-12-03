import assert from "node:assert/strict";
import test from "node:test";
import { filterPublicArticles, getPublicArticles, parseArticle, toArticleSummary } from "../lib/content.ts";
import { paginateArticles, selectArticles } from "../app/article-data.ts";

function exampleSummary(slug, category) {
  return toArticleSummary(parseArticle(`${slug}.md`, [
    "---", `title: ${slug}`, "description: Example description", "date: 2026-12-02",
    `category: ${category}`, "tags: []", "---", "Example body",
  ].join("\n")));
}

test("Markdown frontmatter uses the filename as the slug", () => {
  const article = parseArticle("example.md", [
    "---", "title: Example", "description: Example description", "date: 2026-12-02",
    "tags: [React]", "---", "## Example body",
  ].join("\r\n"));

  assert.equal(article.slug, "example");
  assert.equal(article.body, "## Example body");
  assert.equal(article.category, "note");
  assert.equal(article.preview, false);
  assert.throws(() => parseArticle("invalid.md", "---\ntitle: Missing fields\n---\nBody"), /invalid\.md/);
});

test("article summaries preserve a local cover and omit unsupported cover URLs", () => {
  const source = (cover) => [
    "---", "title: Example", "description: Example description", "date: 2026-12-02",
    "tags: []", `cover: '${cover}'`, "---", "Example body",
  ].join("\n");

  assert.equal(toArticleSummary(parseArticle("cover.md", source("/covers/sample.png"))).cover, "/covers/sample.png");
  assert.equal(toArticleSummary(parseArticle("cover.md", source("//example.com/sample.png"))).cover, undefined);
});

test("the public list sorts by date and skips drafts and future articles", () => {
  const articles = [
    ["older", "2026-11-20", false],
    ["recent", "2026-11-28", false],
    ["draft", "2026-11-28", true],
    ["future", "2026-11-29", false],
  ].map(([slug, date, draft]) => parseArticle(`${slug}.md`, [
    "---", `title: ${slug}`, "description: Example description", `date: ${date}`,
    `draft: ${draft}`, "tags: []", "---", "Example body",
  ].join("\n")));

  assert.deepEqual(filterPublicArticles(articles, "2026-11-28").map(({ slug }) => slug), ["recent", "older"]);
});

test("category selection supports filtered, empty, and unknown categories", () => {
  const frontend = exampleSummary("frontend", "frontend");
  const summaries = [frontend, exampleSummary("ai", "ai")];
  const selected = selectArticles(summaries, "frontend");

  assert.deepEqual(selected.articles, [frontend]);
  assert.deepEqual(selectArticles(summaries, "unknown").articles, summaries);
  assert.deepEqual(selectArticles([], "experiment").articles, []);
});

test("the archive paginates in order and resolves invalid or empty page requests", () => {
  const articles = Array.from({ length: 15 }, (_, index) => exampleSummary(`article-${index + 1}`, "note"));

  assert.deepEqual(paginateArticles(articles, null), { page: 1, pageCount: 2, articles: articles.slice(0, 10) });
  assert.deepEqual(paginateArticles(articles, "2"), { page: 2, pageCount: 2, articles: articles.slice(10) });
  assert.equal(paginateArticles(articles, "99").page, 2);
  for (const invalid of ["foo", "0", "-2", "1.5", "2e0", "99999999999999999"]) {
    assert.equal(paginateArticles(articles, invalid).page, 1);
  }
  assert.deepEqual(paginateArticles([], "2"), { page: 1, pageCount: 1, articles: [] });
});

test("the thread article is public and opts into the simulator exactly once", () => {
  const article = getPublicArticles("2026-12-03").find(({ slug }) => slug === "ai-coding-agent-threads");
  assert.ok(article);
  assert.equal(article.preview, false);
  assert.equal(article.body.match(/^<!-- thread-context-simulator -->\r?$/gm)?.length, 1);
});
