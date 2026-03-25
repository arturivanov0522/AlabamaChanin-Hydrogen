/** Shopify article tag used to omit posts from blog listings while keeping direct URLs working. */
export function articleHasHiddenTag(
  tags: string[] | null | undefined,
): boolean {
  return (tags ?? []).some((t) => t.toLowerCase() === 'hidden');
}

export function normalizeFields(
  fields: Array<{key: string; value: string; reference?: any}>,
) {
  return fields.reduce(
    (acc, field) => {
      if (field.key === 'media' && field.reference?.image) {
        acc.media = {
          __typename: 'MediaImage',
          image: field.reference.image,
        };
      } else {
        acc[field.key] = field.value;
      }
      return acc;
    },
    {} as {[key: string]: any},
  );
}

export function findFirstLink(node: any): string | null {
  if (Array.isArray(node)) {
    for (const child of node) {
      const url = findFirstLink(child);
      if (url) return url;
    }
  } else if (node && typeof node === 'object') {
    if (node.type === 'link' && typeof node.url === 'string') {
      return node.url;
    }
    if (node.children) {
      return findFirstLink(node.children);
    }
  }
  return null;
}

export function pdpDescriptionToTabs(rawData: string): Record<string, string> {
  // 1. Split on <h3> tags, keeping the delimiters:
  const parts = rawData
    .split(/(<h3>.*?\S*?<\/h3>)/gi)
    .map((s) => s.trim())
    .filter(Boolean); // compact

  // 2. Take only the headings and their immediately following content:
  const tabPairs: Array<[string, string]> = [];
  for (let i = 0; i < parts.length; i++) {
    if (/^<h3>.*<\/h3>$/i.test(parts[i]) && parts[i + 1]) {
      tabPairs.push([parts[i], parts[i + 1]]);
      i++; // skip next since we consumed it
    }
  }

  // 3. Build an object from the pairs:
  const result: Record<string, string> = {};
  tabPairs.forEach(([heading, content]) => {
    // Clean up the heading text as key:
    const key = heading.replace(/<\/?h3>|"|\n/gi, '').trim();
    const contentWithUnderlineLinks = content.replace(/<a\b[^>]*>/gi, (tag) => {
      if (/class\s*=/.test(tag)) {
        return tag.replace(
          /class\s*=\s*(['"])([^'"]*)\1/i,
          (fullMatch, quote, classNames) => {
            const classes = classNames.split(/\s+/).filter(Boolean);
            if (!classes.includes('underline')) {
              classes.push('underline');
            }
            return `class=${quote}${classes.join(' ')}${quote}`;
          },
        );
      }

      return tag.replace(/<a/i, '<a class="underline"');
    });
    result[key] = contentWithUnderlineLinks;
  });

  return result;
}
