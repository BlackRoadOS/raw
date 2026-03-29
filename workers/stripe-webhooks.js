// worker.js
var worker_default = {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": "*" } });
    }
    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "POST only" }), { status: 405 });
    }
    const body = await request.text();
    let event;
    try {
      event = JSON.parse(body);
    } catch {
      return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400 });
    }
    const type = event.type || "unknown";
    const obj = event.data && event.data.object || {};
    const cd = obj.customer_details || {};
    const addr = cd.address || {};
    const email = obj.customer_email || cd.email || obj.email || null;
    const name = cd.name || obj.name || null;
    const phone = cd.phone || obj.phone || null;
    const city = addr.city || null;
    const country = addr.country || null;
    const customer_id = obj.customer || obj.id || null;
    const amount = obj.amount_total || obj.amount || null;
    const currency = obj.currency || null;
    const status = obj.status || obj.payment_status || null;
    const created_at = event.created ? new Date(event.created * 1e3).toISOString() : (/* @__PURE__ */ new Date()).toISOString();
    try {
      await env.DB.prepare(
        "INSERT OR IGNORE INTO stripe_events (event_id, event_type, created_at, customer_id, email, name, phone, city, country, product, amount, currency, status, raw_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
      ).bind(
        event.id || "unknown",
        type,
        created_at,
        customer_id,
        email,
        name,
        phone,
        city,
        country,
        null,
        amount,
        currency,
        status,
        body
      ).run();
      if (email) {
        await env.DB.prepare(
          "INSERT INTO customers (customer_id, email, name, phone, city, country) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(email) DO UPDATE SET customer_id = COALESCE(excluded.customer_id, customers.customer_id), name = COALESCE(excluded.name, customers.name), phone = COALESCE(excluded.phone, customers.phone), city = COALESCE(excluded.city, customers.city), country = COALESCE(excluded.country, customers.country), last_seen = CURRENT_TIMESTAMP, total_events = customers.total_events + 1"
        ).bind(customer_id, email, name, phone, city, country).run();
      }
      return new Response(JSON.stringify({ received: true, type, email }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    } catch (e) {
      return new Response(JSON.stringify({ error: e.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }
  }
};
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map

