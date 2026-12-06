// GET /api/domain?name=brightnest&tlds=com,io,ai — server-side batch domain check.
// .com/.net via Verisign RDAP (authoritative registry). Other TLDs via rdap.org
// bootstrap; anything unconfirmed is returned as "unknown", never guessed.
export async function onRequestGet({ request }) {
  const url = new URL(request.url);
  const name = (url.searchParams.get("name") || "").toLowerCase().replace(/[^a-z0-9-]/g, "");
  const tlds = (url.searchParams.get("tlds") || "com").split(",").map(s => s.trim()).filter(Boolean).slice(0, 10);
  if (!name) return Response.json({ error: "name required" }, { status: 400 });
  async function check(tld) {
    const domain = `${name}.${tld}`;
    const endpoint = (tld === "com" || tld === "net")
      ? `https://rdap.verisign.com/${tld}/v1/domain/${domain}`
      : `https://rdap.org/domain/${domain}`;
    try {
      const r = await fetch(endpoint, { redirect: "follow", signal: AbortSignal.timeout(6000), headers: { Accept: "application/rdap+json" } });
      if (r.status === 404) return { domain, status: "avail", label: "Likely available" };
      if (r.ok) return { domain, status: "taken", label: "Registered" };
    } catch { /* fall through */ }
    return { domain, status: "unknown", label: "Check at registrar" };
  }
  const results = await Promise.all(tlds.map(check));
  return Response.json({ name, results }, { headers: { "Cache-Control": "public, max-age=300" } });
}
