import { POST, GET } from "../app/api/enquiry/route";
import { base } from "../lib";
import assert from "node:assert/strict";
import nodemailer from "nodemailer";
async function test() {
  const inbox = "studio@example.com";
  process.env.ENQUIRY_TO = inbox;
  delete process.env.SMTP_USER;
  delete process.env.SMTP_PASS;
  delete process.env.RESEND_API_KEY;
  delete process.env.MAIL_FROM;
  const send = async (
    message = "Test message",
    origin = base,
    website = "",
    source = "local",
  ) => {
    const body = JSON.stringify({
      name: "<Example>",
      email: "client@example.com",
      topic: "Architecture",
      message,
      kind: "Consultation",
      website,
    });
    return POST(
      new Request(base + "/api/enquiry", {
        method: "POST",
        headers: {
          origin,
          "content-type": "application/json",
          "content-length": String(Buffer.byteLength(body)),
          "x-forwarded-for": source,
        },
        body,
      }),
    );
  };
  assert.equal((await GET().json()).enabled, false);
  assert.equal((await send(undefined, "https://example.org")).status, 403);
  assert.equal((await send(undefined, base, "spam")).status, 400);
  assert.equal((await send()).status, 503);
  process.env.SMTP_USER = inbox;
  process.env.SMTP_PASS = "mock";
  const calls: any[] = [];
  let fail = 0;
  Object.assign(nodemailer, {
    createTransport: (options: any) => {
      assert.equal(options.host, "smtp.hostinger.com");
      assert.equal(options.secure, true);
      assert.equal(options.port, 465);
      return {
        sendMail: async (m: any) => {
          calls.push(m);
          if (calls.length === fail) throw Error("mock failure");
          return { accepted: [m.to] };
        },
      };
    },
  });
  assert.equal((await GET().json()).enabled, true);
  const first = await (await send()).json();
  assert(
    first.ok &&
      first.confirmation &&
      /^SARG-[A-F0-9]{8}$/.test(first.reference),
  );
  assert.equal(calls.length, 2);
  assert.equal(calls[0].replyTo, "client@example.com");
  assert.equal(calls[0].to, inbox);
  assert.match(calls[0].html, /&lt;Example&gt;/);
  assert.match(calls[0].text, /Test message/);
  assert.equal(calls[1].to, "client@example.com");
  assert.equal(calls[1].replyTo, inbox);
  assert(!calls[1].html.includes("Test message"));
  assert(
    calls.every(
      (m) =>
        m.subject.includes(first.reference) &&
        m.attachments[0].content.length > 0,
    ),
  );
  assert.equal((await send()).status, 409);
  fail = 4;
  const partial = await (await send("Another message")).json();
  assert(partial.ok && !partial.confirmation);
  assert.equal((await send()).status, 429);
  fail = 5;
  assert.equal((await send("Third message", base, "", "other")).status, 502);
  assert.equal(calls.length, 5);
  delete process.env.SMTP_PASS;
  process.env.RESEND_API_KEY = "mock";
  process.env.MAIL_FROM = "test@example.com";
  let count = 0;
  global.fetch = async (url, opts) => {
    assert.equal(url, "https://api.resend.com/emails");
    const payload = JSON.parse(String(opts?.body));
    assert(payload.to[0] === (!count ? inbox : "other@example.com"));
    count++;
    return new Response("{}");
  };
  const body = JSON.stringify({
    name: "Another client",
    email: "other@example.com",
    topic: "Architecture",
    message: "Test message",
    kind: "Consultation",
    website: "",
  });
  const result = await POST(
    new Request(base + "/api/enquiry", {
      method: "POST",
      headers: {
        origin: base,
        "content-type": "application/json",
        "content-length": String(body.length),
        "x-forwarded-for": "second",
      },
      body,
    }),
  );
  assert.equal(result.status, 200);
  assert.equal(count, 2);
  console.log(
    "Mock Hostinger and Resend deliveries, redaction, reply addresses, partial failure and limits passed",
  );
}
test();
