# Store Admin Guide

A plain‑English guide to running your store. No coding required for day‑to‑day
tasks.

---

## Signing in

1. Go to **`https://your-site.com/admin`**.
2. Enter the admin password (the `ADMIN_PASSWORD` you set in your environment
   variables).
3. You'll land on the **Dashboard**.

To sign out, click **Log out** (top‑right). Your session lasts 7 days.

---

## The Dashboard

Shows at a glance:
- **Revenue (paid)** — total of all paid orders.
- **Paid orders** — how many orders were successfully paid.
- **Active products** — visible products vs. total.
- **Low stock (≤5)** — highlighted when any product is running low.
- **Recent orders** — the latest 5, click one to see details.

---

## Managing products

Go to **Products** in the top nav.

### Add a product
1. Click **+ New product**.
2. Fill in:
   - **Name** — the product title. The **Slug** (used in the web address) is
     filled in automatically; you can edit it.
   - **Description** — shown on the product page.
   - **Price** — just type the amount, e.g. `19.99`.
   - **Currency** — defaults to `USD`.
   - **Category** — optional; used for the storefront filter chips.
   - **Stock** — how many units are available. When it hits 0 the product shows
     "Sold out".
   - **Image URL** — a link to the product photo. A live preview appears below.
     (You can host images anywhere — e.g. your own CDN, Cloudinary, or paste a
     direct image link.)
   - **Active** — untick to hide the product from the store without deleting it.
3. Click **Create product**.

### Edit a product
Click **Edit** on any row, change the fields, then **Save changes**. Changes
appear on the store immediately.

> Editing a product's price or name does **not** change past orders — each order
> stores its own snapshot of what was bought and for how much.

### Retire vs. delete a product
Click **Delete** on a product:
- If it has **never been ordered**, it's removed permanently.
- If it **appears in past orders**, it's automatically **retired** (hidden from
  the store) instead, so your order history stays intact. You can also just
  untick **Active** to hide it.

---

## Viewing & fulfilling orders

Go to **Orders** in the top nav.

- The table lists every order, newest first: order number, date, customer,
  item count, status and total.
- Click an order number to open its **detail page**, which shows the line items,
  totals, customer contact info and shipping address.

### Order statuses
Use the **Status** dropdown on the order detail page to track fulfilment:

| Status | Meaning |
| --- | --- |
| `PENDING` | Created but not paid (rare — payment happens before saving). |
| `PAID` | Payment succeeded. This is the normal state of a new order. |
| `FULFILLED` | You've shipped/delivered it. |
| `CANCELLED` | Order cancelled. |
| `FAILED` | Payment failed. |

Changing the status saves instantly.

---

## Emails

When an order is placed, two emails go out automatically:
- **Buyer** — an order confirmation / receipt.
- **You (admin)** — a "new order" notification (to `ADMIN_EMAIL`).

If you haven't set up email yet (`RESEND_API_KEY` is blank), the store still
works — it just logs the emails to the server instead of sending them. To turn
on real emails:

1. Create a free account at <https://resend.com> and verify your sending domain.
2. Add `RESEND_API_KEY`, `EMAIL_FROM` (e.g. `Orders <orders@yourdomain.com>`)
   and `ADMIN_EMAIL` to your Vercel environment variables.
3. Redeploy.

---

## Switching on the real payment gateway (developer task)

The store ships with a **mock** gateway so checkout works end‑to‑end today. When
your payment provider's API docs arrive, a developer swaps in the real one — it's
a small, isolated change:

1. Add a file `src/lib/payment/yourprovider.ts`:

   ```ts
   import type { PaymentGateway, ChargeRequest, ChargeResult } from "./gateway";

   export class YourProviderGateway implements PaymentGateway {
     readonly name = "yourprovider";
     constructor(private apiKey: string) {}

     async charge(req: ChargeRequest): Promise<ChargeResult> {
       const res = await fetch("https://api.yourprovider.com/charges", {
         method: "POST",
         headers: {
           Authorization: `Bearer ${this.apiKey}`,
           "Content-Type": "application/json",
         },
         body: JSON.stringify({
           amount: req.amountCents,
           currency: req.currency,
           card: req.card,
           metadata: req.metadata,
         }),
       });
       const data = await res.json();
       if (!res.ok) {
         return { success: false, error: data.message, code: data.code };
       }
       return { success: true, transactionId: data.id };
     }
   }
   ```

2. In `src/lib/payment/gateway.ts`, update `getGateway()`:

   ```ts
   import { YourProviderGateway } from "./yourprovider";
   export function getGateway(): PaymentGateway {
     return new YourProviderGateway(process.env.YOURPROVIDER_SECRET_KEY!);
   }
   ```

3. Add `YOURPROVIDER_SECRET_KEY` to your environment variables and redeploy.

Because the rest of the app only talks to the `PaymentGateway` interface,
**nothing else changes** and checkout stays fully on your site.

---

## Adjusting tax & shipping

Open `src/lib/pricing.ts` and edit the constants at the top:

```ts
export const TAX_RATE = 0.08;                 // 8% sales tax
export const FLAT_SHIPPING_CENTS = 599;       // $5.99 shipping
export const FREE_SHIPPING_THRESHOLD_CENTS = 7500; // free over $75
```

The cart, checkout and saved order totals all read from here, so the storefront
and the server always agree.
