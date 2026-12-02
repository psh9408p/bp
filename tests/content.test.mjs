import assert from "node:assert/strict";
import test from "node:test";
import { filterPublicArticles, getPublicArticles, parseArticle, toArticleSummary } from "../lib/content.ts";
import { selectArticles } from "../app/article-data.ts";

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
  const summaries = getPublicArticles("2026-12-02").map(toArticleSummary);
  const selected = selectArticles(summaries, "frontend");

  assert.ok(selected.articles.length > 0);
  assert.ok(selected.articles.every((article) => article.category === "frontend"));
  assert.deepEqual(selectArticles(summaries, "unknown").articles, summaries);
  assert.deepEqual(selectArticles([], "experiment").articles, []);
});
