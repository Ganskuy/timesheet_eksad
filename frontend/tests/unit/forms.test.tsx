import {
  cleanup,
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ActionForm, EntryForm, Login } from "../../src/Forms";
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
it("associates a server validation error with the project field", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(Response.json({ token: "test-token" }))
      .mockResolvedValueOnce(
        Response.json(
          {
            detail: "Select an active project",
            fields: { project_id: "Select an active project" },
          },
          { status: 400 },
        ),
      ),
  );
  try {
    const done = vi.fn();
    render(
      <EntryForm
        projects={[{ id: 1, name: "Project A", code: "A" }]}
        done={done}
      />,
    );
    const project = screen.getByRole("combobox");
    fireEvent.change(screen.getByLabelText("Activity"), {
      target: { value: "Review" },
    });
    fireEvent.change(screen.getByLabelText("Duration (minutes)"), {
      target: { value: "90" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save entry" }));
    const error = await screen.findByRole("alert");
    expect(error.textContent).toBe("Select an active project");
    expect(project.getAttribute("aria-describedby")).toBe(error.id);
    expect(project.getAttribute("aria-invalid")).toBe("true");
    expect(done).not.toHaveBeenCalled();
  } finally {
    vi.unstubAllGlobals();
  }
});
it("formats zero, half-hour and multi-hour totals", () => {
  expect([0, 90, 120].map(duration)).toEqual(["0h 00m", "1h 30m", "2h 00m"]);
});

it("selects the newly created project for recording an activity", () => {
  render(
    <EntryForm
      projects={[
        { id: 1, name: "Existing", code: "EX" },
        { id: 2, name: "New project", code: "NEW" },
      ]}
      projectId={2}
      done={vi.fn()}
    />,
  );
  expect(screen.getByRole<HTMLSelectElement>("combobox").value).toBe("2");
});

it("preserves the current project when editing a historical entry", () => {
  render(
    <EntryForm
      entry={{
        id: 5,
        userId: 2,
        projectId: 8,
        workDate: "2026-02-28",
        activity: "Review",
        durationMinutes: 90,
        notes: null,
      }}
      projects={[{ id: 1, name: "Project A", code: "A" }]}
      done={vi.fn()}
    />,
  );
  const project = screen.getByRole<HTMLSelectElement>("combobox");
  expect(project.value).toBe("8");
  expect(project.selectedOptions[0].textContent).toBe("Current project (8)");
});
