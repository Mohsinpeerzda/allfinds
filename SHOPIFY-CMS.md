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
| `footer_text` | Multi-line text | Footer brand line |

Create child Metaobject definitions with these types and fields:

- `allfinds_category`: `name` (text), `number` (text), `collection` (Collection reference, recommended) or `collection_handle` (text), `image` (image file).
- `allfinds_promo`: `title`, `body`, `button_label` (text), `button_url` (URL), and optional `image` (File, image).
- `allfinds_promise`: `icon`, `title`, `description` (text).
- `allfinds_navigation_link`: `label` (text), `url` (URL).

Set the homepage definition to allow one entry and mark it available to the Storefront API. Mark each child definition available to the Storefront API as well. The Storefront access token needs the `unauthenticated_read_metaobjects` scope. Those are Shopify Admin configuration steps and are intentionally not performed by this code change.

If the entry, a field, or the required access is missing, the storefront uses its built-in ALLFINDS defaults. Product and collection details continue to come from Shopify's Storefront API.

Promotional images are optional. When an `image` field references a Shopify image, the storefront displays it in the campaign layout; when absent, the promotion remains text-led.
