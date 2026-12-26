import xss from "xss";
import { removeCustomerPageReadyMarker } from "@/lib/customer-pages";

const customerPageHtmlOptions = {
  whiteList: {
    a: ["href", "rel"],
    address: [],
    b: [],
    blockquote: [],
    br: [],
    caption: [],
    dd: [],
    del: [],
    div: [],
    dl: [],
    dt: [],
    em: [],
    h2: [],
    h3: [],
    h4: [],
    hr: [],
    i: [],
    li: [],
    ol: [],
    p: [],
    s: [],
    small: [],
    span: [],
    strong: [],
    sub: [],
    sup: [],
    table: [],
    tbody: [],
    td: ["colspan", "rowspan"],
    th: ["colspan", "rowspan"],
    thead: [],
    tr: [],
    u: [],
    ul: [],
  },
  stripIgnoreTag: true,
  stripIgnoreTagBody: ["script", "style", "iframe", "object", "embed"],
  allowCommentTag: false,
};

export function CustomerPageBody({ body }: { body: string }) {
  const sanitizedBody = xss(removeCustomerPageReadyMarker(body), customerPageHtmlOptions);

  return (
    <div
      className="customer-page-content"
      dangerouslySetInnerHTML={{ __html: sanitizedBody }}
    />
  );
}
