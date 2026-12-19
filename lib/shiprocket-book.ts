import { pickup, shiprocket, shiprocketMode } from "@/lib/shiprocket";
import { mockAwb } from "@/lib/shiprocket-mock";
import type { Parcel } from "@/lib/shipping";

// Backend, Node runtime only. Books (or re-books) one order with the chosen courier on Shiprocket:
// creates the Shiprocket order once, cancels the old AWB when the admin changes courier, assigns the new AWB
// and asks for a pickup. In "test" mode (no Shiprocket login, development) it returns a TEST AWB instead.

export type BookingOrder = {
  order_number: string;
  created_at: string;
  name: string;
  phone: string;
  email: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  pincode: string;
  payment_method: "prepaid" | "cod";
  subtotal: number;
  discount: number;
  total: number;
  awb: string | null;
  shiprocket_order_id: string | null;
  shipment_id: string | null;
  items: { name: string; sku: string; qty: number; price: number }[];
};

export type Booking = { awb: string; courier_name: string; shiprocket_order_id: string | null; shipment_id: string | null };

async function createShipment(order: BookingOrder, parcel: Parcel): Promise<{ orderId: string; shipmentId: string }> {
  const { location, channelId } = pickup();
  const body = await shiprocket<{ order_id?: number; shipment_id?: number }>("/orders/create/adhoc", {
    method: "POST",
    body: {
      order_id: order.order_number,
      order_date: order.created_at.slice(0, 16).replace("T", " "),
      pickup_location: location,
      ...(channelId ? { channel_id: channelId } : {}),
      billing_customer_name: order.name,
      billing_last_name: "",
      billing_address: order.address_line1,
      billing_address_2: order.address_line2 ?? "",
      billing_city: order.city,
      billing_state: order.state,
      billing_pincode: order.pincode,
      billing_country: "India",
      billing_email: order.email,
      billing_phone: order.phone,
      shipping_is_billing: true,
      order_items: order.items.map((i) => ({ name: i.name, sku: i.sku, units: i.qty, selling_price: i.price })),
      payment_method: order.payment_method === "cod" ? "COD" : "Prepaid",
      sub_total: order.subtotal - order.discount,
      total_discount: 0,
      length: parcel.length_cm,
      breadth: parcel.breadth_cm,
      height: parcel.height_cm,
      weight: parcel.weight_kg,
    },
  });
  if (!body.order_id || !body.shipment_id) throw new Error("Shiprocket did not return a shipment");
  return { orderId: String(body.order_id), shipmentId: String(body.shipment_id) };
}

/** `onOldAwbCancelled` runs right after Shiprocket cancels the previous AWB, so the order never keeps a dead one. */
export async function bookCourier(
  order: BookingOrder,
  parcel: Parcel,
  courierId: number,
  courierName: string,
  onOldAwbCancelled?: () => Promise<void>,
): Promise<Booking> {
  const mode = shiprocketMode();
  if (mode === "off") throw new Error("Shiprocket is not connected. Enter the AWB by hand.");
  if (mode === "test") {
    return { awb: mockAwb(courierId), courier_name: courierName, shiprocket_order_id: null, shipment_id: null };
  }

  let { shiprocket_order_id, shipment_id } = order;
  if (!shipment_id) {
    const created = await createShipment(order, parcel);
    shiprocket_order_id = created.orderId;
    shipment_id = created.shipmentId;
  } else if (order.awb) {
    await shiprocket("/orders/cancel/shipment/awbs", { method: "POST", body: { awbs: [order.awb] } });
    await onOldAwbCancelled?.();
  }

  type Assign = { response?: { data?: { awb_code?: string; courier_name?: string } }; message?: string };
  const assigned = await shiprocket<Assign>("/courier/assign/awb", {
    method: "POST",
    body: { shipment_id, courier_id: courierId },
  });
  const awb = assigned.response?.data?.awb_code;
  if (!awb) throw new Error(`Courier did not accept the parcel: ${String(assigned.message ?? "").slice(0, 120)}`);

  await shiprocket("/courier/generate/pickup", { method: "POST", body: { shipment_id: [shipment_id] } }).catch((error) =>
    console.error("shiprocket pickup", error instanceof Error ? error.message : "failed"),
  );
  return { awb, courier_name: assigned.response?.data?.courier_name || courierName, shiprocket_order_id, shipment_id };
}

/** Latest courier status text for an AWB ("" when unknown). Test AWBs have no live status. */
export async function trackAwb(awb: string): Promise<string> {
  if (awb.startsWith("TEST") || shiprocketMode() !== "live") return "";
  type Track = { tracking_data?: { shipment_track?: { current_status?: string }[] } };
  const body = await shiprocket<Track>(`/courier/track/awb/${encodeURIComponent(awb)}`);
  return body.tracking_data?.shipment_track?.[0]?.current_status ?? "";
}
