// File location in your project: lib/nimbuspost.js
// IMPORTANT: confirm the base URL, auth headers and field names against the API docs
// shown in your NimbusPost panel (Settings -> API). Lines marked CONFIRM may differ.

const BASE_URL = process.env.NIMBUSPOST_BASE_URL || "https://api.nimbuspost.com/v1"; // CONFIRM

export async function createNimbusPostShipment(order) {
  const body = {
    order_number: String(order.id),
    payment_type: "prepaid",
    order_amount: order.subtotal + (order.shipping || 0),
    shipping_charges: order.shipping || 0,
    package_weight: Math.round((order.weightKg || 0.5) * 1000), // grams
    package_length: 15, package_breadth: 12, package_height: 8, // cm - adjust to your box
    consignee: {
      name: order.customer.name,
      address: order.customer.address,
      city: order.customer.city,
      state: order.customer.state,
      pincode: order.customer.pincode,
      phone: order.customer.phone,
      email: order.customer.email,
    },
    pickup: { warehouse_name: process.env.NIMBUSPOST_WAREHOUSE_NAME }, // the name you tagged the warehouse with
    order_items: order.items.map((i) => ({
      name: i.name, qty: i.qty, price: i.price, sku: i.sku || i.name,
    })),
  };

  const res = await fetch(`${BASE_URL}/shipments`, { // CONFIRM endpoint
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "NP-API-KEY": process.env.NIMBUSPOST_API_KEY,        // CONFIRM header names
      "NP-API-SECRET": process.env.NIMBUSPOST_API_SECRET,  // CONFIRM
    },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  if (!res.ok || data.status === false) {
    throw new Error("NimbusPost error: " + JSON.stringify(data));
  }
  // CONFIRM response field names:
  return {
    awb: data.data?.awb_number,
    courier: data.data?.courier_name,
    raw: data,
  };
}
