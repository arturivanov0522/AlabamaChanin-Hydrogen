export interface Image {
  image: {
    url: string;
    altText?: string;
    width?: number;
    height?: number;
  };
}
/**
 * Represents a field on a metaobject, which may hold
 * references to other metaobjects.
 */
export interface MetaobjectField {
  key: string;
  type: string;
  references?: {
    nodes: MetaobjectNode[];
  } | null;
}

/**
 * Represents a referenced metaobject node returned
 * in the `references.nodes` array.
 */
export interface MetaobjectNode {
  id: string;
  type: string;
  handle: string;
  fields: {
    key: string;
    type: string;
    value: string;
  }[];
}

/**
 * The shape of the data returned by the HomePageSections GraphQL query.
 */
export interface HomePageSectionsData {
  metaobject?: {
    fields: MetaobjectField[];
  } | null;
}

/**
 * Props for the Banner component.
 */
export interface BannerProps {
  media: string;
  title: string;
  text: string;
}

/**
 * Props for the Blockquote component.
 */
export interface BlockquoteProps {
  title: string;
  richtext: RichText;
  small: boolean;
}

/** A block of HTML-rich text from Shopify */
export type RichText = string;

export interface TwoBlockContentProps {
  block1: RichText;
  block1Images?: Image[] | undefined;
  block2: RichText;
  page: string;
  handle: string;
}

export interface GridSimpleItem {
  title: string;
  subtitle: string;
  image: Image;
  url: string;
}
