interface Env {
  DB: D1Database;
  MP_ACCESS_TOKEN?: string;
  MP_WEBHOOK_SECRET?: string;
  APP_ORIGIN?: string;
  PAYMENTS_ENABLED?: string;
}

type CartItem = { productId: string; quantity: number };
type CheckoutBody = {
  customer: {
    name: string; phone: string; date?: string; fulfillment: "Retirada" | "Entrega";
    address?: string; notes?: string;
  };
  items: CartItem[];
};

const json = (data: unknown, status = 200, origin = "*") =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": origin,
      "access-control-allow-methods": "GET,POST,OPTIONS",
      "access-control-allow-headers": "content-type, x-request-id, x-signature",
      "vary": "Origin",
    },
  });

const asText = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

function uuid() {
  return crypto.randomUUID();
}

function cents(value: unknown): number | null {
  return Number.isSafeInteger(value) && Number(value) >= 0 ? Number(value) : null;
}

async function createPreference(env: Env, orderId: string, items: Array<{
  name: string; quantity: number; unit_price: number;
}>, origin: string) {
  if (!env.MP_ACCESS_TOKEN) throw new Error("Mercado Pago ainda não foi configurado no servidor.");
  const response = await fetch("https://api.mercadopago.com/checkout/preferences", {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.MP_ACCESS_TOKEN}`,
      "content-type": "application/json",
      "x-idempotency-key": orderId,
    },
    body: JSON.stringify({
      items: items.map((item) => ({
        title: item.name,
        quantity: item.quantity,
        currency_id: "BRL",
        unit_price: item.unit_price,
      })),
      external_reference: orderId,
      notification_url: `${origin}/api/webhooks/mercadopago`,
      back_urls: {
        success: `${env.APP_ORIGIN || origin}/doce-encanto?pagamento=sucesso&pedido=${orderId}`,
        pending: `${env.APP_ORIGIN || origin}/doce-encanto?pagamento=pendente&pedido=${orderId}`,
        failure: `${env.APP_ORIGIN || origin}/doce-encanto?pagamento=falhou&pedido=${orderId}`,
      },
      auto_return: "approved",
      statement_descriptor: "DOCE ENCANTO",
    }),
  });
  const data = await response.json() as { id?: string; init_point?: string; message?: string };
  if (!response.ok || !data.id || !data.init_point) {
    throw new Error(data.message || "Não foi possível criar o pagamento no Mercado Pago.");
  }
  return { id: data.id, url: data.init_point };
}

async function verifyWebhook(request: Request, secret: string, paymentId: string) {
  const signature = request.headers.get("x-signature") || "";
  const requestId = request.headers.get("x-request-id") || "";
  const parts = Object.fromEntries(signature.split(",").map((part) => {
    const [key, ...rest] = part.trim().split("=");
    return [key, rest.join("=")];
  }));
  if (!parts.ts || !parts.v1 || !requestId) return false;
  const manifest = `id:${paymentId};request-id:${requestId};ts:${parts.ts};`;
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const digest = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(manifest)));
  const expected = Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
  if (expected.length !== parts.v1.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ parts.v1.charCodeAt(i);
  return diff === 0;
}

async function handleWebhook(request: Request, env: Env) {
  if (!env.MP_ACCESS_TOKEN || !env.MP_WEBHOOK_SECRET) return json({ error: "Webhook não configurado." }, 503);
  const url = new URL(request.url);
  const paymentId = url.searchParams.get("data.id") || url.searchParams.get("id");
  if (!paymentId || !(await verifyWebhook(request, env.MP_WEBHOOK_SECRET, paymentId))) {
    return json({ error: "Assinatura inválida." }, 401);
  }
  const response = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`, {
    headers: { authorization: `Bearer ${env.MP_ACCESS_TOKEN}` },
  });
  if (!response.ok) return json({ error: "Não foi possível consultar o pagamento." }, 502);
  const payment = await response.json() as {
    id: number; status: string; external_reference?: string; transaction_amount?: number;
  };
  if (!payment.external_reference) return json({ received: true });
  const order = await env.DB.prepare("SELECT id, total_cents FROM orders WHERE id = ?")
    .bind(payment.external_reference).first<{ id: string; total_cents: number }>();
  if (!order) return json({ received: true });
  const paidAmount = Math.round((payment.transaction_amount || 0) * 100);
  if (payment.status === "approved" && paidAmount === order.total_cents) {
    await env.DB.prepare(
      "UPDATE orders SET payment_status = 'approved', status = 'pago', mp_payment_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
    ).bind(String(payment.id), order.id).run();
  } else if (["rejected", "cancelled", "refunded", "charged_back"].includes(payment.status)) {
    await env.DB.prepare(
      "UPDATE orders SET payment_status = ?, status = ?, mp_payment_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
    ).bind(payment.status, payment.status, String(payment.id), order.id).run();
  }
  return json({ received: true });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const origin = request.headers.get("origin") || "";
    const allowedOrigin = env.APP_ORIGIN || "*";
    if (request.method === "OPTIONS") return new Response(null, {
      headers: {
        "access-control-allow-origin": allowedOrigin,
        "access-control-allow-methods": "GET,POST,OPTIONS",
        "access-control-allow-headers": "content-type, x-request-id, x-signature",
        "access-control-max-age": "86400",
      },
    });
    if (url.pathname === "/api/health" && request.method === "GET") {
      return json({ ok: true, service: "doce-encanto-api" }, 200, allowedOrigin);
    }
    if (url.pathname === "/api/products" && request.method === "GET") {
      const result = await env.DB.prepare(
        "SELECT id, name, category, description, price_cents, image_url, available FROM products ORDER BY name",
      ).all();
      return json({ products: result.results }, 200, allowedOrigin);
    }
    if (url.pathname === "/api/orders" && request.method === "POST") {
      let body: CheckoutBody;
      try { body = await request.json() as CheckoutBody; }
      catch { return json({ error: "Dados do pedido inválidos." }, 400, allowedOrigin); }
      const name = asText(body.customer?.name, 120);
      const phone = asText(body.customer?.phone, 40);
      const fulfillment = body.customer?.fulfillment;
      const address = asText(body.customer?.address, 300);
      const notes = asText(body.customer?.notes, 1000);
      const requestedDate = asText(body.customer?.date, 10);
      if (!name || !phone || !Array.isArray(body.items) || body.items.length < 1 || body.items.length > 30) {
        return json({ error: "Informe seus dados e pelo menos um produto." }, 400, allowedOrigin);
      }
      if (fulfillment !== "Retirada" && fulfillment !== "Entrega") {
        return json({ error: "Forma de recebimento inválida." }, 400, allowedOrigin);
      }
      if (fulfillment === "Entrega" && !address) return json({ error: "Informe o endereço de entrega." }, 400, allowedOrigin);
      const normalized = new Map<string, number>();
      for (const item of body.items) {
        if (!item || typeof item.productId !== "string" || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 50) {
          return json({ error: "Um dos itens do carrinho é inválido." }, 400, allowedOrigin);
        }
        normalized.set(item.productId, (normalized.get(item.productId) || 0) + item.quantity);
      }
      const ids = [...normalized.keys()];
      const placeholders = ids.map(() => "?").join(",");
      const rows = await env.DB.prepare(
        `SELECT id, name, price_cents, available FROM products WHERE id IN (${placeholders})`,
      ).bind(...ids).all<{ id: string; name: string; price_cents: number | null; available: number }>();
      if (rows.results.length !== ids.length) return json({ error: "Produto não encontrado no catálogo." }, 400, allowedOrigin);
      if (rows.results.some((product) => !product.available)) {
        return json({ error: "Há produto indisponível no catálogo. Atualize a página e tente novamente." }, 409, allowedOrigin);
      }
      const items = rows.results.map((product) => ({
        id: product.id,
        name: product.name,
        quantity: normalized.get(product.id) || 0,
        unitCents: cents(product.price_cents),
      }));
      const hasUnpriced = items.some((item) => item.unitCents === null);
      const subtotal = items.reduce((sum, item) => sum + (item.unitCents ?? 0) * item.quantity, 0);
      if (!Number.isSafeInteger(subtotal) || (subtotal <= 0 && !hasUnpriced)) return json({ error: "Total do pedido inválido." }, 400, allowedOrigin);
      const feeSetting = await env.DB.prepare("SELECT value FROM store_settings WHERE key = 'delivery_fee_cents'")
        .first<{ value: string }>();
      const deliveryFee = fulfillment === "Entrega" ? Math.max(0, Number(feeSetting?.value || 0)) : 0;
      const total = subtotal + deliveryFee;
      const orderId = uuid();
      try {
        const paymentsEnabled = false; // Mercado Pago is intentionally left for the owner to connect later.
        const preference = paymentsEnabled && env.MP_ACCESS_TOKEN && !hasUnpriced
          ? await createPreference(env, orderId, [
              ...items.map((item) => ({ name: item.name, quantity: item.quantity, unit_price: (item.unitCents ?? 0) / 100 })),
              ...(deliveryFee > 0 ? [{ name: "Taxa de entrega", quantity: 1, unit_price: deliveryFee / 100 }] : []),
            ], url.origin)
          : null;
        await env.DB.prepare(
          `INSERT INTO orders (id, customer_name, customer_phone, requested_date, fulfillment, address, notes, subtotal_cents, delivery_fee_cents, total_cents, status, payment_status, mp_preference_id, checkout_url)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ).bind(orderId, name, phone, requestedDate || null, fulfillment, address, notes, subtotal, deliveryFee, total,
          preference ? "aguardando_pagamento" : "recebido",
          preference ? "pending" : "awaiting_manual_confirmation",
          preference?.id ?? null, preference?.url ?? null).run();
        for (const item of items) {
          await env.DB.prepare(
            "INSERT INTO order_items (order_id, product_id, product_name, unit_price_cents, quantity, line_total_cents) VALUES (?, ?, ?, ?, ?, ?)",
          ).bind(orderId, item.id, item.name, item.unitCents ?? 0, item.quantity, (item.unitCents ?? 0) * item.quantity).run();
        }
        if (preference) return json({ orderId, checkoutUrl: preference.url }, 201, allowedOrigin);
        const message = [
          "Olá, Doce Encanto! Gostaria de confirmar esta encomenda:",
          "Pedido: " + orderId.slice(0, 8).toUpperCase(),
          ...items.map((item) => item.quantity + "x " + item.name + " — " + (item.unitCents === null ? "sob orçamento" : (item.unitCents * item.quantity / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }))),
          "Subtotal: " + (hasUnpriced ? "sob consulta" : (subtotal / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })),
          "Entrega: " + (fulfillment === "Entrega" ? (deliveryFee / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : "retirada"),
          "Total estimado: " + (hasUnpriced ? "a confirmar com a confeitaria" : (total / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })),
          "Cliente: " + name,
          "WhatsApp: " + phone,
          "Data desejada: " + (requestedDate || "A combinar"),
          "Recebimento: " + fulfillment,
          "Endereço: " + (address || "Não informado"),
          "Observações: " + (notes || "Nenhuma"),
          "Confirme disponibilidade, prazo e forma de pagamento, por favor."
        ].join("\n");
        return json({ orderId, whatsappUrl: "https://wa.me/5562994897943?text=" + encodeURIComponent(message), manualConfirmation: true }, 201, allowedOrigin);
      } catch (error) {
        return json({ error: error instanceof Error ? error.message : "Não foi possível registrar a encomenda." }, 500, allowedOrigin);
      }
    }
    if (url.pathname === "/api/webhooks/mercadopago" && request.method === "POST") {
      return handleWebhook(request, env);
    }
    return json({ error: "Rota não encontrada." }, 404, allowedOrigin);
  },
};
