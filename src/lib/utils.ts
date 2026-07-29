import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getDiscountedPrice(price: number, discountPercent: number) {
  return discountPercent > 0 ? Math.round(price * (1 - discountPercent / 100)) : price;
}
