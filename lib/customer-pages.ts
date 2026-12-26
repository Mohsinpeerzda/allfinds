export const customerPages = [
  { handle: "about", title: "About ALLFINDS", label: "About ALLFINDS", group: "about" },
  { handle: "contact", title: "Contact", label: "Contact", group: "care" },
  { handle: "faq", title: "Frequently asked questions", label: "FAQs", group: "care" },
  { handle: "shipping-policy", title: "Shipping information", label: "Shipping", group: "care" },
  { handle: "returns-refunds", title: "Returns & refunds", label: "Returns & refunds", group: "care" },
  { handle: "track-order", title: "Order tracking", label: "Track an order", group: "care" },
  { handle: "privacy-policy", title: "Privacy policy", label: "Privacy policy", group: "legal" },
  { handle: "terms-and-conditions", title: "Terms & conditions", label: "Terms & conditions", group: "legal" },
] as const;

export type CustomerPageDefinition = (typeof customerPages)[number];
export type CustomerPageHandle = CustomerPageDefinition["handle"];

export const supportEmail = "support@allfinds.in";
export const customerPageReadyMarker = "[[ALLFINDS:READY]]";
const pendingMarkerPattern = /\[\[PENDING:[\s\S]*?\]\]/i;

export function getCustomerPageDefinition(handle: string) {
  return customerPages.find((page) => page.handle === handle);
}

export function isCustomerPageReady(body: string | null | undefined) {
  return Boolean(body?.trim() && body.includes(customerPageReadyMarker) && !pendingMarkerPattern.test(body));
}

export function removeCustomerPageReadyMarker(body: string) {
  return body.replace(/\[\[ALLFINDS:READY\]\]/g, "").trim();
}
