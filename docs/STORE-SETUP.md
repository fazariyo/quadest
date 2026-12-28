# Store setup

What the theme needs from the Shopify admin. Anything missing stays hidden from customers; the theme editor shows a yellow note where something is waiting.

## Before launch

1. **Shipping.** Standard shipping is $4.95 per order for the United States, the United Kingdom and the 27 EU countries The rates are set on each market in Settings > Markets, not in the general shipping profile. To add a country, add it to an active market whose shipping rate is linked to the store's location; without that link, products show as sold out there.
2. **"Free standard shipping"** is still in the search description of the 5-Blade Prep Scissors. Remove it or create a free rate.
3. **Markets.** In Settings > Markets, add the UK and the EU, turn on local currencies, and set prices per market where you need them. Local currency checkout depends on Shopify Payments being available to your business. The country selector and all prices follow these settings. Shopify adds hreflang tags for markets with their own URLs.
4. **Taxes.** Set up US sales tax and UK/EU VAT in Settings > Taxes and duties, with "include or exclude tax based on your customer's country" if you want VAT-inclusive prices. The theme never calculates tax.
5. **Policies.** Refund, shipping and terms are filled in with generic texts (copies in `docs/policies`). The privacy policy is the one Shopify wrote. Check all four in Settings > Policies, and have the terms and privacy texts reviewed for your business.
6. **Store name, logo and favicon.** The theme shows "QuadHome" (Theme settings > Logo). Shopify emails and checkout still use the store name, "My Store": change it in Settings > General.

## Pages

Pages fill themselves from the address (handle), on the default template. Any handle containing these words works: `about` or `story`, `contact`, `faq`, `shipping` or `delivery`, `return` or `refund`, `track`, `cookie`, `privacy`, `terms`. The header and footer links look for the usual names, such as `about-us` or `shipping-policy`.

To change the text, open the theme editor, go to that page and edit its sections. Or write your own text (300 characters or more) on the page in the admin: it then replaces the ready-made content.

The texts are generic. Check the times and promises in them: 14-day free returns, refunds within 10 business days, 1–3 business days to prepare an order, 5–13 business days for delivery, replies within 1–2 business days.

If you change the times or promises on a page, change them in Settings > Policies too: checkout shows those texts.

## Collections and menu

Rows and links appear once a collection has products: `best-sellers`, `new-arrivals`, `kitchen-essentials`, `home-living`, `bedroom`, `storage`, `everyday-gadgets`. The four photos in the home page banner link to the matching collections too.

The home page shop lists every active product by itself. Its category buttons come from each product's **Type**, so use short, shared types such as Kitchen, Bedroom or Storage. Tag a product `best-seller` for the badge. Install Shopify Search & Discovery for more filters on collection pages.

The 2-pair and 3-pair scissors are **Unlisted**: they are sold through the pack choice on the scissors page and stay out of the shop and search. Do not set them to Draft or delete them, or the pack choice stops working.

## Flour Duster Sieve

The sieve uses the `flour-sieve` product template. Its sets are variants of one product: the option is named **Set** and each value starts with the number of sieves (`2 sieves`). Change prices on the variants; the page works out the price per sieve.

- **Videos:** "See it in action" plays the three built-in sieve videos. To replace one, choose a video in its block in the theme editor.
- **Free shipping:** once Settings > Shipping has a free rate, tick "Say Free standard shipping" in the product section.

## Photos

The seven `quadhome-*` photos in Content > Files are from StockSnap under the CC0 licence (free for commercial use, no credit needed).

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
- **Delivery estimates:** one market per line. Set to `US: Usually arrives in 5–13 business days`.
- **New badge:** number of days after publishing.

Announcement messages are in the header section. Compare-at prices must be prices the product was really sold at. EU rules on price reductions refer to the lowest price in the previous 30 days.

## Marketing

Connect these through their Shopify apps, not theme code, so consent is handled by Shopify: Google & YouTube (GA4, Merchant Center), Facebook & Instagram (Pixel and Conversions API), and Shopify Email or Klaviyo. The footer form tags subscribers `newsletter`. Turn on the cookie banner for the UK and EU in Settings > Customer privacy. For reviews, install a review app and add its block to the "QuadHome reviews" section.
