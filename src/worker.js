// Menerima formulir lalu meneruskannya ke Telegram. Token disimpan di Cloudflare, bukan di sini.
async function kirim(request, env) {
  const d = Object.fromEntries(await request.formData());
  if (d.bot) return new Response("ok");
  if (!d.nama || !d.whatsapp) return new Response("Data kurang", { status: 400 });

  const pesan = [
    { belajar: "Pendaftar belajar animasi", bisnis: "Endorse & bisnis" }[d["form-name"]] || "Request cerita",
    "Nama: " + d.nama.slice(0, 80),
    "WA: " + d.whatsapp.slice(0, 20),
    d.topik && "Topik: " + d.topik.slice(0, 40),
    d.pesan && "Pesan: " + d.pesan.slice(0, 1500),
    d.paket && "Paket: " + d.paket.slice(0, 80),
    d.cerita && "Cerita: " + d.cerita.slice(0, 3500),
  ].filter(Boolean).join("\n");

  const r = await fetch(`https://api.telegram.org/bot${env.TG_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: env.TG_CHAT_ID, text: pesan }),
  });
  return new Response(r.ok ? "ok" : "gagal", { status: r.ok ? 200 : 502 });
}

export default {
  async fetch(request, env) {
    if (request.method === "POST" && new URL(request.url).pathname === "/kirim") return kirim(request, env);
    return env.ASSETS.fetch(request);
  },
};
