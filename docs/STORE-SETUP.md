# Store setup

What the theme needs from the Shopify admin. Anything missing stays hidden from customers; the theme editor shows a yellow note where something is waiting.

## Before launch

1. **Shipping.** On 27 December 2026 the only shipping zone was the United States, with one flat rate of PKR 4,619, named "معیاری". Rename that rate in English, check its amount, and add zones for the UK and the EU countries you serve. Until then customers there cannot check out.
2. **"Free standard shipping"** is still in the search description of the 5-Blade Prep Scissors. Remove it or create a free rate.
3. **Markets.** In Settings > Markets, add the UK and the EU, turn on local currencies, and set prices per market where you need them. Local currency checkout depends on Shopify Payments being available to your business. The country selector and all prices follow these settings. Shopify adds hreflang tags for markets with their own URLs.
4. **Taxes.** Set up US sales tax and UK/EU VAT in Settings > Taxes and duties, with "include or exclude tax based on your customer's country" if you want VAT-inclusive prices. The theme never calculates tax.
5. **Policies.** Fill in refund, shipping, privacy and terms in Settings > Policies. They appear in the footer, on the product page and at checkout. The scissors page promises "a free return within 14 days": make sure your refund policy says the same.
6. **Store name, logo and favicon.** The store is still called "My Store".

## Pages

Create these in Online Store > Pages. The handle must match for links to appear.

| Title | Handle | Theme template |
| --- | --- | --- |
| Our story | `about` | about |
| Contact us | `contact` | contact |
| FAQs | `faq` | faq |
| Shipping | `shipping` | shipping |
| Returns and refunds | `returns` | returns |
| Track your order | `track-order` | track-order |
| Cookie policy | `cookie-policy` | Default page |

Leave the page body empty unless you want an introduction. Unanswered topics are marked in the theme editor.

## Collections and menu

These rows and links appear as soon as the collection has products: `best-sellers`, `new-arrivals`, `kitchen-essentials`, `home-living`, `everyday-gadgets`. Add them to the main menu in Content > Menus. Tag a product `best-seller` for the badge. Install Shopify Search & Discovery for filters and complementary products.

## Product information

Create the product fields once:

```
shopify store execute --store uythu0-ha.myshopify.com --allow-mutations --query-file docs/product-metafields.graphql
```

Then fill them in on each product. Empty fields are hidden.

- **Specifications:** one entry per line, `Material: Stainless steel`
- **FAQs:** one entry per line, `Can it go in the dishwasher? | Answer`
- **Multi-packs:** the multi-pack products to offer. Set **Pack quantity** on each pack to show the saving.

Product photos already in the store show size 19.5 × 7.5 cm, weight about 142 g, a cleaning comb and a blade cover. Confirm the comb and cover are in the box before adding them to "What's included".

## Promotions

Theme settings > Promotions and delivery:

- **Free shipping progress bar:** `US:50, GBP:40, EUR:45`. Use only amounts that match a free rate. These are examples.
- **Delivery estimates:** `US: Arrives in 5–13 business days`, one market per line.
- **New badge:** number of days after publishing.

Announcement messages are in the header section. Compare-at prices must be prices the product was really sold at. EU rules on price reductions refer to the lowest price in the previous 30 days.

## Marketing

Connect these through their Shopify apps, not theme code, so consent is handled by Shopify: Google & YouTube (GA4, Merchant Center), Facebook & Instagram (Pixel and Conversions API), and Shopify Email or Klaviyo. The footer form tags subscribers `newsletter`. Turn on the cookie banner for the UK and EU in Settings > Customer privacy. For reviews, install a review app and add its block to the "Kitchenet reviews" section.
