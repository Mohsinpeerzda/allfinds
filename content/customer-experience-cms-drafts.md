# ALLFINDS customer experience — Shopify CMS drafts

This is a one-time publishing handoff, not runtime content. Shopify Pages and FAQ metaobjects remain the site's source of truth. Paste each page body into the matching Shopify Page, and create FAQ items as `allfinds_faq_item` metaobjects with `question`, `answer`, `category`, and `sort_order` fields.

The app only displays a Shopify Page body after its body contains `[[ALLFINDS:READY]]`. The privacy and terms drafts contain a `[[PENDING:...]]` marker and must remain unready and `noindex` until the legal identity, address, governing jurisdiction, and legal review are complete. Remove the pending marker and add the ready marker only after approval. Do not paste this document's administrator checklist into a customer-facing page.

## 1. Contact

**Shopify handle:** `contact`
**Page title:** We're here to help.

The contact form is rendered by the app below this CMS copy. Do not add a second form in Shopify.

```html
<p>At ALLFINDS, every customer matters. Whether you have a question about a product, need help with an order or simply want to know more about us, we're always happy to hear from you.</p>
<h2>How we can help</h2>
<ul>
  <li>Questions about an order</li>
  <li>Shipping and delivery assistance</li>
  <li>Returns and refunds</li>
  <li>Product questions</li>
  <li>General enquiries</li>
</ul>
<p>If you prefer email, write to <a href="mailto:support@allfinds.in">support@allfinds.in</a>. Including your order number, when relevant, helps us understand your enquiry.</p>
[[ALLFINDS:READY]]
```

## 2. Frequently asked questions

**Shopify handle:** `faq`
**Page title:** Frequently asked questions.

Add FAQ entries as `allfinds_faq_item` metaobjects. Set each entry's `question`, `answer`, `category`, and numeric `sort_order`. Use the category names below so the page navigation groups them consistently.

### Orders & Payments

**How do I place an order?**
Choose an available item, add it to your bag, and continue to Shopify checkout. Review the order details, delivery options, and total shown there before placing your order.

**Can I modify or cancel my order?**
Contact us as soon as possible with your order number. We cannot promise a change or cancellation once an order has entered fulfilment; our team will confirm what is possible.

**How will I receive order confirmation?**
Shopify sends order information to the email address entered at checkout. Check your spam or promotions folder if it is not in your inbox, then contact us if you still need help.

**What payment methods are accepted?**
Available payment methods are shown at Shopify checkout and may vary by location. The options shown there are the current options for your order.

### Shipping & Delivery

**Where does ALLFINDS ship?**
International shipping is intended. Destinations and delivery options available for your address are shown during checkout. If your destination is not offered, contact us before ordering.

**Where are orders fulfilled from?**
ALLFINDS fulfilment originates in the United States. The fulfilment partner and dispatch details may vary by item.

**How long will delivery take?**
Delivery estimates are not fixed in this FAQ. Review any estimate shown for your address at checkout and in your order updates; contact us if you need help interpreting it.

**How can I track my order?**
Check your order confirmation and later dispatch emails. Tracking details are shared by the fulfilment partner when available. If you need help, email us with your order number and checkout email address.

### Returns & Refunds

**How do I request a return?**
Email us before sending an item back. We will review the order and confirm whether a return can be accepted and what to do next.

**Who pays for return shipping?**
Return-shipping arrangements are considered case by case and will be confirmed by our team before you send anything.

**When will I receive a refund?**
If a refund is approved, we will confirm the next steps. The time for funds to appear can depend on the original payment method and provider.

**What if my product arrives damaged?**
Contact us with your order number and a short description of the issue. If possible, include clear photos of the item and packaging so we can review the case.

### Products & Shopping

**Are displayed products available?**
Availability can change. Check the product page and the information shown during checkout before placing an order.

**Can product appearance vary?**
Product images and descriptions are provided to help you choose. Screen settings, lighting, or product variations can affect how an item appears; review the product details before ordering.

**Can I ask questions before purchasing?**
Yes. Email support@allfinds.in with the product name or link and your question.

### Customer Support

**How can I contact ALLFINDS?**
Use the contact form on the Contact page or email support@allfinds.in.

**What information should I include in an enquiry?**
Include your name, checkout email address, and order number when your question relates to an order. Never send full payment-card details.

**Shopify Page body:**

```html
<p>Good questions deserve clear answers. Find helpful information about shopping, orders, products, shipping and customer support at ALLFINDS.</p>
[[ALLFINDS:READY]]
```

## 3. Shipping & delivery

**Shopify handle:** `shipping-policy`
**Page title:** Shipping & delivery.
**Supporting line:** Good finds are worth the wait.

```html
<p><strong>Good finds are worth the wait.</strong> We want you to know what to expect before you place an order. Delivery options, charges, and estimates can depend on your address and the items in your bag.</p>
<h2>Where we ship</h2>
<p>International shipping is intended. The destinations currently available for your order are shown at checkout. If your country or address is not available there, please contact us before ordering.</p>
<h2>Fulfilment origin</h2>
<p>Orders are fulfilled from the United States. The fulfilment partner and dispatch arrangements may vary by product.</p>
<h2>Order processing</h2>
<p>We do not publish a fixed processing-time guarantee. Follow the order confirmation and any later updates sent to the email address used at checkout.</p>
<h2>Delivery estimates</h2>
<p>Any delivery estimate available for your address is presented during checkout before you place the order. Delivery times are not guaranteed here and may vary by destination and item.</p>
<h2>Shipping charges</h2>
<p>Shipping charges available for your order are presented during checkout before you place the order. We do not promise free shipping unless it is expressly shown for your order at checkout.</p>
<h2>Order tracking</h2>
<p>When dispatch and tracking details are available, they are shared by the fulfilment partner. Check your order emails for the latest information. If an update has not arrived, contact us with your order number and checkout email address.</p>
<h2>Customs, duties and import taxes</h2>
<p>International orders may be subject to import requirements, duties, or taxes set by the destination. These rules vary by location. Review any charges disclosed at checkout and check local requirements before ordering. If you are unsure how charges apply to your order, contact us before purchase.</p>
<h2>Delays</h2>
<p>Delivery can be affected by fulfilment, transport, customs, weather, or other circumstances outside our control. If an order appears delayed, check its latest dispatch information and contact us for assistance.</p>
<h2>Damaged or incorrect deliveries</h2>
<p>If an item arrives damaged or is not what you ordered, contact us with your order number and a description of the issue. Photos of the item and packaging can help us review your enquiry.</p>
<h2>Questions</h2>
<p>For shipping assistance, email <a href="mailto:support@allfinds.in">support@allfinds.in</a>.</p>
[[ALLFINDS:READY]]
```

## 4. Returns & refunds

**Shopify handle:** `returns-refunds`
**Page title:** Returns & refunds.
**Supporting line:** Your experience matters to us.

```html
<p><strong>Your experience matters to us.</strong> Contact us before sending an item back so we can review your order and confirm the available next steps.</p>
<h2>Requesting a return</h2>
<p>Email <a href="mailto:support@allfinds.in">support@allfinds.in</a> with your order number, checkout email address, the item you are contacting us about, and the reason for your request. Please wait for our response before shipping anything back.</p>
<h2>Return eligibility</h2>
<p>Our team will review each request and confirm whether the item is eligible for return. This information does not limit any rights that cannot legally be excluded in your location.</p>
<h2>Return window</h2>
<p>A standard return window has not been confirmed. Contact us as soon as possible after identifying an issue so we can review your request and explain the applicable terms.</p>
<h2>Return shipping</h2>
<p>Return-shipping arrangements are considered case by case. We will confirm the return method and any applicable shipping responsibility before you send an item.</p>
<h2>Refunds</h2>
<p>If a refund is approved, we will explain the next steps. The time for funds to appear can depend on the original payment method and payment provider; no fixed processing time is promised here.</p>
<h2>Damaged, defective or incorrect items</h2>
<p>Contact us as soon as you can with your order number and a description of the issue. Include clear photos of the item and packaging if available. We will review the details and respond with the next steps.</p>
<h2>Order cancellations</h2>
<p>If you need to request a cancellation or change, contact us promptly. We cannot guarantee an order can be changed or cancelled after fulfilment has begun.</p>
<h2>International returns</h2>
<p>International return arrangements may involve additional delivery or customs requirements. Contact us before shipping an item so we can confirm the process for your location.</p>
<h2>Questions</h2>
<p>For help with a return or refund, email <a href="mailto:support@allfinds.in">support@allfinds.in</a>.</p>
[[ALLFINDS:READY]]
```

## 5. Track an order

**Shopify handle:** `track-order`
**Page title:** Your order, your way.
**Supporting line:** Keep up with your latest ALLFINDS discovery.

The app provides a tracking-assistance panel when no Shopify fulfilment-tracking integration is available. Do not add a tracking form or imply a live tracking lookup.

```html
<p>Keep up with your latest ALLFINDS discovery. Order and dispatch updates are sent to the email address used at checkout.</p>
<h2>Find your order updates</h2>
<ol>
  <li>Look for your Shopify order confirmation email and keep the order number handy.</li>
  <li>When dispatch and tracking details are available, the fulfilment partner shares them by email.</li>
  <li>Check your spam or promotions folder if you cannot find an update.</li>
</ol>
<h2>Need help?</h2>
<p>If an update has not arrived or your shipment appears delayed, contact <a href="mailto:support@allfinds.in">support@allfinds.in</a> with your order number and checkout email address. Do not include payment-card details.</p>
[[ALLFINDS:READY]]
```

## 6. About ALLFINDS

**Shopify handle:** `about`
**Page title:** Not just things you find. Things that matter.
**Tagline:** WHERE EVERY FIND MATTERS.

```html
<h2>Our story</h2>
<p>Welcome to ALLFINDS — a modern lifestyle discovery destination for people who appreciate products that bring something meaningful to everyday life.</p>
<p>We believe finding something great should feel effortless.</p>
<p>The everyday products we choose can make a difference to how we live, organise, work, travel and enjoy our surroundings.</p>
<p>That's why ALLFINDS brings together a considered selection of discoveries across home, kitchen, technology accessories, organisation and lifestyle.</p>
<h2>What we believe</h2>
<p>Good discovery is thoughtful, useful and enjoyable. We want the things we bring together to earn a place in your everyday life.</p>
<h2>What you'll discover</h2>
<p>ALLFINDS brings together a considered selection across home, kitchen, technology accessories, organisation and lifestyle.</p>
<h2>Our approach</h2>
<p>We focus on making it easier to explore useful, interesting products and understand what each find can bring to your routine.</p>
<h2>Our commitment to customers</h2>
<p>We aim to make discovering and choosing products a clear, considered experience. If you have a question about an item or an order, our customer support team is available at <a href="mailto:support@allfinds.in">support@allfinds.in</a>.</p>
<h2>Everyday, thoughtfully found</h2>
<p>Our goal is simple: make discovering useful, interesting and enjoyable products a better experience.</p>
[[ALLFINDS:READY]]
```

## 7. Privacy policy — legal review required

**Shopify handle:** `privacy-policy`
**Page title:** Privacy policy.

This draft is not legal advice. Confirm the legal operator, registered address, actual analytics/advertising tools, cookie consent setup, retention periods, service providers, and applicable rights before publication. Leave the page unready until reviewed; do not add `[[ALLFINDS:READY]]` yet.

```html
<p>This draft explains the types of information that may be handled when you browse ALLFINDS, place an order, or contact customer support. The final policy must identify the legal business responsible for the storefront and reflect the tools and settings actually in use.</p>
<h2>Personal information</h2>
<p>Depending on how you use the site, personal information may include the contact and delivery details you provide, order and transaction details processed through Shopify checkout, and messages sent to customer support.</p>
<h2>Technical information</h2>
<p>Technical information needed to operate and protect the storefront may include device, browser, connection, and site-usage details. The final policy must be checked against the analytics, security, and consent tools actually enabled.</p>
<h2>How information is used</h2>
<p>Information may be used to process and fulfil orders, provide customer support, communicate about an order, maintain and secure the storefront, meet applicable legal obligations, and improve the shopping experience where the relevant tools and permissions allow.</p>
<h2>Payments</h2>
<p>Payments are processed through the payment options presented at Shopify checkout. ALLFINDS does not ask you to send full payment-card details by email. Payment providers handle payment information under their own terms and privacy notices.</p>
<h2>Cookies and similar technologies</h2>
<p>Shopify and the storefront may use cookies or similar technologies to provide essential site functions. Any analytics or advertising technologies, and the choices available for them, must be described here based on the store's actual configuration.</p>
<h2>Service providers</h2>
<p>Information may be shared with service providers that support the storefront, checkout, payment processing, order fulfilment, delivery, customer communications, security, or legal compliance. They may use information only as permitted for the services they provide and applicable law.</p>
<h2>International data transfers</h2>
<p>Because ALLFINDS serves an international audience and uses service providers that may operate in different locations, information may be processed outside the country where you live. The final policy should describe the safeguards that apply to those transfers.</p>
<h2>Security and retention</h2>
<p>Reasonable administrative and technical safeguards are used by the relevant service providers to protect information. No internet transmission or storage method can be guaranteed completely secure. Information is retained for as long as needed for the purposes described here, subject to applicable legal, accounting, and operational requirements.</p>
<h2>Your privacy choices</h2>
<p>Depending on where you live, applicable law may give you rights to request access to, correction of, deletion of, or a copy of personal information, or to object to or restrict certain processing. Contact us to make a request. We may need to verify your identity and may be unable to fulfil requests where an exception applies.</p>
<p>Where the GDPR applies, rights may also include withdrawing consent where processing relies on consent and lodging a complaint with a supervisory authority. Certain US state laws provide additional rights, which may include opting out of specified processing. The final policy must describe the rights and choices that apply to the store's actual practices and to each customer's location; this draft does not claim a particular certification or compliance status.</p>
<h2>Children's privacy</h2>
<p>The storefront is not intended to invite children to provide personal information. A parent or guardian who believes a child has sent us personal information may contact us to request review.</p>
<h2>Third-party websites</h2>
<p>Links to other websites are provided for convenience. Their privacy practices are governed by their own policies, which we encourage you to review.</p>
<h2>Changes to this policy</h2>
<p>We may update this policy when our practices or legal requirements change. The date and description of material changes should be added when this policy is approved.</p>
<h2>Contact</h2>
<p>For a privacy question or request, email <a href="mailto:support@allfinds.in">support@allfinds.in</a>.</p>
<p><strong>Legal business name:</strong> [[PENDING: Insert the confirmed legal business name before publication.]]</p>
<p><strong>Registered address:</strong> [[PENDING: Insert the confirmed registered address before publication.]]</p>
[[PENDING: Confirm legal business name, registered address, privacy contact, actual cookies and tools, provider list, transfer safeguards, retention, and effective date before publication.]]
```

## 8. Terms & conditions — legal review required

**Shopify handle:** `terms-and-conditions`
**Page title:** Terms & conditions.

This draft is not legal advice. Confirm the legal operator, registered address, governing jurisdiction, cancellation and return rules, shipping terms, and consumer disclosures with qualified counsel before publication. Leave the page unready until reviewed; do not add `[[ALLFINDS:READY]]` yet.

```html
<p>These terms apply to your use of the ALLFINDS storefront and purchases made through it. They must be reviewed and completed to reflect the legal business that operates the store and the laws that apply to your order.</p>
<h2>About ALLFINDS</h2>
<p>ALLFINDS is a lifestyle discovery storefront. Contact <a href="mailto:support@allfinds.in">support@allfinds.in</a> with questions about the site or an order.</p>
<h2>Using the website</h2>
<p>Use the storefront lawfully and do not interfere with its operation, security, or other customers' access. Information on the site is provided for shopping and general information.</p>
<h2>Eligibility to purchase</h2>
<p>By placing an order, you confirm that you are legally able to enter into a purchase contract where you live and that the information you provide is accurate.</p>
<h2>Products and availability</h2>
<p>Product details and availability are presented in good faith and may change. Images can look different across screens. Review the product description, options, availability, and checkout details before ordering.</p>
<h2>Prices and payment</h2>
<p>The price, currency, delivery charges, taxes, and payment options applicable to your order are shown during checkout where available. Payment is processed through the options presented by Shopify checkout.</p>
<h2>Orders and acceptance</h2>
<p>Submitting an order is a request to purchase the items shown in your bag. Order handling is subject to product availability, accurate pricing, and confirmation through the checkout process. If an issue affects an order, we will contact you using the details provided.</p>
<h2>Changes and cancellations</h2>
<p>Contact us promptly if you need to request an order change or cancellation. A request may not be possible after fulfilment has begun. Nothing here removes cancellation rights that cannot legally be excluded in your location.</p>
<h2>Shipping and delivery</h2>
<p>Available destinations, charges, and delivery estimates are shown at checkout where available. Fulfilment originates in the United States. Delivery may be affected by fulfilment, transport, customs, or other circumstances outside our control.</p>
<h2>Returns and refunds</h2>
<p>Contact us before sending an item back. Return eligibility, timing, and shipping arrangements are confirmed for each request. Nothing in these terms limits consumer rights that cannot legally be excluded.</p>
<h2>Intellectual property</h2>
<p>Content on the storefront, including text, design, branding, and imagery, is owned by or licensed to the relevant rights holder. Do not reproduce or use it beyond what applicable law permits without prior permission.</p>
<h2>Third-party services</h2>
<p>Checkout, payment, fulfilment, and other services may be provided by third parties under their own terms. Their terms apply to the services they provide.</p>
<h2>Website availability</h2>
<p>We aim to keep the storefront available and accurate, but do not guarantee uninterrupted access or that every item or feature will always be available.</p>
<h2>Liability</h2>
<p>Nothing in these terms excludes or limits liability where doing so would be unlawful. Any other limitations must be reviewed for the laws that apply to the operator and customer.</p>
<h2>Consumer rights</h2>
<p>These terms operate alongside any mandatory consumer protections that apply to you. If a term conflicts with a right that cannot legally be waived, that right continues to apply.</p>
<h2>Governing law</h2>
<p>The governing law and competent courts must be confirmed for the legal business operating ALLFINDS. Mandatory consumer protections in your place of residence are not affected.</p>
<h2>Changes to these terms</h2>
<p>We may update these terms when the storefront or applicable requirements change. The effective date should be added when the reviewed terms are approved.</p>
<h2>Contact</h2>
<p>For questions about these terms or an order, email <a href="mailto:support@allfinds.in">support@allfinds.in</a>.</p>
<p><strong>Legal business name:</strong> [[PENDING: Insert the confirmed legal business name before publication.]]</p>
<p><strong>Registered address:</strong> [[PENDING: Insert the confirmed registered address before publication.]]</p>
[[PENDING: Confirm legal business name, registered address, governing law and courts, cancellation and return rules, shipping terms, and effective date before publication.]]
```

## Administrator publication checklist

These are operational checks, not customer-facing copy:

- Confirm the legal business name, registered address, and governing jurisdiction.
- Confirm the return window (30 days was proposed but is not approved), return address, refund timeline, and cancellation rules.
- Confirm shipping rates, delivery estimates, carriers, fulfilment arrangements, and customs/duty responsibility.
- Confirm payment methods available in the target markets.
- Configure `RESEND_API_KEY` and a verified `CONTACT_FROM_EMAIL` in local/Vercel server environments; `CONTACT_TO_EMAIL` defaults to `support@allfinds.in`.
- Confirm support operating hours and the privacy data-retention, cookie, and service-provider details.
- Publish FAQ metaobjects with the exact category labels above and a numeric `sort_order`.
- Review the privacy policy and terms with qualified counsel before removing their pending markers or making them indexable.
