// Index the authored headings before highlighting and sanitizing the article.
export function articleSections(html: string, quickstart = false) {
  const items: { id: string; title: string }[] = [];
  // Keep existing heading URLs when the installation guide follows the story.
  const firstSection = quickstart ? 2 : 1;
  const content = html.replace(/<h2>([^<]+)<\/h2>/g, (_, title: string) => {
    const id = "section-" + (items.length + firstSection);
    items.push({ id, title });
    return '<h2 id="' + id + '">' + title + "</h2>";
  });
  if (quickstart) items.push({ id: "quickstart", title: "Quickstart" });
  return { content, items };
}
