// Keep existing operator routes stable. A static source can have the same
// public name as a pipeable operator, so source cards use a separate prefix.
export function cardRoute(id) {
  const match = /^(operator|source)\.([A-Za-z][A-Za-z0-9]*)$/.exec(id);
  if (!match) throw Error("Unsupported RKU identity: " + id);
  const [, kind, name] = match;
  // Keep legacy lowercase factory paths stable on case-insensitive filesystems.
  const constant = kind === 'source' && (name === 'EMPTY' || name === 'NEVER');
  const slug = constant ? 'source-constant-' + name.toLowerCase() : kind === 'source' ? 'source-' + name : name;
  return { name, slug, file: slug + '.md' };
}

// Pure projection of the reviewed Markdown catalog into website pages.
export function createSite({ cards, facets, manifest, readme, home }) {
  const ids = Object.keys(facets);
  const expected = new Set(["README.md"]);
  if (ids.length !== manifest.recordCount) throw Error("Facet count differs from source manifest");
  const groups = new Map();
  const pages = { "index.md": home };
  const manifestLink = "https://github.com/hansschenker/rxjs-rku/blob/main/data/source.json";
  const rewriteCardLinks = text => text
    .replaceAll("](README.md)", "](index.md)")
    .replaceAll("](../README.md)", "](../guide/index.md)")
    .replaceAll("](../data/source.json)", "](" + manifestLink + ")");
  for (const id of ids) {
    const { name, slug, file } = cardRoute(id);
    const facet = facets[id];
    if (!facet.title?.trim() || !facet.primaryFamily?.trim()) throw Error("Missing navigation facet: " + id);
    const tick = String.fromCharCode(96);
    if (!Object.hasOwn(cards, file) || !cards[file].includes(tick + id + tick)) throw Error("Missing or mismatched card: " + id);
    expected.add(file);
    pages["cards/" + file] = rewriteCardLinks(cards[file]);
    const family = facet.primaryFamily.split(" — ")[0];
    if (!groups.has(family)) groups.set(family, []);
    groups.get(family).push({ text: facet.title + " · " + name, link: "/cards/" + slug + ".html" });
  }
  if (!Object.hasOwn(cards, "README.md")) throw Error("Missing catalog index");
  const unexpected = Object.keys(cards).filter(file => !expected.has(file));
  if (unexpected.length) throw Error("Unmatched cards: " + unexpected.join(", "));
  pages["cards/index.md"] = rewriteCardLinks(cards["README.md"]);
  pages["guide/index.md"] = readme
    .replaceAll("](cards/README.md)", "](../cards/index.md)")
    .replace(/\]\(cards\/([A-Za-z][A-Za-z0-9-]*\.md)\)/g, "](../cards/$1)")
    .replaceAll("](data/source.json)", "](" + manifestLink + ")");
  const sidebar = [
    { text: "Reactive Knowledge Units", items: [{ text: "Catalog", link: "/cards/" }, { text: "The RKU concept & template", link: "/guide/" }] },
    ...Array.from(groups, ([text, items]) => ({ text, collapsed: false, items }))
  ];
  // Validate internal Markdown destinations; VitePress also checks dead links.
  for (const [path, content] of Object.entries(pages)) {
    for (const match of content.matchAll(/\]\(([^)\s]+)\)/g)) {
      const target = match[1].split("#")[0];
      if (!target || /^(?:https?:|mailto:)/.test(target) || !target.endsWith(".md")) continue;
      const parts = target.startsWith("/") ? [] : path.split("/").slice(0, -1);
      for (const part of target.split("/")) {
        if (part === "..") parts.pop();
        else if (part !== "." && part !== "") parts.push(part);
      }
      if (!Object.hasOwn(pages, parts.join("/"))) throw Error("Broken local link in " + path + ": " + target);
    }
  }
  return { pages, sidebar };
}
