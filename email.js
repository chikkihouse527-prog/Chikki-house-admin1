// File location in your project: lib/email.js
// Install first:  npm install nodemailer
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD }, // Gmail app password, not your normal password
});

export async function sendTrackingEmails(order, shipment) {
  const link = `${process.env.TRACKING_URL_BASE}${shipment.awb}`; // e.g. your courier's tracking page URL
  const text =
    `Hi ${order.customer.name},\n\nYour order #${order.id} has been shipped.\n` +
    `Courier: ${shipment.courier}\nTracking number (AWB): ${shipment.awb}\nTrack here: ${link}\n\nThank you!`;

  // Email to the customer
  await transporter.sendMail({
    from: `"Namma Ooru VIBE" <${process.env.GMAIL_USER}>`,
    to: order.customer.email,
    subject: `Your order #${order.id} has shipped`,
    text,
  });

  // Copy to you (the seller)
  await transporter.sendMail({
    from: process.env.GMAIL_USER,
    to: process.env.SELLER_EMAIL,
    subject: `Shipped: order #${order.id} (AWB ${shipment.awb})`,
    text: `Customer: ${order.customer.name} (${order.customer.email})\n\n${text}`,
  });
}
