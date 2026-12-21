import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS,
  },
});

/** Escape HTML-significant characters before interpolating user-supplied
 *  data (name, address, notes, ...) into email HTML. Prevents HTML/markup
 *  injection in emails rendered by mail clients. */
function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

interface OrderItem {
  productName: string;
  quantity: number;
  priceAtTime: number;
}

interface OrderEmailData {
  orderId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  city: string;
  totalAmount: number;
  items: OrderItem[];
  notes?: string | null;
}

function formatPrice(amount: number): string {
  return `Rs. ${amount.toLocaleString("en-PK")}`;
}

function buildItemsTable(items: OrderItem[]): string {
  return items
    .map(
      (item) =>
        `<tr>
          <td style="padding:8px 12px;border-bottom:1px solid #2a2a2a;">${escapeHtml(item.productName)}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #2a2a2a;text-align:center;">${item.quantity}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #2a2a2a;text-align:right;">${formatPrice(item.priceAtTime)}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #2a2a2a;text-align:right;">${formatPrice(item.priceAtTime * item.quantity)}</td>
        </tr>`
    )
    .join("");
}

export async function sendCustomerConfirmation(data: OrderEmailData): Promise<void> {
  const html = `
    <!DOCTYPE html>
    <html>
    <body style="margin:0;padding:0;background:#0a0a0a;font-family:'Inter',sans-serif;color:#f5f0e8;">
      <div style="max-width:600px;margin:0 auto;padding:40px 20px;">
        <h1 style="color:#c9796a;font-size:28px;margin-bottom:8px;">Concrete Craft</h1>
        <p style="color:#8a9e7e;margin-bottom:32px;">Handcrafted with Gypsum, Made with Love</p>
        <h2 style="font-size:20px;margin-bottom:16px;">Thank you, ${escapeHtml(data.customerName)}!</h2>
        <p style="color:#c0b8ae;line-height:1.6;">We've received your order. We'll confirm on WhatsApp within 24 hours.</p>
        <div style="background:#111;border:1px solid #2a2a2a;border-radius:12px;padding:20px;margin:24px 0;">
          <p style="margin:0 0 8px;font-size:12px;color:#8a9e7e;text-transform:uppercase;letter-spacing:1px;">Order ID</p>
          <p style="margin:0;font-family:monospace;font-size:16px;color:#c9796a;">#${data.orderId.slice(-8).toUpperCase()}</p>
        </div>
        <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
          <thead>
            <tr style="background:#1a1a1a;">
              <th style="padding:10px 12px;text-align:left;font-size:12px;color:#8a9e7e;text-transform:uppercase;">Item</th>
              <th style="padding:10px 12px;text-align:center;font-size:12px;color:#8a9e7e;text-transform:uppercase;">Qty</th>
              <th style="padding:10px 12px;text-align:right;font-size:12px;color:#8a9e7e;text-transform:uppercase;">Price</th>
              <th style="padding:10px 12px;text-align:right;font-size:12px;color:#8a9e7e;text-transform:uppercase;">Total</th>
            </tr>
          </thead>
          <tbody>${buildItemsTable(data.items)}</tbody>
          <tfoot>
            <tr>
              <td colspan="3" style="padding:12px;text-align:right;font-weight:600;">Total</td>
              <td style="padding:12px;text-align:right;color:#c9796a;font-weight:700;font-size:18px;">${formatPrice(data.totalAmount)}</td>
            </tr>
          </tfoot>
        </table>
        <div style="background:#111;border:1px solid #2a2a2a;border-radius:12px;padding:20px;margin-bottom:24px;">
          <p style="margin:0 0 12px;font-size:12px;color:#8a9e7e;text-transform:uppercase;letter-spacing:1px;">Delivery To</p>
          <p style="margin:0;line-height:1.8;">${escapeHtml(data.address)}<br>${escapeHtml(data.city)}</p>
        </div>
        <p style="color:#8a9e7e;font-size:14px;line-height:1.6;border-top:1px solid #2a2a2a;padding-top:24px;">
          Questions? Reach us on Instagram <a href="https://instagram.com/plasterandbloom" style="color:#c9796a;">@plasterandbloom</a>
        </p>
      </div>
    </body>
    </html>
  `;

  await transporter.sendMail({
    from: `"Concrete Craft" <${process.env.GMAIL_USER}>`,
    to: data.customerEmail,
    subject: "Order Received — Concrete Craft",
    html,
  });
}

export async function sendAdminNotification(data: OrderEmailData): Promise<void> {
  const itemsHtml = data.items
    .map(
      (item) =>
        `<tr>
          <td style="padding:8px 12px;border-bottom:1px solid #2a2a2a;">${escapeHtml(item.productName)}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #2a2a2a;text-align:center;">${item.quantity}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #2a2a2a;text-align:right;">${formatPrice(item.priceAtTime * item.quantity)}</td>
        </tr>`
    )
    .join("");

  const html = `
    <!DOCTYPE html>
    <html>
    <body style="margin:0;padding:0;background:#0a0a0a;font-family:'Inter',sans-serif;color:#f5f0e8;">
      <div style="max-width:600px;margin:0 auto;padding:40px 20px;">
        <h2 style="color:#c9796a;">New Order #${data.orderId.slice(-8).toUpperCase()}</h2>
        <div style="background:#111;border:1px solid #2a2a2a;border-radius:12px;padding:20px;margin:24px 0;">
          <p><strong>Name:</strong> ${escapeHtml(data.customerName)}</p>
          <p><strong>Email:</strong> ${escapeHtml(data.customerEmail)}</p>
          <p><strong>Phone:</strong> ${escapeHtml(data.customerPhone)}</p>
          <p><strong>Address:</strong> ${escapeHtml(data.address)}, ${escapeHtml(data.city)}</p>
          ${data.notes ? `<p><strong>Notes:</strong> ${escapeHtml(data.notes)}</p>` : ""}
        </div>
        <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
          <thead>
            <tr style="background:#1a1a1a;">
              <th style="padding:10px 12px;text-align:left;">Item</th>
              <th style="padding:10px 12px;text-align:center;">Qty</th>
              <th style="padding:10px 12px;text-align:right;">Total</th>
            </tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
          <tfoot>
            <tr>
              <td colspan="2" style="padding:12px;text-align:right;font-weight:600;">Total</td>
              <td style="padding:12px;text-align:right;color:#c9796a;font-weight:700;">${formatPrice(data.totalAmount)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </body>
    </html>
  `;

  await transporter.sendMail({
    from: `"Concrete Craft Orders" <${process.env.GMAIL_USER}>`,
    to: process.env.ADMIN_EMAIL,
    subject: `New Order #${data.orderId.slice(-8).toUpperCase()} received`,
    html,
  });
}
