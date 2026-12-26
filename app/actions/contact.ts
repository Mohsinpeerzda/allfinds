"use server";

import { getSiteSettings } from "@/lib/shopify";

const enquiryCategories = [
  "Order enquiry",
  "Shipping",
  "Returns",
  "Refunds",
  "Product question",
  "Other",
] as const;

type ContactField = "name" | "email" | "orderNumber" | "category" | "message";
type ContactFormErrors = Partial<Record<ContactField, string>>;
type ContactFormValues = {
  name: string;
  email: string;
  orderNumber: string;
  category: string;
  message: string;
};

export type ContactFormState = {
  status: "idle" | "success" | "error";
  message: string;
  errors?: ContactFormErrors;
  values?: ContactFormValues;
};

function getText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function sendContactMessage(
  _previousState: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const name = getText(formData, "name").replace(/[\r\n]+/g, " ");
  const email = getText(formData, "email");
  const orderNumber = getText(formData, "orderNumber").replace(/[\r\n]+/g, " ");
  const category = getText(formData, "category");
  const message = getText(formData, "message");
  const values = { name, email, orderNumber, category, message };
  const errors: ContactFormErrors = {};

  if (name.length < 2 || name.length > 120) errors.name = "Enter a name no longer than 120 characters.";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address.";
  }
  if (orderNumber.length > 120) errors.orderNumber = "Keep the order number under 120 characters.";
  if (!enquiryCategories.some((enquiryCategory) => enquiryCategory === category)) {
    errors.category = "Choose an enquiry category.";
  }
  if (message.length < 10 || message.length > 5000) {
    errors.message = "Write a message between 10 and 5,000 characters.";
  }

  if (Object.keys(errors).length > 0) {
    return { status: "error", message: "Please check the fields below.", errors, values };
  }

  if (getText(formData, "website")) {
    const supportEmail = (await getSiteSettings()).supportEmail;
    return {
      status: "error",
      message: `We could not send your message. Please email ${supportEmail} instead.`,
    };
  }

  const supportEmail = (await getSiteSettings()).supportEmail;
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.CONTACT_FROM_EMAIL?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim() || supportEmail;

  if (!apiKey || !from) {
    console.error("Contact form delivery is not configured. Set RESEND_API_KEY and CONTACT_FROM_EMAIL.");
    return {
      status: "error",
      message: `The contact form is not available right now. Please email ${supportEmail}.`,
      values,
    };
  }

  const text = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Order number: ${orderNumber || "Not provided"}`,
    `Enquiry category: ${category}`,
    "",
    message,
  ].join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: `ALLFINDS customer enquiry: ${category}`,
        text,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      console.error("Contact email provider rejected a message.", { status: response.status });
      return {
        status: "error",
        message: `We could not send your message. Please email ${supportEmail} instead.`,
        values,
      };
    }

    return {
      status: "success",
      message: "Thank you for getting in touch. Your message has been sent.",
    };
  } catch (error) {
    console.error("Contact email delivery failed.", error);
    return {
      status: "error",
      message: `We could not send your message. Please email ${supportEmail} instead.`,
      values,
    };
  }
}
