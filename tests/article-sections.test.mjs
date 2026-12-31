import test from "node:test";
import assert from "node:assert/strict";
import { articleSections } from "../lib/article-sections.ts";
import { projects } from "../lib/projects-data.ts";

test("project outlines follow reading order and retain existing deep links", () => {
  for (const project of projects) {
    const guide = !!project.quickstart;
    const { items, content } = articleSections(project.content, guide);
    const ids = [...content.matchAll(/<h2 id="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(ids[0], guide ? "section-2" : "section-1", project.slug);
    if (guide) ids.push("quickstart");
    assert.deepEqual(items.map((item) => item.id), ids, project.slug);
    assert.equal(new Set(ids).size, ids.length, project.slug);
  }
});
