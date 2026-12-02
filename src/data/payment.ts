// What the payment screen calls each Xendit channel code from /settings/payment
export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  GCASH: "GCash",
  PAYMAYA: "Maya",
  GRABPAY: "GrabPay",
  SHOPEEPAY: "ShopeePay",
  CREDIT_CARD: "Credit or debit card",
  QRPH: "QR Ph",
};

// The ways to pay on the payment screen, in the order shown: a QR Ph code scanned with any bank
// or e-wallet app, or GCash. The salon's enabled channels from /settings/payment are narrowed
// to these (QR Ph is the fallback and always on).
export const OFFERED_PAYMENT_METHODS = ["QRPH", "GCASH"];

// A line under the method's name
export const PAYMENT_METHOD_HINTS: Record<string, string> = {
  QRPH: "Scan with any bank or e-wallet app",
  GCASH: "Pay with your GCash account",
};
