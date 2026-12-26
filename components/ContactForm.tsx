"use client";

import { useActionState } from "react";
import { sendContactMessage, type ContactFormState } from "@/app/actions/contact";
import { supportEmail } from "@/lib/customer-pages";

const initialState: ContactFormState = { status: "idle", message: "" };
const fieldClassName =
  "mt-2 min-h-12 w-full border border-[#E4E1D9] bg-white px-4 py-3 text-sm text-[#171714] outline-none transition-colors placeholder:text-[#77766F] focus:border-[#171714] focus-visible:ring-2 focus-visible:ring-[#171714]";

const categories = [
  "Order enquiry",
  "Shipping",
  "Returns",
  "Refunds",
  "Product question",
  "Other",
];

export function ContactForm() {
  const [state, formAction, pending] = useActionState(sendContactMessage, initialState);

  return (
    <section aria-labelledby="contact-form-heading" className="mt-12 border-t border-[#E4E1D9] pt-8">
      <div className="grid gap-8 md:grid-cols-[0.7fr_1.3fr] md:gap-12">
        <div>
          <h2 id="contact-form-heading" className="font-serif text-3xl tracking-[-0.035em]">
            Send us a note.
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-6 text-black/65">
            For order, shipping, return, product or general enquiries, use the form or email us at{" "}
            <a className="font-semibold underline underline-offset-4 focus-visible:outline-2" href={`mailto:${supportEmail}`}>
              {supportEmail}
            </a>.
          </p>
        </div>

        <form action={formAction} className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-name" className="text-xs font-semibold">Full name</label>
            <input id="contact-name" name="name" autoComplete="name" required maxLength={120} defaultValue={state.values?.name} className={fieldClassName} aria-invalid={Boolean(state.errors?.name)} aria-describedby={state.errors?.name ? "contact-name-error" : undefined} />
            {state.errors?.name && <p id="contact-name-error" className="mt-2 text-xs text-red-800">{state.errors.name}</p>}
          </div>
          <div>
            <label htmlFor="contact-email" className="text-xs font-semibold">Email address</label>
            <input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} defaultValue={state.values?.email} className={fieldClassName} aria-invalid={Boolean(state.errors?.email)} aria-describedby={state.errors?.email ? "contact-email-error" : undefined} />
            {state.errors?.email && <p id="contact-email-error" className="mt-2 text-xs text-red-800">{state.errors.email}</p>}
          </div>
          <div>
            <label htmlFor="contact-order-number" className="text-xs font-semibold">Order number <span className="font-normal text-black/50">(optional)</span></label>
            <input id="contact-order-number" name="orderNumber" autoComplete="off" maxLength={120} defaultValue={state.values?.orderNumber} className={fieldClassName} aria-invalid={Boolean(state.errors?.orderNumber)} aria-describedby={state.errors?.orderNumber ? "contact-order-number-error" : undefined} />
            {state.errors?.orderNumber && <p id="contact-order-number-error" className="mt-2 text-xs text-red-800">{state.errors.orderNumber}</p>}
          </div>
          <div>
            <label htmlFor="contact-category" className="text-xs font-semibold">Enquiry category</label>
            <select id="contact-category" name="category" required defaultValue={state.values?.category || ""} className={fieldClassName} aria-invalid={Boolean(state.errors?.category)} aria-describedby={state.errors?.category ? "contact-category-error" : undefined}>
              <option value="" disabled>Choose a topic</option>
              {categories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
            {state.errors?.category && <p id="contact-category-error" className="mt-2 text-xs text-red-800">{state.errors.category}</p>}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="contact-message" className="text-xs font-semibold">Message</label>
            <textarea id="contact-message" name="message" required minLength={10} maxLength={5000} rows={6} defaultValue={state.values?.message} className={`${fieldClassName} resize-y`} aria-invalid={Boolean(state.errors?.message)} aria-describedby={state.errors?.message ? "contact-message-error" : undefined} />
            {state.errors?.message && <p id="contact-message-error" className="mt-2 text-xs text-red-800">{state.errors.message}</p>}
          </div>
          <div hidden aria-hidden="true">
            <label htmlFor="contact-website">Leave this field empty</label>
            <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={pending} className="inline-flex min-h-14 items-center justify-between gap-10 bg-[#171714] px-6 text-[10px] font-semibold uppercase tracking-[0.14em] text-white outline-none transition-colors hover:bg-[#C8F500] hover:text-[#171714] focus-visible:ring-2 focus-visible:ring-[#171714] focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60">
              {pending ? "Sending..." : "Send enquiry"}
              <span aria-hidden="true">↗</span>
            </button>
            <p aria-live="polite" role={state.status === "error" ? "alert" : "status"} className={`mt-4 text-sm ${state.status === "success" ? "text-green-800" : state.status === "error" ? "text-red-800" : "text-black/60"}`}>
              {state.message}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
