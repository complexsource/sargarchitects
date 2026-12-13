import { chromium } from "playwright";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
const url = "http://localhost:3196";
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "dev", "-p", "3196", "-H", "localhost"],
  {
    env: {
      ...process.env,
      NEXT_PUBLIC_SITE_URL: url,
      NEXT_PUBLIC_GTM_ID: "GTM-TEST",
      RESEND_API_KEY: "mock",
      MAIL_FROM: "demo@example.com",
    },
    stdio: "inherit",
  },
);
const b = await chromium.launch();
try {
  for (let i = 0; i < 90; i++) {
    if (
      await fetch(url + "/contact")
        .then((r) => r.ok)
        .catch(() => false)
    )
      break;
    await delay(500);
  }
  const p = await b.newPage();
  p.setDefaultTimeout(10000);
  let tags = 0;
  await p.route("https://www.googletagmanager.com/**", (route) => {
    tags++;
    return route.fulfill({
      contentType: "application/javascript",
      body: "/* test */",
    });
  });
  await p.route("**/api/enquiry", (route) =>
    route.request().method() === "GET"
      ? route.continue()
      : route.fulfill({
          json: { ok: true, confirmation: true, reference: "SARG-TEST" },
        }),
  );
  await p.goto(url + "/contact");
  await p.getByText("Customise Preferences", { exact: true }).waitFor();
  assert.equal(tags, 0);
  await p.getByText("Customise Preferences", { exact: true }).click();
  await p.getByLabel("Analytics", { exact: true }).check();
  await p.getByText("Save Preferences").click();
  await p.waitForFunction(() =>
    window.dataLayer?.some((x) => x.event === "page_view"),
  );
  await p.locator("[name=name]").fill("Test Visitor");
  await p.locator("[name=email]").fill("visitor@example.com");
  await p.locator("textarea").fill("Unique private project details");
  await p.getByText("Send request").click();
  await p.waitForFunction(() =>
    window.dataLayer.some((x) => x.event === "consultation_request"),
  );
  await p
    .locator("form [role=status]")
    .filter({ hasText: "SARG-TEST" })
    .waitFor();
  assert(tags > 0);
  const events = await p.evaluate(() => JSON.stringify(window.dataLayer));
  assert(!/visitor@example|Unique private|Test Visitor/.test(events));
  await p.getByRole("button", { name: "Cookie settings" }).click();
  await Promise.all([
    p.waitForEvent("load"),
    p.getByText("Reject All").click(),
  ]);
  await p.waitForLoadState("networkidle");
  assert(
    await p.evaluate(
      () =>
        !window.dataLayer &&
        JSON.parse(localStorage.getItem("sarg.preferences.v1")).analytics ===
          false,
    ),
  );
  console.log("Mock GTM consent, conversion, redaction and withdrawal passed");
} finally {
  await b.close();
  if (process.platform === "win32")
    spawn("taskkill", ["/pid", String(server.pid), "/t", "/f"]);
  else server.kill();
}
