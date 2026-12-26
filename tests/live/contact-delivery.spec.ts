import { test, expect } from "@playwright/test";
import { translations } from "../../src/lib/translations";

const { es } = translations;
const apiKey = process.env.RESEND_API_KEY;

async function resend(path: string) {
  const res = await fetch(`https://api.resend.com${path}`, { headers: { Authorization: `Bearer ${apiKey}` } });
  if (!res.ok) throw new Error(`Resend GET ${path} answered ${res.status}. The key needs full access to read emails.`);
  return res.json();
}

test("a message from the live form reaches the organizers' mail server", async ({ page }) => {
  expect(apiKey, "RESEND_API_KEY is not set").toBeTruthy();
  await resend("/emails?limit=1"); // fail on a bad key before sending anything

  const name = `PRUEBA ${Date.now()}`;
  await page.goto("/contact");
  await page.getByLabel(es.nameLabel).fill(name);
  await page.getByLabel(es.emailLabel).fill("notificaciones@cloudnativesdq.org");
  await page.getByLabel(es.messageLabel).fill("Prueba automática del formulario de contacto. Puedes ignorarla.");
  await page.waitForTimeout(3100); // past the form's minimum fill time
  await page.getByRole("button", { name: es.sendButton }).click();
  await expect(page.getByRole("heading", { name: es.successMessage })).toBeVisible({ timeout: 30_000 });

  let id: string | undefined;
  await expect
    .poll(
      async () => {
        const { data } = await resend("/emails?limit=100");
        id = data.find((e: { subject: string }) => e.subject.endsWith(name))?.id;
        return id;
      },
      { message: "the site reported success, but Resend has no such email", timeout: 60_000 },
    )
    .toBeTruthy();

  const pending = ["queued", "sent", "delivery_delayed"];
  await expect
    .poll(async () => pending.includes((await resend(`/emails/${id}`)).last_event), {
      message: "still not delivered",
      timeout: 120_000,
      intervals: [5_000],
    })
    .toBe(false);

  // A Google group can accept a message and bounce it moments later, so look again.
  await page.waitForTimeout(45_000);
  const email = await resend(`/emails/${id}`);
  expect(email.last_event, `organizers@ did not accept the message: ${email.bounce?.message ?? ""}`).toBe("delivered");
});
