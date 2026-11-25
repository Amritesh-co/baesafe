/**
 * Storefront API queries for editable site content: metaobjects
 * (banners, FAQs, reviews, home videos, founders note) and the "blogs"
 * blog. Each metaobject type in Shopify admin must have Storefront
 * access turned on, or these return empty lists.
 */

const FIELD_FRAGMENT = /* GraphQL */ `
  fragment ContentField on MetaobjectField {
    key
    value
    reference {
      ... on MediaImage {
        image {
          url
          altText
          width
          height
        }
      }
      ... on Video {
        sources {
          url
          mimeType
        }
        previewImage {
          url
        }
      }
    }
  }
`;

/** All entries of one metaobject type. Pass `type` as a variable. */
export const METAOBJECTS_QUERY = /* GraphQL */ `
  query Metaobjects($type: String!, $first: Int = 100) {
    metaobjects(type: $type, first: $first) {
      nodes {
        id
        handle
        fields {
          ...ContentField
        }
      }
    }
  }
  ${FIELD_FRAGMENT}
`;

const ARTICLE_FIELDS = /* GraphQL */ `
  fragment ArticleFields on Article {
    id
    title
    handle
    excerpt
    publishedAt
    image {
      url
      altText
      width
      height
    }
    authorV2 {
      name
    }
    seo {
      title
      description
    }
  }
`;

export const BLOG_POSTS_QUERY = /* GraphQL */ `
  query BlogPosts($blog: String!, $first: Int = 50) {
    blog(handle: $blog) {
      articles(first: $first, sortKey: PUBLISHED_AT, reverse: true) {
        nodes {
          ...ArticleFields
        }
      }
    }
  }
  ${ARTICLE_FIELDS}
`;

export const BLOG_POST_QUERY = /* GraphQL */ `
  query BlogPost($blog: String!, $handle: String!) {
    blog(handle: $blog) {
      articleByHandle(handle: $handle) {
        ...ArticleFields
        contentHtml
      }
    }
  }
  ${ARTICLE_FIELDS}
`;
