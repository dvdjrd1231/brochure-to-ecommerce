import { Resend } from "resend";
import { formatMoney } from "./money";

// Email delivery with a graceful fallback: if RESEND_API_KEY is unset, emails
// are logged to the server console instead of sent, so local dev never breaks.

interface OrderEmailItem {
  name: string;
  quantity: number;
  priceCents: number;
}

interface OrderEmailData {
  number: string;
  customerName: string;
  email: string;
  items: OrderEmailItem[];
  subtotalCents: number;
  taxCents: number;
  shippingCents: number;
  totalCents: number;
  currency: string;
}

const storeName = process.env.NEXT_PUBLIC_STORE_NAME || "Our Store";

function itemsTable(data: OrderEmailData): string {
  const rows = data.items
    .map(
      (i) => `
      <tr>
        <td style="padding:8px 0;border-bottom:1px solid #eee">${escapeHtml(i.name)} × ${i.quantity}</td>
        <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right">${formatMoney(
          i.priceCents * i.quantity,
          data.currency,
        )}</td>
      </tr>`,
    )
    .join("");

  return `
    <table style="width:100%;border-collapse:collapse;font-size:14px">
      ${rows}
      <tr><td style="padding:8px 0;text-align:right">Subtotal</td><td style="padding:8px 0;text-align:right">${formatMoney(data.subtotalCents, data.currency)}</td></tr>
      <tr><td style="padding:2px 0;text-align:right">Tax</td><td style="padding:2px 0;text-align:right">${formatMoney(data.taxCents, data.currency)}</td></tr>
      <tr><td style="padding:2px 0;text-align:right">Shipping</td><td style="padding:2px 0;text-align:right">${data.shippingCents === 0 ? "Free" : formatMoney(data.shippingCents, data.currency)}</td></tr>
      <tr><td style="padding:8px 0;text-align:right;font-weight:700">Total</td><td style="padding:8px 0;text-align:right;font-weight:700">${formatMoney(data.totalCents, data.currency)}</td></tr>
    </table>`;
}

function buyerHtml(data: OrderEmailData): string {
  return `
  <div style="font-family:system-ui,Arial,sans-serif;max-width:560px;margin:0 auto;color:#111">
    <h2 style="margin:0 0 4px">Thanks for your order, ${escapeHtml(data.customerName)}!</h2>
    <p style="color:#555;margin:0 0 16px">Order <strong>${data.number}</strong> is confirmed. Here's your receipt:</p>
    ${itemsTable(data)}
    <p style="color:#555;margin-top:24px">We'll email you again when your items ship. Reply to this message if you have any questions.</p>
    <p style="color:#999;font-size:12px">${escapeHtml(storeName)}</p>
  </div>`;
}

function adminHtml(data: OrderEmailData): string {
  return `
  <div style="font-family:system-ui,Arial,sans-serif;max-width:560px;margin:0 auto;color:#111">
    <h2 style="margin:0 0 4px">New order ${data.number}</h2>
    <p style="color:#555;margin:0 0 16px">
      ${escapeHtml(data.customerName)} &lt;${escapeHtml(data.email)}&gt; just placed an order for
      <strong>${formatMoney(data.totalCents, data.currency)}</strong>.
    </p>
    ${itemsTable(data)}
  </div>`;
}

export async function sendOrderEmails(data: OrderEmailData): Promise<void> {
  const from = process.env.EMAIL_FROM || "orders@example.com";
  const adminEmail = process.env.ADMIN_EMAIL;
  const apiKey = process.env.RESEND_API_KEY;

  // Fallback: no key configured -> log and return, never throw.
  if (!apiKey) {
    console.info(
      `[email] RESEND_API_KEY not set — would send confirmation to ${data.email}` +
        (adminEmail ? ` and admin ${adminEmail}` : "") +
        ` for order ${data.number}.`,
    );
    return;
  }

  const resend = new Resend(apiKey);

  const jobs: Promise<unknown>[] = [
    resend.emails.send({
      from,
      to: data.email,
      subject: `Your ${storeName} order ${data.number}`,
      html: buyerHtml(data),
    }),
  ];

  if (adminEmail) {
    jobs.push(
      resend.emails.send({
        from,
        to: adminEmail,
        subject: `New order ${data.number} — ${formatMoney(data.totalCents, data.currency)}`,
        html: adminHtml(data),
      }),
    );
  }

  // Don't let an email hiccup fail the order — it's already paid & saved.
  const results = await Promise.allSettled(jobs);
  for (const r of results) {
    if (r.status === "rejected") {
      console.error("[email] send failed:", r.reason);
    }
  }
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
