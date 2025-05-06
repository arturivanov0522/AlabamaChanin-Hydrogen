export const DYNAMIC_PAGE_SECTIONS_QUERY = `#graphql
fragment MediaFields on Media {
  ... on MediaImage {
    __typename
    image {
      url
      altText
      width
      height
    }
  }
  ... on Video {
    __typename
    sources {
      mimeType
      url
    }
  }
}

query DynamicPageSections(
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
    }
  }
}
` as const;

export const PAGE_WITH_SECTIONS_QUERY = `#graphql
fragment MediaFields on Media {
  ... on MediaImage {
    __typename
    image {
      url
      altText
      width
      height
    }
  }
  ... on Video {
    __typename
    sources {
      mimeType
      url
    }
  }
}

query PageWithSections(
  $handle: String!,
  $country: CountryCode,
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
    }
  }
}
` as const;
