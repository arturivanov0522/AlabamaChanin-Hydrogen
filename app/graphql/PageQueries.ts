// # TODO: check the right query for images

import {MEDIA_FIELDS} from '~/lib/fragments';

export const HOME_PAGE_SECTIONS_QUERY = (maxWidth: number) => `#graphql
${MEDIA_FIELDS(maxWidth)}

query HomePageSections(
  $metaobjectType: String!
  $handle: String!
  $country: CountryCode
  $language: LanguageCode
) @inContext(country: $country, language: $language) {
  metaobject(handle: { type: $metaobjectType, handle: $handle }) {
    id
    handle
    type
    fields {
      key
      type
      value
      reference {
        ...MediaFields
        ... on Product {
          id
          handle
          title
          descriptionHtml
          featuredImage {
            id
            altText
            url(transform: {maxWidth: ${maxWidth}})
            width
            height
          }
        }
      }
      references(first: 10) {
        nodes {
          ... on Metaobject {
            id
            type
            handle
            fields {
              key
              type
              value
              reference {
                ...MediaFields
                ... on Product {
                  id
                  handle
                  title
                  descriptionHtml
                  featuredImage {
                    id
                    altText
                    url(transform: {maxWidth: ${maxWidth}})
                    width
                    height
                  }
                }
              }
              references(first: 10) {
                nodes {
                  ... on Metaobject {
                    id
                    type
                    handle
                    fields {
                      key
                      type
                      value
                      reference {
                        ...MediaFields
                        ... on Product {
                          id
                          handle
                          title
                          descriptionHtml
                          featuredImage {
                            id
                            altText
                            url(transform: {maxWidth: ${maxWidth}})
                            width
                            height
                          }
                        }
                      }
                      references(first: 10) {
                        nodes {
                          ... on Metaobject {
                            id
                            type
                            handle
                            fields {
                              key
                              type
                              value
                              reference {
                                ...MediaFields
                                ... on Product {
                                  id
                                  handle
                                  title
                                  descriptionHtml
                                  featuredImage {
                                    id
                                    altText
                                    url(transform: {maxWidth: ${maxWidth}})
                                    width
                                    height
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
          ... on MediaImage {
            ...MediaFields
          }
          ... on Video {
            ...MediaFields
          }
        }
      }
    }
  }
}
`;

export const PAGE_WITH_SECTIONS_QUERY = (maxWidth: number) => `#graphql
${MEDIA_FIELDS(maxWidth)}

query PageWithSections(
  $handle: String!
  $country: CountryCode
  $language: LanguageCode
) @inContext(country: $country, language: $language) {
  page(handle: $handle) {
    id
    title
    body
    metafield(namespace: "custom", key: "page_sections") {
      references(first: 10) {
        nodes {
          ... on Metaobject {
            id
            type
            handle
            fields {
              key
              type
              value
              reference {
                ...MediaFields
                ... on Product {
                  id
                  handle
                  title
                  descriptionHtml
                  availableForSale
                  featuredImage {
                    id
                    altText
                    url(transform: {maxWidth: ${maxWidth}})
                    width
                    height
                  }
                  images(first: 10) {
                    nodes {
                      id
                      altText
                      url(transform: {maxWidth: ${maxWidth}})
                      width
                      height
                    }
                  }
                  options {
                    name
                    optionValues {
                      name
                    }
                  }
                  priceRange {
                    minVariantPrice {
                      amount
                      currencyCode
                    }
                    maxVariantPrice {
                      amount
                      currencyCode
                    }
                  }
                  preorder: metafield(namespace: "custom", key: "preorder") {
                    value
                  }
                  externalLink: metafield(
                    namespace: "custom_fields"
                    key: "external_shopping_link"
                  ) {
                    value
                  }
                }
              }
              references(first: 10) {
                nodes {
                  ... on Product {
                    id
                    handle
                    title
                    descriptionHtml
                    availableForSale
                    featuredImage {
                      id
                      altText
                      url(transform: {maxWidth: ${maxWidth}})
                      width
                      height
                    }
                    images(first: 10) {
                      nodes {
                        id
                        altText
                        url(transform: {maxWidth: ${maxWidth}})
                        width
                        height
                      }
                    }
                    options {
                      name
                      optionValues {
                        name
                      }
                    }
                    priceRange {
                      minVariantPrice {
                        amount
                        currencyCode
                      }
                      maxVariantPrice {
                        amount
                        currencyCode
                      }
                    }
                    preorder: metafield(namespace: "custom", key: "preorder") {
                      value
                    }
                    externalLink: metafield(
                      namespace: "custom_fields"
                      key: "external_shopping_link"
                    ) {
                      value
                    }
                  }
                  ... on Metaobject {
                    id
                    type
                    handle
                    fields {
                      key
                      type
                      value
                      reference {
                        ...MediaFields
                        ... on Product {
                          id
                          handle
                          title
                          descriptionHtml
                          featuredImage {
                            id
                            altText
                            url(transform: {maxWidth: ${maxWidth}})
                            width
                            height
                          }
                  priceRange {
                    minVariantPrice {
                      amount
                      currencyCode
                    }
                    maxVariantPrice {
                      amount
                      currencyCode
                    }
                  }
                  preorder: metafield(namespace: "custom", key: "preorder") {
                    value
                  }
                  externalLink: metafield(
                    namespace: "custom_fields"
                    key: "external_shopping_link"
                  ) {
                    value
                  }
                }
              }
                      references(first: 10) {
                        nodes {
                          ... on Product {
                            id
                            handle
                            title
                            descriptionHtml
                            availableForSale
                            featuredImage {
                              id
                              altText
                              url(transform: {maxWidth: ${maxWidth}})
                              width
                              height
                            }
                            images(first: 10) {
                              nodes {
                                id
                                altText
                                url(transform: {maxWidth: ${maxWidth}})
                                width
                                height
                              }
                            }
                            options {
                              name
                              optionValues {
                                name
                              }
                            }
                            priceRange {
                              minVariantPrice {
                                amount
                                currencyCode
                              }
                              maxVariantPrice {
                                amount
                                currencyCode
                              }
                            }
                            preorder: metafield(namespace: "custom", key: "preorder") {
                              value
                            }
                          }
                          ... on Metaobject {
                            id
                            type
                            handle
                            fields {
                              key
                              type
                              value
                              reference {
                                ...MediaFields
                                ... on Product {
                                  id
                                  handle
                                  title
                                  descriptionHtml
                                  featuredImage {
                                    id
                                    altText
                                    url(transform: {maxWidth: ${maxWidth}})
                                    width
                                    height
                                  }
                                  priceRange {
                                    minVariantPrice {
                                      amount
                                      currencyCode
                                    }
                                    maxVariantPrice {
                                      amount
                                      currencyCode
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                  ... on MediaImage {
                    ...MediaFields
                  }
                  ... on Video {
                    ...MediaFields
                  }
                }
              }
            }
          }
        }
      }
    }
  }
}
`;

export const LOOKBOOK_PAGE_QUERY = (maxWidth: number) => `#graphql
${MEDIA_FIELDS(maxWidth)}

query LookbookPage(
  $handle: String!
  $country: CountryCode
  $language: LanguageCode
) @inContext(country: $country, language: $language) {
  page(handle: $handle) {
    id
    title
    body
    metafield(namespace: "custom", key: "lookbook") {
      references(first: 10) {
        nodes {
          ... on Metaobject {
            id
            type
            handle
            fields {
              key
              type
              value
              reference {
                ...MediaFields
              }
              references(first: 6) {
                nodes {
                  ...MediaFields
                }
              }
            }
          }
        }
      }
    }
  }
}
`;
