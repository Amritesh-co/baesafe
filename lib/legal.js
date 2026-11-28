/**
 * Legal pages content — structured drafts pending formal legal review.
 *
 * IMPORTANT: These are working drafts, not final legal documents. They must be
 * reviewed by a qualified Indian counsel before the site is launched.
 */

import { FREE_SHIPPING_MIN, SHIPPING_FEE } from '@/lib/cartRules';

export const LEGAL_PAGES = [
  {
    slug: 'terms',
    title: 'Terms of Use',
    description:
      'Terms and conditions for browsing and shopping on Baesafe.in.',
    sections: [
      {
        heading: 'Acceptance of terms',
        body: [
          'By accessing or using Baesafe.in, you agree to be bound by these Terms of Use and our Privacy Policy. If you do not agree, please do not use the site.',
          'We may update these terms from time to time. The current version will always be posted here with the effective date noted at the top.',
        ],
      },
      {
        heading: 'Eligibility',
        body: [
          'Baesafe sells intimate wellness products intended for adults only. You must be 18 years of age or older to use this site and place an order.',
          'By creating an account or completing a purchase, you confirm that you are at least 18 years old and that the information you provide is accurate and complete.',
        ],
      },
      {
        heading: 'Products and product information',
        body: [
          'All product descriptions, specifications and prices on Baesafe.in are published in good faith and are subject to availability.',
          'Condoms are natural-rubber-latex medical devices. Read the pack instructions before use. Information on this site is not a substitute for professional medical advice.',
        ],
      },
      {
        heading: 'Orders and payment',
        body: [
          'Prices are in Indian Rupees (₹). Every displayed price is accompanied by “MRP inclusive of all taxes” as required by Indian law.',
          'We reserve the right to refuse or cancel any order that appears fraudulent, suspicious or placed in violation of these terms.',
        ],
      },
      {
        heading: 'Shipping and delivery',
        body: [
          'Shipping is handled through verified logistics partners. Delivery timelines, coverage and packaging practices are described in our Shipping Policy.',
        ],
      },
      {
        heading: 'Returns, refunds and cancellations',
        body: [
          'Because our products are intimate and hygiene-sensitive, they cannot be returned once opened or used. Full details, including exceptions for damaged or incorrect shipments, are in our Refunds & Returns Policy.',
        ],
      },
      {
        heading: 'Intellectual property',
        body: [
          'All content on Baesafe.in — including text, images, logos, packaging designs and product names — is owned by Baesafe Private Limited or its licensors and is protected by Indian and international intellectual property laws.',
          'You may not reproduce, modify, distribute or commercially exploit any content without prior written permission.',
        ],
      },
      {
        heading: 'Disclaimer and limitation of liability',
        body: [
          'Baesafe.in and its products are provided “as is” to the extent permitted by applicable law. We are not liable for indirect, incidental or consequential damages arising from the use of this site or our products.',
          'Our total liability for any claim shall not exceed the amount paid by you for the specific order in question.',
        ],
      },
      {
        heading: 'Governing law and disputes',
        body: [
          'These Terms of Use are governed by the laws of India. Any dispute shall be subject to the exclusive jurisdiction of the courts at Raipur, Chhattisgarh.',
        ],
      },
    ],
  },

  {
    slug: 'privacy',
    title: 'Privacy Policy',
    description:
      'How Baesafe collects, uses and protects your personal information.',
    sections: [
      {
        heading: 'What we collect',
        body: [
          'We collect only the information needed to fulfil your order and communicate with you: name, delivery address, phone number, email address, payment method details (processed by our payment gateway), order history and basic device/browser data.',
        ],
      },
      {
        heading: 'How we use your information',
        body: [
          'Your information is used to process and deliver orders, share tracking updates, prevent fraud, respond to support requests and improve the shopping experience.',
          'We do not use your order data for targeted advertising on third-party platforms.',
        ],
      },
      {
        heading: 'Cookies and tracking',
        body: [
          'We use essential cookies to keep your cart and session working. We do not use advertising cookies or third-party trackers for profiling.',
        ],
      },
      {
        heading: 'How we share information',
        body: [
          'We share personal data only with the parties required to complete your order: payment processors, logistics partners and regulatory or legal authorities when required by law.',
          'We do not sell, rent or trade your personal information.',
        ],
      },
      {
        heading: 'Data security',
        body: [
          'We use reasonable technical and organisational measures to protect your data. Payment information is handled through PCI-DSS-compliant gateways; we do not store complete card details on our servers.',
        ],
      },
      {
        heading: 'Data retention',
        body: [
          'We keep order and account information for as long as required by tax, accounting and consumer-protection laws, after which it is securely deleted or anonymised.',
        ],
      },
      {
        heading: 'Your rights',
        body: [
          'You can request access to, correction of or deletion of your personal data by writing to us at the contact email below. We will respond within the timelines required under Indian law.',
        ],
      },
      {
        heading: 'Updates to this policy',
        body: [
          'We may update this Privacy Policy as our business or the law changes. The latest version will always be available at this URL.',
        ],
      },
    ],
  },

  {
    slug: 'refunds',
    title: 'Refunds & Returns Policy',
    description:
      'Our policy on returns, exchanges and refunds for intimate wellness products.',
    sections: [
      {
        heading: 'Hygiene-first policy',
        body: [
          'Intimate wellness products, including opened or used condoms, cannot be returned or exchanged for hygiene and safety reasons. Please check the product, count and expiry date shown on the pack at the time of delivery.',
        ],
      },
      {
        heading: 'Damaged, defective or incorrect orders',
        body: [
          'If you receive a damaged, leaking, tampered or incorrect product, contact us within 24 hours of delivery with clear photographs and your order ID. We will review the issue and offer a replacement or refund at our discretion.',
        ],
      },
      {
        heading: 'Non-intimate items in kits',
        body: [
          'Accessories in the Honeymoon Kit that are not intimate or personal-use items — such as the scented candle, satin blindfold and wet wipes — may be returned unopened and unused within 7 days of delivery if they are damaged or incorrect.',
        ],
      },
      {
        heading: 'Refund process',
        body: [
          'Approved refunds are processed to the original payment method within 5–10 business days, depending on your bank or payment provider.',
          'Cash-on-delivery refunds are issued to the bank account or UPI ID you provide during the return request.',
        ],
      },
      {
        heading: 'Orders cancelled before dispatch',
        body: [
          'If you cancel an order before it has been handed to our logistics partner, we will issue a full refund automatically.',
        ],
      },
    ],
  },

  {
    slug: 'shipping',
    title: 'Shipping Policy',
    description: 'How Baesafe ships orders across India and what to expect.',
    sections: [
      {
        heading: 'Coverage',
        body: [
          'We currently ship across India through our logistics partners. Some remote locations may be subject to serviceability checks at checkout.',
        ],
      },
      {
        heading: 'Delivery charges',
        body: [
          `Free delivery on orders of ₹${FREE_SHIPPING_MIN} and above. Orders below ₹${FREE_SHIPPING_MIN} have a delivery charge of ₹${SHIPPING_FEE}, shown at checkout before you pay.`,
          'The same charge applies to prepaid and Cash on Delivery orders.',
        ],
      },
      {
        heading: 'Order processing',
        body: [
          'Orders are processed within 1–2 business days (Monday–Saturday, excluding public holidays). Orders placed after cut-off times may be processed the next working day.',
        ],
      },
      {
        heading: 'Delivery timelines',
        body: [
          'Metros and Tier-1 cities: typically 3–7 business days after dispatch.',
          'Tier-2, Tier-3 towns and remote areas: typically 5–10 business days after dispatch.',
          'Actual delivery times depend on the courier partner, weather and local conditions.',
        ],
      },
      {
        heading: 'Discreet packaging',
        body: [
          'Every parcel is shipped in plain outer packaging. The shipping label does not mention the brand name, product name or contents. For full details, see our Discreet Delivery page.',
        ],
      },
      {
        heading: 'Tracking and delivery attempts',
        body: [
          'A tracking number is shared by SMS and email once the order is dispatched.',
          'If delivery fails, the courier will usually attempt re-delivery. After multiple failed attempts, the parcel may be returned to us and the order refunded minus any applicable shipping charges.',
        ],
      },
    ],
  },

  {
    slug: 'grievance',
    title: 'Grievance Redressal',
    description:
      'How to raise a consumer grievance with Baesafe under Indian consumer law.',
    sections: [
      {
        heading: 'Our commitment',
        body: [
          'Baesafe is committed to treating every customer concern fairly and promptly. If you are unhappy with a product, delivery or experience, please follow the process below.',
        ],
      },
      {
        heading: 'How to raise a grievance',
        body: [
          'Submit your complaint in writing, either by email or post, with your order ID, contact details and a clear description of the issue.',
          'Grievances are handled by our Grievance Officer under the Consumer Protection (E-Commerce) Rules, 2020.',
        ],
      },
      {
        heading: 'Timeline',
        body: [
          'We will acknowledge your grievance within 48 hours of receipt.',
          'We aim to resolve grievances within 30 days. If additional time is needed, we will inform you with the reason and expected resolution date.',
        ],
      },
      {
        heading: 'Escalation',
        body: [
          'If you are not satisfied with our resolution, you may escalate the matter to the National Consumer Helpline (1915) or file a complaint with the appropriate Consumer Disputes Redressal Commission under the Consumer Protection Act, 2019.',
        ],
      },
    ],
  },
];

export function getLegalPage(slug) {
  return LEGAL_PAGES.find((page) => page.slug === slug) ?? null;
}
