export async function POST() {
  const secret = process.env.STRIPE_SECRET_KEY;
  const price = process.env.STRIPE_PRICE_RESEARCHER;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://saas.quantumaffinitygravity.com";

  if (!secret || !price) {
    return Response.json(
      {
        error: {
          code: "billing_not_configured",
          message:
            "Stripe checkout is not configured yet. Set STRIPE_SECRET_KEY and STRIPE_PRICE_RESEARCHER in the deployment environment to enable the Researcher tier.",
        },
      },
      { status: 503 }
    );
  }

  const params = new URLSearchParams({
    mode: "subscription",
    "line_items[0][price]": price,
    "line_items[0][quantity]": "1",
    success_url: `${appUrl}/dashboard?checkout=success`,
    cancel_url: `${appUrl}/pricing?checkout=cancelled`,
  });

  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });
  const data = (await res.json()) as { url?: string; error?: { message?: string } };
  if (!res.ok || !data.url) {
    return Response.json(
      {
        error: {
          code: "stripe_error",
          message: data.error?.message ?? "Stripe rejected the checkout session request.",
        },
      },
      { status: 502 }
    );
  }
  return Response.json({ url: data.url });
}
