// File location in your project: app/api/razorpay-webhook/route.js  (Next.js App Router)
import crypto from "crypto";
import { createNimbusPostShipment } from "@/lib/nimbuspost";
import { sendTrackingEmails } from "@/lib/email";

export const runtime = "nodejs";

// TODO 1: replace with a lookup in YOUR database/admin store.
// Must return: { id, razorpayOrderId, awb, customer: { name, email, phone, address, city, state, pincode },
//                items: [{ name, qty, price, sku }], weightKg, subtotal, shipping }
async function getOrderByRazorpayOrderId(razorpayOrderId) {
  throw new Error("Connect this to your orders database");
}

// TODO 2: replace with an update in YOUR database (save AWB, courier, status = "shipped").
async function saveShipment(order, shipment) {
  throw new Error("Connect this to your orders database");
}

function validSignature(rawBody, signature) {
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
    .update(rawBody)
    .digest("hex");
  if (!signature || signature.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

export async function POST(req) {
  const rawBody = await req.text();
  if (!validSignature(rawBody, req.headers.get("x-razorpay-signature"))) {
    return new Response("Invalid signature", { status: 401 });
  }

  const event = JSON.parse(rawBody);
  if (event.event !== "payment.captured") return Response.json({ ok: true });

  const payment = event.payload.payment.entity;
  const order = await getOrderByRazorpayOrderId(payment.order_id);
  if (!order) return new Response("Order not found", { status: 404 }); // Razorpay will retry

  if (order.awb) return Response.json({ ok: true, note: "already shipped" }); // no duplicates

  const shipment = await createNimbusPostShipment(order);
  await saveShipment(order, shipment);
  await sendTrackingEmails(order, shipment);

  return Response.json({ ok: true });
}
