// Stand-in for the Resend API, so the contact form tests never send real email.
// POST /emails records the request (or rejects it when the subject contains "RECHAZAR").
// GET /emails returns everything recorded.
import { createServer } from "node:http";

const received = [];

createServer(async (req, res) => {
  const reply = (status, body) => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(body));
  };
  if (req.url !== "/emails") return reply(200, {});
  if (req.method === "GET") return reply(200, received);

  let raw = "";
  for await (const chunk of req) raw += chunk;
  const body = JSON.parse(raw);
  if (body.subject.includes("RECHAZAR")) {
    return reply(403, { name: "validation_error", message: "RESEND says the domain is not verified" });
  }
  received.push({ authorization: req.headers.authorization, body });
  reply(200, { id: `fake-${received.length}` });
}).listen(Number(process.env.PORT), "127.0.0.1");
