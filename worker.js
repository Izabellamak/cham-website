const RECIPIENT = "izabellamakukha@gmail.com";
const SENDER = "contact@cham.au";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

function clean(value, max = 500) {
  return String(value ?? "").trim().slice(0, max);
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // English is the primary language at the root URL; French lives at /fr/.
    if (url.pathname === "/index-en.html" || url.pathname === "/en" || url.pathname === "/en/") {
      url.pathname = "/";
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname === "/index.html") {
      url.pathname = "/fr/";
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname === "/") {
      url.pathname = "/index-en.html";
      return env.ASSETS.fetch(new Request(url, request));
    }
    if (url.pathname === "/fr" || url.pathname === "/fr/") {
      url.pathname = "/index.html";
      return env.ASSETS.fetch(new Request(url, request));
    }
    if (url.pathname === "/api/demo-request") {
      if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);
      const contentType = request.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) return json({ error: "Invalid request." }, 415);

      let data;
      try {
        const raw = await request.text();
        if (raw.length > 10000) return json({ error: "Request too large." }, 413);
        data = JSON.parse(raw);
      } catch {
        return json({ error: "Invalid request." }, 400);
      }

      // Honeypot: silently accept automated submissions without sending email.
      if (clean(data.website, 200)) return json({ ok: true });

      const name = clean(data.name, 120);
      const email = clean(data.email, 254);
      const hotel = clean(data.hotel, 160);
      const rooms = clean(data.rooms, 40);
      const priority = clean(data.priority, 1200);
      const language = data.language === "en" ? "en" : "fr";

      if (!name || !hotel || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return json({ error: language === "en" ? "Please check the required fields." : "Veuillez vérifier les champs obligatoires." }, 400);
      }

      const labels = language === "en"
        ? { title: "New CHAM demo request", name: "Name", email: "Email", hotel: "Hotel or group", rooms: "Number of rooms", priority: "Priority" }
        : { title: "Nouvelle demande de démonstration CHAM", name: "Nom", email: "E-mail", hotel: "Hôtel ou groupe", rooms: "Nombre de chambres", priority: "Priorité" };
      const rows = [
        [labels.name, name],
        [labels.email, email],
        [labels.hotel, hotel],
        [labels.rooms, rooms || (language === "en" ? "Not specified" : "Non précisé")],
        [labels.priority, priority || (language === "en" ? "Not specified" : "Non précisée")],
      ];
      const textBody = rows.map(([label, value]) => label + ": " + value).join("\n");
      const htmlBody = "<h2>" + escapeHtml(labels.title) + "</h2><table>" +
        rows.map(([label, value]) => "<tr><th align=\"left\">" + escapeHtml(label) +
          "</th><td>" + escapeHtml(value).replace(/\n/g, "<br>") + "</td></tr>").join("") +
        "</table>";

      try {
        const message = {
          from: SENDER,
          replyTo: email,
          subject: labels.title + " — " + hotel,
          text: textBody,
          html: htmlBody,
        };
        await Promise.all([
          env.EMAIL.send({ ...message, to: RECIPIENT }),
          env.EMAIL_DIANE.send({ ...message, to: "dianeprimato@gmail.com" }),
        ]);
        return json({ ok: true });
      } catch (error) {
        console.error("Demo request email failed:", error?.name || "EmailError");
        return json({ error: language === "en"
          ? "We couldn't send your request right now. Please try again or email contact@cham.au."
          : "Votre demande n’a pas pu être envoyée. Réessayez ou écrivez à contact@cham.au." }, 502);
      }
    }

    return env.ASSETS.fetch(request);
  },
};
