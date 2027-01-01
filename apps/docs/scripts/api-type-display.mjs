const isElement = (node, name) => node.type === 'element' && node.tagName === name;
const textContent = (node) =>
  node.type === 'text' ? node.value : (node.children ?? []).map(textContent).join('');

// Color only text fragments so references retain their link text and destination.
const typeTokens =
  /(?<string>'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")|\b(?<constant>undefined|null|true|false|\d+)\b|\b(?:any|bigint|boolean|keyof|never|number|object|readonly|string|symbol|typeof|unknown|void)\b/gu;

function highlightType(node) {
  if (node.type !== 'text') return node;
  const parts = [];
  let offset = 0;
  for (const match of node.value.matchAll(typeTokens)) {
    if (match.index > offset) {
      parts.push({ type: 'text', value: node.value.slice(offset, match.index) });
    }
    const token = match.groups.string ? 'string' : match.groups.constant ? 'constant' : 'keyword';
    parts.push({
      type: 'element',
      tagName: 'span',
      properties: { className: [`leaf-api-${token}`] },
      children: [{ type: 'text', value: match[0] }],
    });
    offset = match.index + match[0].length;
  }
  if (!offset) return node;
  if (offset < node.value.length) parts.push({ type: 'text', value: node.value.slice(offset) });
  return parts;
}

/** Keep linked type expressions in one code box without changing Markdown or API data. */
export function rehypeApiTypes() {
  return (tree) => {
    const visit = (node) => {
      if (isElement(node, 'table')) {
        const rows = node.children
          .flatMap((child) =>
            isElement(child, 'thead') || isElement(child, 'tbody') ? child.children : [child],
          )
          .filter((child) => isElement(child, 'tr'));
        const headers = rows[0]?.children.filter((child) => isElement(child, 'th')) ?? [];
        const column = headers.findIndex((header) =>
          /^(?:Type|类型)$/u.test(textContent(header).trim()),
        );
        if (column !== -1) {
          if (/^(?:Description|说明)$/u.test(textContent(headers.at(-1)).trim())) {
            node.properties = {
              ...node.properties,
              className: [
                ...new Set([].concat(node.properties?.className ?? [], 'leaf-api-table')),
              ],
            };
          }
          for (const row of rows.slice(1)) {
            const cell = row.children.filter((child) => isElement(child, 'td'))[column];
            if (!cell?.children.some((child) => isElement(child, 'code') || isElement(child, 'a')))
              continue;
            const inline = (child) =>
              child.type === 'text' ||
              isElement(child, 'code') ||
              (isElement(child, 'a') &&
                child.children.every((part) => part.type === 'text' || isElement(part, 'code')));
            if (!cell.children.every(inline)) continue;
            const children = cell.children.flatMap((child) => {
              if (isElement(child, 'code')) return child.children;
              if (isElement(child, 'a'))
                return [
                  {
                    ...child,
                    children: child.children.flatMap((part) =>
                      isElement(part, 'code') ? part.children : [part],
                    ),
                  },
                ];
              return [child];
            });
            cell.children = [
              {
                type: 'element',
                tagName: 'code',
                properties: { className: ['leaf-api-type'] },
                children: children.flatMap(highlightType),
              },
            ];
          }
        }
      }
      for (const child of node.children ?? []) visit(child);
    };
    visit(tree);
  };
}
