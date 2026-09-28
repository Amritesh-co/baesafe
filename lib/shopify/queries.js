/**
 * Storefront API documents. Only commerce data is fetched — price, MRP,
 * stock and variant IDs. Copy, claims, specs and imagery stay in
 * data/products.js, so the storefront renders the same either way.
 */

const MONEY = `amount currencyCode`;

export const CATALOGUE_QUERY = /* GraphQL */ `
  query Catalogue {
    products(first: 100) {
      nodes {
        handle
        availableForSale
        variants(first: 50) {
          nodes {
            id
            sku
            availableForSale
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
      totalAmount { ${MONEY} }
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
    }
  }
  ${CART_FIELDS}
`;

export const CART_LINES_ADD = /* GraphQL */ `
  mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart { ...CartFields }
      userErrors { field message }
    }
  }
  ${CART_FIELDS}
`;
