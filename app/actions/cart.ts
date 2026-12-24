"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { addCartLine, createCart, getProductVariantById, removeCartLine, updateCartLine } from "@/lib/shopify";

const cartCookie = "allfinds-cart-id";

function getQuantity(formData: FormData) {
  const value = Number(formData.get("quantity"));
  if (!Number.isInteger(value) || value < 1 || value > 99) throw new Error("Choose a quantity between 1 and 99.");
  return value;
}

export async function addToBag(_previousState: { error: string | null }, formData: FormData): Promise<{ error: string | null }> {
  const variantId = String(formData.get("variantId") || "");
  if (!/^gid:\/\/shopify\/ProductVariant\/\d+$/.test(variantId)) return { error: "Choose a valid product option." };
  const quantityValue = Number(formData.get("quantity"));
  if (!Number.isInteger(quantityValue) || quantityValue < 1 || quantityValue > 99) return { error: "Choose a quantity between 1 and 99." };
  let variant;
  try {
    variant = await getProductVariantById(variantId);
  } catch {
    return { error: "We couldn’t verify this option. Please try again." };
  }
  if (!variant || !variant.availableForSale) return { error: "This product option is unavailable." };
  const jar = await cookies();
  const cartId = jar.get(cartCookie)?.value;
  let cart;
  try {
    cart = cartId ? await addCartLine(cartId, variantId, quantityValue) : await createCart(variantId, quantityValue);
  } catch {
    return { error: "We couldn’t add this find to your bag. Please try again." };
  }
  jar.set(cartCookie, cart.id, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  revalidatePath("/cart");
  redirect("/cart");
}

export async function changeCartQuantity(formData: FormData) {
  const lineId = String(formData.get("lineId") || "");
  const quantity = getQuantity(formData);
  const jar = await cookies();
  const cartId = jar.get(cartCookie)?.value;
  if (!cartId || !/^gid:\/\/shopify\/CartLine\/[A-Za-z0-9-]+(?:\?cart=[A-Za-z0-9_-]+)?$/.test(lineId)) throw new Error("Cart item could not be found.");
  await updateCartLine(cartId, lineId, quantity);
  revalidatePath("/cart");
}

export async function removeFromBag(formData: FormData) {
  const lineId = String(formData.get("lineId") || "");
  const jar = await cookies();
  const cartId = jar.get(cartCookie)?.value;
  if (!cartId || !/^gid:\/\/shopify\/CartLine\/[A-Za-z0-9-]+(?:\?cart=[A-Za-z0-9_-]+)?$/.test(lineId)) throw new Error("Cart item could not be found.");
  await removeCartLine(cartId, lineId);
  revalidatePath("/cart");
}

export async function clearInvalidBag() {
  const jar = await cookies();
  jar.delete(cartCookie);
  revalidatePath("/cart");
}
