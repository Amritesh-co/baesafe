/**
 * Storefront API documents.
 *
 * The catalogue query fetches commerce data (price, MRP, stock, variant
 * IDs) for every product, plus the copy and media needed to build a page
 * for products that exist only in Shopify. Products that also exist in
 * data/products.js keep their local copy, claims, specs and imagery — the
 * extra fields are only used for Shopify-only products.
 *
 * The Storefront API only returns products published to the storefront's
 * sales channel, so draft/archived products never come back. `publishedAt`
 * and `availableForSale` are the status fields it exposes.
 */

const MONEY = `amount currencyCode`;
const IMAGE = `url altText width height`;

/** Storefront API page-size limit is 250; 100 keeps responses small. */
export const CATALOGUE_PAGE_SIZE = 100;

export const CATALOGUE_QUERY = /* GraphQL */ `
  query Catalogue($first: Int!, $after: String) {
    products(first: $first, after: $after) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        id
        handle
        title
        description
        descriptionHtml
        productType
        vendor
        tags
        publishedAt
        updatedAt
        availableForSale
        featuredImage { ${IMAGE} }
        images(first: 10) {
          nodes { ${IMAGE} }
        }
        options {
          name
          optionValues { name }
        }
        variants(first: 50) {
          nodes {
            id
            sku
            title
            availableForSale
            selectedOptions { name value }
            image { ${IMAGE} }
            price { ${MONEY} }
            compareAtPrice { ${MONEY} }
          }
        }
      }
    }
  }
`;

const CART_FIELDS = /* GraphQL */ `
  fragment CartFields on Cart {
    id
    checkoutUrl
    totalQuantity
    cost {
      subtotalAmount { ${MONEY} }
      totalAmount { ${MONEY} }
    }
    lines(first: 50) {
      nodes {
        id
        quantity
        cost { totalAmount { ${MONEY} } }
        merchandise {
          ... on ProductVariant {
            id
            sku
            title
            availableForSale
            price { ${MONEY} }
            compareAtPrice { ${MONEY} }
            image { ${IMAGE} }
            product { handle title }
          }
        }
      }
    }
  }
`;

export const CART_QUERY = /* GraphQL */ `
  query Cart($cartId: ID!) {
    cart(id: $cartId) { ...CartFields }
  }
  ${CART_FIELDS}
`;

export const CART_CREATE = /* GraphQL */ `
  mutation CartCreate($lines: [CartLineInput!]) {
    cartCreate(input: { lines: $lines }) {
      cart { ...CartFields }
      userErrors { field message }
      warnings { code message }
    }
  }
  ${CART_FIELDS}
`;

export const CART_LINES_ADD = /* GraphQL */ `
  mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart { ...CartFields }
      userErrors { field message }
      warnings { code message }
    }
  }
  ${CART_FIELDS}
`;

export const CART_LINES_UPDATE = /* GraphQL */ `
  mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) {
      cart { ...CartFields }
      userErrors { field message }
      warnings { code message }
    }
  }
  ${CART_FIELDS}
`;

export const CART_LINES_REMOVE = /* GraphQL */ `
  mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
      cart { ...CartFields }
      userErrors { field message }
      warnings { code message }
    }
  }
  ${CART_FIELDS}
`;
