import { randomUUID } from "node:crypto";
import { expect, test, type APIRequestContext } from "@playwright/test";

async function post(api: APIRequestContext, path: string, data: object) {
  const csrf = await api.get("/api/auth/csrf");
  return api.post(path, {
    data,
    headers: { "X-CSRF-TOKEN": (await csrf.json()).token },
  });
}

test("admin views are personal and user inspection is separate and read-only", async ({
  page,
  browser,
}) => {
  const suffix = randomUUID().slice(0, 8);
  const email = `report-${suffix}@example.test`;
  const password = randomUUID();
  const name = `Report user ${suffix}`;
  const projectName = `Launch ${suffix}`;
  const adminActivity = `Admin activity ${suffix}`;
  const userActivity = `User activity ${suffix}`;

  await page.goto("/");
  await page
    .getByLabel("Email", { exact: true })
    .fill(process.env.ADMIN_EMAIL!);
  await page
    .getByLabel("Password", { exact: true })
    .fill(process.env.ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "Sign in" }).click();
  const navigation = page.getByRole("navigation");
  await expect(navigation.locator(":scope > :nth-child(-n+3)")).toHaveText([
    "Record activity",
    "Add Project",
    "Overview",
  ]);
  await expect(
    navigation.getByRole("button", { name: "Record activity" }),
  ).toBeVisible();
  const createdUser = await post(page.request, "/api/users", {
    email,
    name,
    password,
    role: "USER",
  });
  expect(createdUser.status()).toBe(201);

  await navigation.getByRole("button", { name: "Add Project" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Project code").fill(`launch-${suffix}`);
  await dialog.getByLabel("Project name").fill(projectName);
  const createdProject = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/api/projects" &&
      response.request().method() === "POST",
  );
  await dialog
    .getByRole("button", { name: "Create and record activity" })
    .click();
  const projectResponse = await createdProject;
  expect(projectResponse.status()).toBe(201);
  const { id: projectId } = await projectResponse.json();
  await expect(
    dialog.getByRole("combobox", { name: "Project", exact: true }),
  ).toHaveValue(String(projectId));
  await dialog.getByLabel("Activity", { exact: true }).fill(adminActivity);
  await dialog.getByLabel("Duration (minutes)").fill("31");
  await dialog.getByRole("button", { name: "Save entry" }).click();
  await expect(dialog).toHaveCount(0);

  const employee = await browser.newContext({ baseURL: process.env.TEST_URL });
  try {
    expect(
      (
        await post(employee.request, "/api/auth/login", { email, password })
      ).status(),
    ).toBe(200);
    const reportUser = await employee.newPage();
    await reportUser.goto("/");
    const userNav = reportUser.getByRole("navigation");
    await expect(
      userNav.getByRole("button", { name: "Record activity" }),
    ).toBeVisible();
    await expect(
      userNav.getByRole("button", { name: "Add Project" }),
    ).toHaveCount(0);
    await userNav.getByRole("button", { name: "Record activity" }).click();
    const employeeForm = reportUser.getByRole("dialog");
    await employeeForm
      .getByRole("combobox", { name: "Project", exact: true })
      .selectOption({ label: projectName });
    await employeeForm
      .getByLabel("Activity", { exact: true })
      .fill(userActivity);
    await employeeForm.getByLabel("Duration (minutes)").fill("45");
    await employeeForm.getByRole("button", { name: "Save entry" }).click();
    await expect(employeeForm).toHaveCount(0);
  } finally {
    await employee.close();
  }

  for (const menu of ["Overview", "Timesheets"]) {
    await navigation.getByRole("link", { name: menu, exact: true }).click();
    await expect(
      page.getByRole("button", { name: adminActivity }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: userActivity })).toHaveCount(
      0,
    );
  }
  await navigation.getByRole("link", { name: "My Reports" }).click();
  await expect(
    page.getByRole("heading", { name: "My Reports", exact: true }),
  ).toBeVisible();
  await page.getByLabel("From", { exact: true }).fill("2020-01-01");
  await page.getByLabel("Through", { exact: true }).fill("2099-01-01");
  await page
    .getByRole("combobox", { name: "Project" })
    .selectOption(String(projectId));
  const personal = page.getByRole("row").filter({ hasText: projectName });
  await expect(
    personal.getByRole("cell", { name: "31", exact: true }),
  ).toBeVisible();
  await expect(
    personal.getByRole("cell", { name: "45", exact: true }),
  ).toHaveCount(0);

  await navigation.getByRole("link", { name: "Users Reports" }).click();
  await expect(
    page.getByRole("heading", { name: "Users Reports", exact: true }),
  ).toBeVisible();
  const employeeRow = page.getByRole("row").filter({ hasText: email });
  await expect(page.getByRole("table")).toBeVisible();
  while (!(await employeeRow.count())) {
    const next = page.getByRole("button", { name: "Next" });
    await expect(next).toBeEnabled();
    await next.click();
    await expect(page.getByRole("table")).toBeVisible();
  }
  await expect(
    employeeRow.getByRole("cell", { name: "45", exact: true }),
  ).toBeVisible();
  await expect(
    employeeRow.getByRole("cell", { name: "0h 45m", exact: true }),
  ).toBeVisible();
  await employeeRow.getByRole("link", { name: `Inspect ${name}` }).click();
  await expect(
    page.getByRole("heading", { name: `${name} — Overview` }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: userActivity })).toBeVisible();
  await expect(page.getByRole("button", { name: adminActivity })).toHaveCount(
    0,
  );
  await expect(
    page.getByRole("button", { name: "Edit", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Delete", exact: true }),
  ).toHaveCount(0);
  await expect(page.getByLabel("From", { exact: true })).toHaveValue("");
  await page.getByLabel("From", { exact: true }).fill("2021-02-01");
  const back = page.getByRole("link", { name: "Back to Users Reports" });
  await expect(back).toHaveCSS("border-top-style", "solid");
  await back.click();
  await expect(
    page.getByRole("heading", { name: "Users Reports", exact: true }),
  ).toBeVisible();
  await page.goBack();
  await expect(
    page.getByRole("heading", { name: `${name} — Overview` }),
  ).toBeVisible();
  await expect(page.getByLabel("From", { exact: true })).toHaveValue(
    "2021-02-01",
  );
  await navigation.getByRole("link", { name: "Overview", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Overview", exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("From", { exact: true })).toHaveValue("");
  await expect(page.getByText("PostgreSQL", { exact: false })).toHaveCount(0);
  await navigation.getByRole("link", { name: "My Reports" }).click();
  await expect(
    page.getByRole("heading", { name: "My Reports", exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("From", { exact: true })).toHaveValue(
    "2020-01-01",
  );
  await expect(page.getByLabel("Through", { exact: true })).toHaveValue(
    "2099-01-01",
  );
  await expect(page.getByRole("combobox", { name: "Project" })).toHaveValue(
    String(projectId),
  );
});
