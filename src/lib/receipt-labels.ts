// The words on receipts and invoices. In their own file, because the admin
// Payments page runs in the browser and receipts.ts brings the QR code maker.

export const receiptCode = (n: number) => `RCT-${String(n).padStart(6, "0")}`;
export const invoiceCode = (n: number) => `INV-${String(n).padStart(6, "0")}`;

export function paymentMethodLabel(provider: string): string {
  if (provider === "paystack") return "Card / bank via Paystack";
  if (provider === "flutterwave") return "Flutterwave";
  if (provider === "manual") return "Confirmed by NOBS AGENT";
  return provider;
}
