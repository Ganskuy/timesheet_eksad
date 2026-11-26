import { expect, test } from "@playwright/test";

for (const role of ["ADMIN", "USER"] as const) {
  test(`Swagger signs in as ${role} with automatic CSRF`, async ({ page }) => {
    await page.goto("/swagger-ui/index.html");
    const operation = page
      .locator(".opblock")
      .filter({ has: page.locator('[data-path="/api/auth/login"]') });
    await operation.locator(".opblock-summary-control").click();
    await operation.getByRole("button", { name: "Try it out" }).click();
    await operation.locator("textarea").fill(
      JSON.stringify({
        email: process.env[`${role}_EMAIL`],
        password: process.env[`${role}_PASSWORD`],
      }),
    );

    const login = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === "/api/auth/login" &&
        response.request().method() === "POST",
    );
    await operation.getByRole("button", { name: "Execute" }).click();

    const response = await login;
    expect(response.status()).toBe(200);
    expect((await response.json()).role).toBe(role);
    const me = await page.request.get("/api/me");
    expect(me.ok()).toBe(true);
    expect((await me.json()).role).toBe(role);
  });
}
