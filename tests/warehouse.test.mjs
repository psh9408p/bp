import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { boxes, getInventory } from "../app/articles/[slug]/warehouse-data.ts";
import { filterPublicArticles, getPublicArticles, parseArticle } from "../lib/content.ts";

test("warehouse selection follows the same box when its instance moves to slot zero", () => {
  const all = getInventory(false, "P-102");
  const ready = getInventory(true, "P-102");
  assert.equal(all.visible.length, 36);
  assert.equal(ready.visible.length, 24);
  assert.equal(all.index, 1);
  assert.equal(ready.index, 0);
  assert.equal(ready.visible[all.index].id, "P-103");
  assert.equal(ready.selected, all.selected);
  assert.equal(ready.selected.name, "머그컵");
  assert.equal(getInventory(true, "P-101").selected, undefined);
  assert.equal(getInventory(false, "").selected, undefined);
});

test("each warehouse box has a unique identifier and shelf position", () => {
  assert.equal(new Set(boxes.map((box) => box.id)).size, boxes.length);
  assert.equal(new Set(boxes.map(({ row, column, tier }) => [row, column, tier].join("-"))).size, boxes.length);
});

test("dayOrder only breaks date ties and falls back to the slug", () => {
  function article(slug, date, order) {
    return parseArticle(`${slug}.md`, [
      "---", "title: Sample", "description: Sample", "tags: []", `date: ${date}`,
      order === undefined ? "" : `dayOrder: ${order}`, "---", "Body",
    ].join("\n"));
  }
  const today = "2026-12-13";
  const articles = [
    article("b", today), article("a", today), article("y", today, 1),
    article("z", today, 2), article("older", "2026-12-12", 99), article("future", "2026-12-14", 99),
  ];
  assert.deepEqual(filterPublicArticles(articles, today).map(({ slug }) => slug), ["z", "y", "a", "b", "older"]);
  assert.throws(() => article("invalid", today, 1.5), /invalid\.md/);
});

test("part two appears first and each warehouse article has its own demo", () => {
  const articles = getPublicArticles("2026-12-13");
  const first = articles.find(({ slug }) => slug === "warehouse-rendering");
  const second = articles.find(({ slug }) => slug === "warehouse-selection");
  assert.ok(first && second);
  assert.equal(first.publishedAt, second.publishedAt);
  assert.ok(articles.indexOf(second) < articles.indexOf(first));
  assert.equal(first.cover, "/covers/warehouse-isometric.webp");
  assert.equal(second.cover, first.cover);
  assert.ok(existsSync("public" + first.cover));
  assert.equal(first.body.match(/^<!-- warehouse-demo -->\r?$/gm)?.length, 1);
  assert.ok(!second.body.includes("<!-- warehouse-demo -->"));
  assert.equal(second.body.match(/^<!-- warehouse-selection-demo -->\r?$/gm)?.length, 1);
  assert.ok(!first.body.includes("<!-- warehouse-selection-demo -->"));
  assert.ok(first.body.includes("(/articles/warehouse-selection)"));
  assert.ok(second.body.includes("(/articles/warehouse-rendering#warehouse-demo)"));
});
