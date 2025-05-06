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
