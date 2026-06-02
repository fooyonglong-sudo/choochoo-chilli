const FROM_ADDRESS = process.env.GMAIL_USER ?? "choochoochilli@gmail.com";
const WHATSAPP_URL = "https://wa.me/6596570688";

async function getTransporter() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) return null;
  const { default: nodemailer } = await import("nodemailer");
  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
}

function emailWrapper(body: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Choo Choo Chilli</title>
</head>
<body style="margin:0;padding:0;background:#fdf4ef;font-family:'Helvetica Neue',Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#fdf4ef;padding:32px 0;">
  <tr><td align="center">
    <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:24px;overflow:hidden;box-shadow:0 4px 24px rgba(139,46,30,0.08);">

      <!-- Header -->
      <tr>
        <td style="background:linear-gradient(135deg,#8b2e1e 0%,#a84232 100%);padding:36px 40px;text-align:center;">
          <p style="margin:0 0 6px;font-size:28px;letter-spacing:1px;">🌶️</p>
          <h1 style="margin:0;color:#ffffff;font-size:26px;font-weight:900;letter-spacing:3px;text-transform:uppercase;">Choo Choo Chilli</h1>
          <p style="margin:6px 0 0;color:#e8b5a0;font-size:11px;font-weight:600;letter-spacing:4px;text-transform:uppercase;">Homemade with Passion</p>
        </td>
      </tr>

      <!-- Body -->
      <tr><td style="padding:36px 40px 28px;">
        ${body}
      </td></tr>

      <!-- WhatsApp CTA -->
      <tr>
        <td style="padding:0 40px 28px;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5e3dc;border-radius:16px;">
            <tr><td style="padding:20px 24px;">
              <p style="margin:0 0 4px;font-size:10px;font-weight:700;color:#a0726a;letter-spacing:3px;text-transform:uppercase;">Need to make changes?</p>
              <p style="margin:0 0 14px;font-size:14px;color:#3d1c15;">Please do not reply to this email. Contact us on WhatsApp and we will sort it out promptly.</p>
              <a href="${WHATSAPP_URL}" style="display:inline-block;background:#25D366;color:#ffffff;font-size:13px;font-weight:700;padding:12px 28px;border-radius:100px;text-decoration:none;">WhatsApp Us</a>
            </td></tr>
          </table>
        </td>
      </tr>

      <!-- Footer -->
      <tr>
        <td style="background:#f9ede8;padding:20px 40px;text-align:center;border-top:1px solid rgba(144,111,107,0.1);">
          <p style="margin:0;font-size:11px;color:#a0726a;">This is a confirmation email from Choo Choo Chilli.</p>
          <p style="margin:4px 0 0;font-size:11px;color:#a0726a;">Please do not reply to this email.</p>
        </td>
      </tr>

    </table>
  </td></tr>
</table>
</body>
</html>`;
}

function detailRow(label: string, value: string): string {
  return `<tr>
    <td style="padding:8px 0;border-bottom:1px solid rgba(144,111,107,0.08);font-size:12px;color:#9b6b65;width:150px;vertical-align:top;">${label}</td>
    <td style="padding:8px 0;border-bottom:1px solid rgba(144,111,107,0.08);font-size:13px;color:#2d1c18;font-weight:600;vertical-align:top;">${value}</td>
  </tr>`;
}

export type OrderEmailData = {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: Array<{ productName: string | null; productSlug: string; quantity: number; unitPrice: number }>;
  deliveryMethod: string;
  deliveryAddress?: string;
  deliveryDate?: string;
  deliverySlot?: string;
  totalAmount: number;
  paymentMode: string;
};

export type EnquiryEmailData = {
  enquiryNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  serviceType: string;
  guestCount: number;
  eventDate: string;
  message: string;
};

function formatMoney(amount: number): string {
  return new Intl.NumberFormat("en-SG", { style: "currency", currency: "SGD", minimumFractionDigits: 2 }).format(amount);
}

function formatDate(dateStr: string): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat("en-SG", { dateStyle: "long" }).format(d);
}

function formatPayment(mode: string): string {
  if (mode === "paylah") return "PayLah / PayNow";
  if (mode === "intent-only") return "Order Intent (Pay Later)";
  return mode.replace(/_/g, " ");
}

export async function sendOrderConfirmation(data: OrderEmailData): Promise<void> {
  const transporter = await getTransporter();
  if (!transporter) return;

  const itemsHtml = data.items
    .map((item) => `${item.productName ?? item.productSlug} ×${item.quantity} — ${formatMoney(item.unitPrice * item.quantity)}`)
    .join("<br>");

  const deliveryLine = data.deliveryMethod === "delivery"
    ? [data.deliveryAddress, data.deliveryDate ? `${formatDate(data.deliveryDate)}${data.deliverySlot ? ` &nbsp;|&nbsp; ${data.deliverySlot}` : ""}` : ""].filter(Boolean).join("<br>")
    : "Self-collection";

  const body = `
    <p style="margin:0 0 4px;font-size:10px;font-weight:700;color:#a0726a;letter-spacing:3px;text-transform:uppercase;">Order Received ✓</p>
    <h2 style="margin:4px 0 6px;font-size:28px;font-weight:900;color:#8b2e1e;">${data.orderNumber}</h2>
    <p style="margin:0 0 24px;font-size:14px;color:#7a5550;">Keep this number for your records.</p>

    <table width="100%" cellpadding="0" cellspacing="0" style="background:#fdf4ef;border-radius:16px;padding:20px 24px;margin-bottom:20px;">
      <tr><td colspan="2" style="padding-bottom:12px;font-size:10px;font-weight:700;color:#a0726a;letter-spacing:3px;text-transform:uppercase;">Your order details</td></tr>
      ${detailRow("Name", data.customerName)}
      ${detailRow("Phone", data.customerPhone)}
      ${detailRow("Items", itemsHtml)}
      ${detailRow("Total", `<span style="font-size:16px;color:#8b2e1e;">${formatMoney(data.totalAmount)}</span>`)}
      ${detailRow("Payment", formatPayment(data.paymentMode))}
      ${detailRow("Delivery", deliveryLine || "—")}
    </table>

    <p style="margin:0 0 20px;font-size:13px;color:#7a5550;line-height:1.6;">We will confirm your order and arrange delivery via WhatsApp. Please have payment ready if you haven't paid yet.</p>
  `;

  await transporter.sendMail({
    from: `"Choo Choo Chilli" <${FROM_ADDRESS}>`,
    to: data.customerEmail,
    subject: `Order confirmed — ${data.orderNumber} | Choo Choo Chilli`,
    html: emailWrapper(body),
  });
}

export async function sendEnquiryConfirmation(data: EnquiryEmailData): Promise<void> {
  const transporter = await getTransporter();
  if (!transporter) return;

  const addressLine = (() => {
    const m = data.message.match(/(?:Delivery address|Address):\s*([^\n]+)/i);
    return m?.[1]?.trim() ?? "—";
  })();

  const body = `
    <p style="margin:0 0 4px;font-size:10px;font-weight:700;color:#a0726a;letter-spacing:3px;text-transform:uppercase;">Enquiry Received ✓</p>
    <h2 style="margin:4px 0 6px;font-size:28px;font-weight:900;color:#8b2e1e;">${data.enquiryNumber}</h2>
    <p style="margin:0 0 24px;font-size:14px;color:#7a5550;">Keep this number for your records.</p>

    <table width="100%" cellpadding="0" cellspacing="0" style="background:#fdf4ef;border-radius:16px;padding:20px 24px;margin-bottom:20px;">
      <tr><td colspan="2" style="padding-bottom:12px;font-size:10px;font-weight:700;color:#a0726a;letter-spacing:3px;text-transform:uppercase;">Your enquiry details</td></tr>
      ${detailRow("Name", data.customerName)}
      ${detailRow("Phone", data.customerPhone)}
      ${detailRow("Service", data.serviceType)}
      ${detailRow("Event / Delivery Date", formatDate(data.eventDate))}
      ${detailRow("Number of Pax", String(data.guestCount))}
      ${detailRow("Address", addressLine)}
    </table>

    <p style="margin:0 0 20px;font-size:13px;color:#7a5550;line-height:1.6;">We have received your enquiry and will be in touch via WhatsApp to confirm the details and pricing.</p>
  `;

  await transporter.sendMail({
    from: `"Choo Choo Chilli" <${FROM_ADDRESS}>`,
    to: data.customerEmail,
    subject: `Enquiry received — ${data.enquiryNumber} | Choo Choo Chilli`,
    html: emailWrapper(body),
  });
}
