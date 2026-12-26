# ALLFINDS homepage content in Shopify

The storefront reads one Storefront-visible Metaobject of type `allfinds_homepage`. Its fields are:

| Key | Suggested Shopify field type | Purpose |
| --- | --- | --- |
| `hero_eyebrow` | Single line text | Short label above the hero title |
| `hero_title` | Multi-line text | Hero headline; line breaks are supported in `hero_card_title` |
| `hero_description` | Multi-line text | Supporting copy |
| `hero_button_label` | Single line text | Hero action label |
| `hero_button_url` | URL | Hero action destination |
| `hero_card_title` | Multi-line text | Text on the branded hero card |
| `hero_image` | File (image) | Hero card background image |
| `categories` | List of Metaobject references | Category-card entries below |
| `promotional_banners` | List of Metaobject references | Promotional banner entries below |
| `brand_promises` | List of Metaobject references | Brand-promise entries below |
| `navigation_links` | List of Metaobject references | Header navigation entries below |
| `trending_collection` | Collection reference | Shopify-curated collection used for Trending products |
| `footer_text` | Multi-line text | Footer brand line |

Create child Metaobject definitions with these types and fields:

- `allfinds_category`: `name` (text), `number` (text), `collection` (Collection reference, recommended) or `collection_handle` (text), `image` (image file).
- `allfinds_promo`: `title`, `body`, `button_label` (text), `button_url` (URL), and optional `image` (File, image).
- `allfinds_promise`: `icon`, `title`, `description` (text).
- `allfinds_navigation_link`: `label` (text), `url` (URL).

Set the homepage definition to allow one entry and mark it available to the Storefront API. Mark each child definition available to the Storefront API as well. The Storefront access token needs the `unauthenticated_read_metaobjects` scope. Those are Shopify Admin configuration steps and are intentionally not performed by this code change.

If the entry, a field, or the required access is missing, the storefront uses its built-in ALLFINDS defaults. Product and collection details continue to come from Shopify's Storefront API.

Promotional images are optional. When an `image` field references a Shopify image, the storefront displays it in the campaign layout; when absent, the promotion remains text-led.

Select the Shopify collection curated for Trending in `trending_collection`. Products are shown in the collection's Shopify-configured order; the storefront does not infer popularity or sales rankings. New Arrivals instead uses Shopify's product creation date, newest first.

The shared footer uses the supplied brand tagline rather than `footer_text`; the current CMS value is visibly malformed and should be corrected in Shopify Admin before it is displayed again.

## Customer pages and FAQs

Create Shopify Pages with these exact handles. Their titles, body copy, and SEO fields are read from Shopify:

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

The Storefront API token must include `unauthenticated_read_content` to read Shopify Pages. Pages must be published and available to the Storefront API to supply their content. If a page is missing or content access is unavailable, the route shows a clear support/pending message and remains `noindex`.

Policy pages stay `noindex` and out of the sitemap until their body includes the exact marker `[[ALLFINDS:READY]]` and contains no unresolved `[[PENDING: ...]]` markers. The ready marker is removed from the rendered page. Use visible pending markers to call out facts that still need confirmation; remove them and add the ready marker only after the page is complete and approved. Do not put unverified guarantees, legal details, shipping estimates, or return terms in a ready page.

Shopify Page HTML is rendered through a strict allowlist of common text, heading, list, table, and link elements. Scripts, styles, embedded media, and unsupported attributes are removed. Use normal headings and links in the Shopify page editor rather than inline formatting or scripts.

Create a Storefront-visible Metaobject definition named `allfinds_faq_item` with:

- `question` (single-line text)
- `answer` (multi-line text)
- `sort_order` (number; lower values appear first)

Create and publish one entry per FAQ. The homepage preview and `/pages/faq` use these entries; no sample questions or answers are supplied by the storefront. The Storefront token also needs the existing `unauthenticated_read_metaobjects` scope.

The premium header uses the homepage category references and promotional banners for its Shop mega menu and campaign feature. The top-level navigation labels and route destinations follow the storefront information architecture. The footer's collection links use the homepage category references. The support address displayed by the storefront is `support@allfinds.in`. Contact is an email link only; no contact form, newsletter, tracking lookup, payment-method logos, or social links are configured by this code.
