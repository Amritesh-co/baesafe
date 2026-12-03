/**
 * Shopify-hosted customer account (profile, addresses). The site's own
 * /account page shows orders via the Customer Account API and links here
 * for profile/address editing. Settings → Customer accounts → URL.
 */
export const ACCOUNT_URL =
  process.env.NEXT_PUBLIC_SHOPIFY_ACCOUNT_URL || 'https://shopify.com/79216083084/account';
