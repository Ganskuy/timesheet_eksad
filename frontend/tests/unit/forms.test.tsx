import {
  cleanup,
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ActionForm, Login } from "../../src/Forms";
import { duration } from "../../src/api";
afterEach(cleanup);
it("identifies login fields and masks the password", () => {
  render(<Login />);
  expect(screen.getByLabelText("Password").getAttribute("type")).toBe(
    "password",
  );
  expect(screen.getByRole("button", { name: "Sign in" })).toBeDefined();
});
it("displays a failed form submission", async () => {
  const save = vi
    .fn()
    .mockRejectedValue(new Error("Email is already registered"));
  render(
    <ActionForm button="Save" action={save}>
      {null}
    </ActionForm>,
  );
  fireEvent.click(screen.getByRole("button"));
  await waitFor(() =>
    expect(screen.getByRole("alert").textContent).toContain(
      "Email is already registered",
    ),
  );
});
it("formats zero, half-hour and multi-hour totals", () => {
  expect([0, 90, 120].map(duration)).toEqual(["0h 00m", "1h 30m", "2h 00m"]);
});
