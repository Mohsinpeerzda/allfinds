# ALLFINDS Shopify Headless CMS

## Verified implementation and Admin state

The storefront reads products, collections, pages, and metaobjects from Shopify's Storefront API. Product and collection data is not duplicated in Next.js. CMS content is cached briefly and tagged for webhook invalidation.

The following live Admin work was completed:

- Added `trending_collection` and the remaining section controls that fit to the existing `allfinds_homepage` definition. Shopify limits a definition to 40 fields; the definition is at that limit.
- Added the Storefront-visible `allfinds_site_settings` definition and one active settings entry. It contains the official tagline, `support@allfinds.in`, 144px/122px desktop/mobile logo widths, enabled header/footer, disabled announcement bar, and the FAQ-preview toggle.
- Added Storefront-visible `allfinds_faq_item` with `question`, `answer`, `category`, `display_order`, and `active`. No FAQ entries were invented.
- Added `active` and `display_order` controls to categories, promotions, promises, and navigation links; added category destination URL, promotional image, and navigation page/new-tab fields.
- Added four active navigation entries (New Arrivals, Trending, The Edit, About) and connected them to the homepage. A duplicate created during setup was deactivated, not deleted.
- Did not change products, collections, pricing, inventory, payment, tax, shipping, domains, or legal page content.

The Storefront API smoke test returned HTTP 200 with no GraphQL errors. It found one homepage entry, one site-settings entry, four categories, one promotional entry, one promise entry, four linked active navigation entries, and no FAQ entries. The existing homepage hero, category images, promotion, and promise were not overwritten. The existing promotion is incomplete and is now hidden until its title, description, CTA label, and destination are all supplied. The malformed legacy `footer_text` is no longer rendered; add approved copy to `footer_brand_description` instead.

## Metaobject definitions

All definitions used by the website must have Storefront API access enabled. Existing entries must be Active to be available through the Storefront API.

### `allfinds_homepage` — singleton

The original definition plus the fields added for this implementation:

| Key | Type | Purpose |
| --- | --- | --- |
| `hero_eyebrow` | Single-line text | Hero label |
| `hero_title` | Multi-line text | Hero heading |
| `hero_description` | Multi-line text | Hero supporting copy |
| `hero_button_label` | Single-line text | Hero CTA label |
| `hero_button_url` | URL | Hero CTA destination |
| `hero_card_title` | Multi-line text | Overlay card title |
| `hero_image` | Image (File) | Main hero image |
| `hero_card_image` | Image (File) | Optional overlay-card image |
| `show_hero` | True or false | Hero visibility |
| `categories` | List of `allfinds_category` | Category cards |
| `show_categories` | True or false | Category section visibility |
| `categories_eyebrow` | Single-line text | Category section label |
| `categories_title` | Single-line text | Category section heading |
| `categories_view_all_label` | Single-line text | Category CTA label |
| `categories_view_all_url` | URL | Category CTA destination |
| `promotional_banners` | List of `allfinds_promo` | Promotions |
| `show_promotions` | True or false | Promotion visibility |
| `brand_promises` | List of `allfinds_promise` | Promise cards |
| `show_promises` | True or false | Promise visibility |
| `promises_eyebrow` | Single-line text | Promise section label |
| `promises_title` | Single-line text | Promise section heading |
| `promises_description` | Multi-line text | Promise section copy |
| `navigation_links` | List of `allfinds_navigation_link` | Header links |
| `trending_collection` | Collection reference | Manually curated Trending collection |
| `show_trending` | True or false | Trending visibility |
| `trending_eyebrow` | Single-line text | Trending label |
| `trending_title` | Single-line text | Trending heading |
| `trending_description` | Multi-line text | Trending copy |
| `trending_products_limit` | Integer | Product count, clamped to 1–12 |
| `trending_view_all_label` | Single-line text | Trending CTA label |
| `trending_view_all_url` | URL | Trending CTA destination |
| `show_new_arrivals` | True or false | New Arrivals visibility |
| `new_arrivals_eyebrow` | Single-line text | New Arrivals label |
| `new_arrivals_title` | Single-line text | New Arrivals heading |
| `new_arrivals_description` | Multi-line text | New Arrivals copy |
| `new_arrivals_products_limit` | Integer | Product count, clamped to 1–12 |
| `new_arrivals_view_all_label` | Single-line text | New Arrivals CTA label |
| `new_arrivals_view_all_url` | URL | New Arrivals CTA destination |
| `show_brand_story` | True or false | Brand-story visibility |
| `footer_text` | Multi-line text | Legacy field; intentionally not rendered |

The remaining Brand Story fields and FAQ preview copy/settings are on `allfinds_site_settings` because the homepage definition reached Shopify's 40-field limit.

### Child definitions

| Definition | Fields |
| --- | --- |
| `allfinds_category` | `name` (text), `number` (text), `collection` (Collection reference), `image` (Image/File), `active` (boolean), `display_order` (integer), `destination_url` (URL) |
| `allfinds_promo` | `title` (text), `body` (multi-line text), `button_label` (text), `button_url` (URL), `image` (Image/File), `active` (boolean), `display_order` (integer) |
| `allfinds_promise` | `icon` (text), `title` (text), `description` (multi-line text), `active` (boolean), `display_order` (integer) |
| `allfinds_navigation_link` | `label` (text), `url` (URL), `active` (boolean), `display_order` (integer), `page` (Page reference), `open_in_new_tab` (boolean) |
| `allfinds_faq_item` | `question` (text), `answer` (multi-line text), `category` (text), `display_order` (integer), `active` (boolean) |

Each child reference is sorted by `display_order` (original reference order is the fallback). Entries with `active = false` are omitted. Blank `active` values remain enabled for compatibility with existing entries.

### `allfinds_site_settings` — singleton

One active entry exists. Use it for site-wide settings and overflow homepage content:

| Keys | Shopify field types |
| --- | --- |
| `announcement_enabled`, `show_header_navigation`, `show_footer`, `show_faq_preview` | True or false |
| `announcement_text`, `footer_tagline`, `support_email`, `copyright_text`, `metadata_title`, `brand_story_heading`, `brand_story_button_label`, `faq_eyebrow`, `faq_title`, `faq_view_all_label` | Single-line text |
| `announcement_background_color`, `announcement_text_color` | Single-line text containing a hex color |
| `announcement_url`, `brand_story_button_url`, `faq_view_all_url` | URL |
| `header_logo`, `brand_story_image` | Image (File) |
| `logo_width_desktop`, `logo_width_mobile` | Integer |
| `footer_brand_description`, `metadata_description`, `brand_story_description` | Multi-line text |
| `footer_shop_links`, `footer_care_links`, `footer_about_links`, `footer_social_links` | List of `allfinds_navigation_link` references |

Logo widths, colors, email addresses, and URLs are validated before rendering. The newsletter is not displayed because no genuine subscription integration is configured.

## Shopify Admin workflows

### Homepage and site settings

1. Open **Content → Metaobjects**.
2. Choose **ALLFINDS Homepage**, then open the existing `lets go` entry.
3. Edit hero text/images, section visibility, section headings/copy/limits, collection selection, and the reference lists. Save.
4. Choose **ALLFINDS Site Settings** and edit its existing active entry for the announcement, logo, footer, metadata, Brand Story, and FAQ-preview fields. Save.
5. Use Shopify Files for images, and select an image reference in the corresponding field. Missing optional images are handled without broken-image URLs.

### Categories, promotions, promises, and navigation

1. Under **Content → Metaobjects**, select the relevant definition and create or edit an entry.
2. Set `active` and `display_order`; populate the image/description/CTA fields needed by that entry.
3. Add the entry to the corresponding homepage list (`categories`, `promotional_banners`, `brand_promises`, or `navigation_links`) or to the applicable footer list in Site Settings.
4. For a navigation link, prefer a Shopify `page` reference for Shopify Pages. Otherwise provide a valid HTTPS URL. Use `open_in_new_tab` only when intended.
5. Save the entry and the list on the parent entry. An unlinked entry does not appear on the site.

Promotions require a title, description, CTA label, and valid destination before they are shown. Trending uses the selected collection's Shopify order; it does not claim fabricated popularity. New Arrivals uses actual Shopify product creation dates, newest first.

### Product and collection changes

- Add/edit products at **Products → Add product** or open an existing product. Maintain images, descriptions, prices, variants, inventory, SKU, shipping details, SEO fields, and publication to the **Allfinds Headless** sales channel in Shopify.
- Manage collections at **Products → Collections**. Set product membership/order, collection descriptions/images, SEO, and publication/availability as required.
- The storefront reads products and collections directly from Shopify; do not create matching product arrays in the website source.

### Pages, customer care, and FAQs

Use **Content → Pages** for longer customer-care content. The existing storefront maps these handles:

| Handle | Page |
| --- | --- |
| `about` | About ALLFINDS |
| `contact` | Contact |
| `faq` | Frequently asked questions |
| `shipping-policy` | Shipping information |
| `returns-refunds` | Returns & refunds |
| `track-order` | Order tracking |
| `privacy-policy` | Privacy policy |
| `terms-and-conditions` | Terms & conditions |

Pages must be published and readable by the Storefront API. Legal/policy pages remain `noindex` and excluded from the sitemap until the body contains `[[ALLFINDS:READY]]` and no unresolved `[[PENDING: ...]]` markers. The ready marker is removed from the rendered page. Do not publish placeholders or unapproved legal claims.

To add an FAQ, create an `allfinds_faq_item` entry, fill the question, answer, category, and order, set it Active, then save. No FAQ content currently exists; the storefront hides the preview until entries are supplied. The FAQ page also uses the active Shopify FAQ entries.

### Client operation checklist

| Client task | Admin location |
| --- | --- |
| Add a product or change its price/images | **Products → Add product** / open product |
| Add product to a collection | Product editor or **Products → Collections** |
| Curate Trending | Add products to a Shopify collection, then select it in the homepage `trending_collection` field |
| Change New Arrivals presentation | Homepage entry: heading, copy, limit, CTA; ordering remains date-based |
| Replace the hero image or copy | **Content → Metaobjects → ALLFINDS Homepage → lets go** |
| Change announcement, logo, or footer | **Content → Metaobjects → ALLFINDS Site Settings** |
| Change navigation | Create/edit navigation-link entries, then update homepage or footer reference lists |
| Add a promotion or promise | Create/edit child entry, set Active/order, and link it from homepage |
| Add an FAQ | Create an `allfinds_faq_item` entry and set Active/order |
| Update customer-care content | **Content → Pages**, preserving the expected handles |

## Content synchronization

`getHomepageContent`, `getSiteSettings`, page/FAQ reads, and catalog reads use Next.js cache tags. The signed webhook route is `POST /api/shopify/revalidate`; it verifies `X-Shopify-Hmac-Sha256` against the raw body, checks `X-Shopify-Shop-Domain`, and revalidates only allowlisted Shopify topics.

To get near-immediate updates after deployment:

1. Set `SHOPIFY_WEBHOOK_SECRET` in the local/Vercel environment to the secret used for Shopify webhooks. Do not expose it in source code.
2. In Shopify Admin, create HTTPS webhooks to `https://allfinds.vercel.app/api/shopify/revalidate` for the relevant product, collection, page, metaobject, and file create/update/delete topics.
3. Send a test webhook and confirm a successful response. Requests without valid signature/shop headers are rejected.

Without webhook configuration, cached CMS reads expire on the short Next.js cache lifetime; updates are not guaranteed to appear immediately. The endpoint code is implemented, but the secret and webhook subscriptions have not been configured or live-tested.

## Known pending work and test boundaries

- No FAQ entries exist; no FAQ answers were fabricated.
- Navigation is configured, but footer link lists, logo image, announcement content, Brand Story content, and FAQ copy remain optional client-managed fields.
- The existing promotional entry is incomplete; it stays hidden until completed in Shopify.
- The existing legacy homepage `footer_text` is malformed and is not rendered. Supply approved brand description in Site Settings instead.
- Customer-care/legal Pages remain Shopify-managed; no unfinished legal content was written or published.
- No newsletter provider is configured, so no nonfunctional signup form is shown.
- Webhook environment configuration and Shopify subscriptions remain an Admin/deployment step.
- No Shopify product, collection, payment, tax, shipping, domain, or legal configuration was changed.

### Premium campaign (optional fields)

The premium hero opens with the approved campaign artwork and copy, then offers the existing Shopify-managed hero as the second slide. The existing `show_hero` setting controls both. To let the client replace the opening campaign without code, optionally add these storefront-readable fields to `allfinds_homepage`: `campaign_title` (single-line text), `campaign_description` (multi-line text), `campaign_button_label` (single-line text), `campaign_button_url` (URL), and `campaign_image` (image file reference). Unset values retain the approved design. Existing fields, CMS images and category links are retained. The on-site wordmark uses the new typographic brand treatment rather than the legacy header-logo file; the file is not deleted.
