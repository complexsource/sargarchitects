import { POST } from "../app/api/enquiry/route";
import { base } from "../lib";
import assert from "node:assert/strict";
async function test() {
  process.env.RESEND_API_KEY = "mock";
  process.env.MAIL_FROM = "test@example.com";
  let calls = 0;
  global.fetch = async (url, opts) => {
    assert.equal(url, "https://api.resend.com/emails");
    const payload = JSON.parse(String(opts?.body));
    assert.equal(payload.reply_to, "client@example.com");
    assert.match(payload.text, /Test message/);
    return new Response("{}", { status: ++calls === 1 ? 200 : 500 });
  };
  const send = (origin = base, website = "") => {
    const body = JSON.stringify({
      name: "Example",
      email: "client@example.com",
      topic: "Architecture",
      message: "Test message",
      kind: "Consultation",
      website,
    });
    return POST(
      new Request(base + "/api/enquiry", {
        method: "POST",
        headers: {
          origin,
          "content-type": "application/json",
          "content-length": String(body.length),
        },
        body,
      }),
    ).then((r) => r.status);
  };
  assert.equal(await send("https://example.org"), 403);
  assert.equal(await send(base, "spam"), 400);
  assert.equal(await send(), 200);
  assert.equal(await send(), 502);
  delete process.env.RESEND_API_KEY;
  assert.equal(await send(), 503);
  assert.equal(await send(), 503);
  assert.equal(await send(), 429);
  assert.equal(calls, 2);
  console.log("Mock enquiry checks passed");
}
test();
