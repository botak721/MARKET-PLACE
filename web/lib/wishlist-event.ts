export const EVENT_WISHLIST = "wishlist-berubah";

export function kabarWishlist() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(EVENT_WISHLIST));
  }
}
