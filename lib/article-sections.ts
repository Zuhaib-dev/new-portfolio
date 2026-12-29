// Index the authored headings before highlighting and sanitizing the article.
export function articleSections(html: string, quickstart = false) {
  const items = quickstart ? [{ id: "quickstart", title: "Quickstart" }] : [];
  const content = html.replace(/<h2>([^<]+)<\/h2>/g, (_, title: string) => {
    const id = "section-" + (items.length + 1);
    items.push({ id, title });
    return '<h2 id="' + id + '">' + title + "</h2>";
  });
  return { content, items };
}
