// Delivery data carried between the checkout steps. Card data is never stored here.
export type CheckoutDraft = {
  name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  comment: string;
  delivery: "nova" | "courier";
  orderId?: string;
};

export const DRAFT_KEY = "checkout-draft";

export function parseDraft(raw: string | null): CheckoutDraft | null {
  try {
    return raw ? (JSON.parse(raw) as CheckoutDraft) : null;
  } catch {
    return null;
  }
}

export function writeDraft(draft: CheckoutDraft) {
  sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
}
