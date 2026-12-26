"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { addCartLine, createCart, getCart, getProductVariantById, removeCartLine, updateCartLine, type ShopifyCart } from "@/lib/shopify";

const cartCookie = "allfinds-cart-id";
const cartLineIdPattern = /^gid:\/\/shopify\/CartLine\/[A-Za-z0-9-]+(?:\?cart=[A-Za-z0-9_-]+)?$/;

type DrawerCart = Omit<ShopifyCart, "id">;

function toDrawerCart(cart: ShopifyCart): DrawerCart {
  return {
    checkoutUrl: cart.checkoutUrl,
    totalQuantity: cart.totalQuantity,
    cost: cart.cost,
    lines: cart.lines,
  };
}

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
  if (!cartId || !cartLineIdPattern.test(lineId)) throw new Error("Cart item could not be found.");
  await updateCartLine(cartId, lineId, quantity);
  revalidatePath("/cart");
}

export async function removeFromBag(formData: FormData) {
  const lineId = String(formData.get("lineId") || "");
  const jar = await cookies();
  const cartId = jar.get(cartCookie)?.value;
  if (!cartId || !cartLineIdPattern.test(lineId)) throw new Error("Cart item could not be found.");
  await removeCartLine(cartId, lineId);
  revalidatePath("/cart");
}

export async function getDrawerCart(): Promise<{ cart: DrawerCart | null; error: boolean }> {
  const cartId = (await cookies()).get(cartCookie)?.value;
  if (!cartId) return { cart: null, error: false };

  try {
    const cart = await getCart(cartId);
    return { cart: cart ? toDrawerCart(cart) : null, error: false };
  } catch (error) {
    console.error("Unable to load Shopify bag drawer:", error);
    return { cart: null, error: true };
  }
}

export async function updateDrawerLine(lineId: string, quantity: number): Promise<{ cart: DrawerCart | null; error: string | null }> {
  if (!cartLineIdPattern.test(lineId)) return { cart: null, error: "Cart item could not be found." };
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) return { cart: null, error: "Choose a quantity between 1 and 99." };

  const cartId = (await cookies()).get(cartCookie)?.value;
  if (!cartId) return { cart: null, error: "Your bag could not be found. Please refresh and try again." };

  try {
    const cart = await updateCartLine(cartId, lineId, quantity);
    revalidatePath("/cart");
    return { cart: toDrawerCart(cart), error: null };
  } catch (error) {
    console.error("Unable to update Shopify bag drawer quantity:", error);
    return { cart: null, error: "We couldn’t update this item. Please try again." };
  }
}

export async function removeDrawerLine(lineId: string): Promise<{ cart: DrawerCart | null; error: string | null }> {
  if (!cartLineIdPattern.test(lineId)) return { cart: null, error: "Cart item could not be found." };

  const cartId = (await cookies()).get(cartCookie)?.value;
  if (!cartId) return { cart: null, error: "Your bag could not be found. Please refresh and try again." };

  try {
    const cart = await removeCartLine(cartId, lineId);
    revalidatePath("/cart");
    return { cart: toDrawerCart(cart), error: null };
  } catch (error) {
    console.error("Unable to remove Shopify bag drawer item:", error);
    return { cart: null, error: "We couldn’t remove this item. Please try again." };
  }
}

export async function clearInvalidBag() {
  const jar = await cookies();
  jar.delete(cartCookie);
  revalidatePath("/cart");
}
