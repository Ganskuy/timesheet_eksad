import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
test("Administrator creates an account; owner records, edits and deletes time", async ({
  page,
}) => {
  const email = randomUUID() + "@example.test",
    password = randomUUID();
  await page.goto("/");
  await page
    .getByLabel("Email", { exact: true })
    .fill(process.env.ADMIN_EMAIL!);
  await page
    .getByLabel("Password", { exact: true })
    .fill(process.env.ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByRole("link", { name: "Users", exact: true }).click();
  await page.getByRole("button", { name: "Create user" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Name", { exact: true }).fill("Browser analyst");
  await dialog.getByLabel("Email").fill(email);
  await dialog.getByLabel("Initial password").fill(password);
  await dialog.getByRole("button", { name: "Save user" }).click();
  await expect(dialog).toHaveCount(0);
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(
    page.getByRole("link", { name: "Users", exact: true }),
  ).toHaveCount(0);
  for (const [activity, minutes] of [
    ["Browser review", "90"],
    ["Browser notes", "30"],
  ]) {
    await page.getByRole("button", { name: "Record activity" }).click();
    await dialog.getByLabel("Work date").fill("2026-02-28");
    await dialog.getByLabel("Activity", { exact: true }).fill(activity);
    await dialog.getByLabel("Duration (minutes)").fill(minutes);
    await dialog.getByRole("button", { name: "Save entry" }).click();
    await expect(dialog).toHaveCount(0);
  }
  await expect(page.locator("article").first()).toContainText("2h 00m");
  await page.reload();
  await expect(page.locator("article").first()).toContainText("2h 00m");
  await page
    .getByRole("row")
    .filter({ hasText: "Browser review" })
    .getByRole("button", { name: "Edit" })
    .click();
  await dialog.getByLabel("Duration (minutes)").fill("60");
  await dialog.getByRole("button", { name: "Save entry" }).click();
  await expect(page.locator("article").first()).toContainText("1h 30m");
  await page
    .getByRole("row")
    .filter({ hasText: "Browser notes" })
    .getByRole("button", { name: "Delete" })
    .click();
  await dialog.getByRole("button", { name: "Confirm delete" }).click();
  await expect(page.locator("article").first()).toContainText("1h 00m");
  await page.getByRole("link", { name: "Reports" }).click();
  await expect(
    page.getByRole("cell", { name: "60", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("cell", { name: "1h 00m", exact: true })).toBeVisible();
  await expect(page.getByText("60 min (1h 00m)", { exact: true })).toBeVisible();
  const artifacts=process.env.SCREENSHOT_DIR;
  if(artifacts){
    await mkdir(artifacts,{recursive:true});
    await page.screenshot({path:resolve(artifacts,"authorized-report.png"),fullPage:true});
  }
  await page.getByLabel("From", { exact: true }).fill("2026-03-01");
  await expect(
    page.getByText("No recorded time for this period."),
  ).toBeVisible();
  await page.getByRole("link", { name: "Overview", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Overview", exact: true })).toBeVisible();
  await expect(page.getByLabel("From", { exact: true })).toHaveValue("");
  await page.getByRole("link", { name: "Reports", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Reports", exact: true })).toBeVisible();
  await expect(page.getByLabel("From", { exact: true })).toHaveValue("2026-03-01");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("link", { name: "Reports" })).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
});

test("Account administration enforces duplicate email, role changes and session revocation", async ({page,browser})=>{
 const email=randomUUID()+"@example.test",password=randomUUID(),name="Role check "+email.slice(0,8);
 await page.goto("/");
 await page.getByLabel("Email",{exact:true}).fill(process.env.ADMIN_EMAIL!);
 await page.getByLabel("Password",{exact:true}).fill(process.env.ADMIN_PASSWORD!);
 await page.getByRole("button",{name:"Sign in"}).click();
 await page.getByRole("link",{name:"Users",exact:true}).click();
 const dialog=page.getByRole("dialog");
 async function fillUser(){
  await page.getByRole("button",{name:"Create user"}).click();
  await dialog.getByLabel("Name",{exact:true}).fill(name);
  await dialog.getByLabel("Email").fill(email);
  await dialog.getByLabel("Initial password").fill(password);
  await dialog.getByRole("button",{name:"Save user"}).click();
 }
 await fillUser();await expect(dialog).toHaveCount(0);
 await fillUser();await expect(dialog.getByRole("alert")).toContainText("Email is already registered");
 await dialog.getByRole("button",{name:"Close dialog"}).click();
 const context=await browser.newContext({baseURL:process.env.TEST_URL});
 try{
  const owner=await context.newPage();await owner.goto("/");
  await owner.getByLabel("Email",{exact:true}).fill(email);await owner.getByLabel("Password",{exact:true}).fill(password);
  await owner.getByRole("button",{name:"Sign in"}).click();await expect(owner.getByRole("heading",{name:"Overview"})).toBeVisible();
  const row=page.getByRole("row").filter({hasText:email});
  while(await row.count()===0){
    const loaded=page.waitForResponse(r=>r.url().includes("/api/users?"));
    await page.getByRole("button",{name:"Next"}).click();await loaded;
    await expect(page.getByRole("table").getByRole("row").nth(1)).toBeVisible();
  }
  await row.getByRole("button",{name:"Edit"}).click();await dialog.getByLabel("Role").selectOption("ADMIN");await dialog.getByRole("button",{name:"Save user"}).click();
  await expect(dialog).toHaveCount(0);await owner.reload();await expect(owner.getByRole("link",{name:"Users",exact:true})).toBeVisible();
  await row.getByRole("button",{name:"Edit"}).click();await dialog.getByLabel("Status").selectOption("false");await dialog.getByRole("button",{name:"Save user"}).click();
  await expect(dialog).toHaveCount(0);await owner.reload();await expect(owner.getByRole("heading",{name:"Sign in"})).toBeVisible();
 }finally{await context.close();}
});
