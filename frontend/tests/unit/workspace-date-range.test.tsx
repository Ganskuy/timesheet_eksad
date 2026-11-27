import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Workspace } from "../../src/Workspace";
import { WorkspaceFilters } from "../../src/WorkspaceFilters";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it.each([
  ["2021-11-26", "Start date exceeds end date"],
  ["111111-11-27", "Enter a valid date with a four-digit year."],
])(
  "shows one date error for %s and keeps the sections visible",
  async (invalidDate, message) => {
    const fetcher = vi.fn(async (url: string) => {
      const data = url.startsWith("/api/reports/timesheets")
        ? { totalMinutes: 0, totalEntries: 0, formatted: "0h 00m", groups: [] }
        : [];
      return Response.json(data);
    });
    vi.stubGlobal("fetch", fetcher);
    const account = {
      id: 1,
      name: "Test User",
      email: "test@example.test",
      role: "USER",
      active: true,
    } as const;
    render(
      <QueryClientProvider client={new QueryClient()}>
        <WorkspaceFilters>
          <Workspace user={account} view="Overview" />
        </WorkspaceFilters>
      </QueryClientProvider>,
    );

    const from = screen.getByLabelText("From");
    const through = screen.getByLabelText("Through");
    fireEvent.change(from, { target: { value: "2026-11-01" } });
    fireEvent.change(through, { target: { value: invalidDate } });
    expect(
      screen.getAllByRole("alert").map((alert) => alert.textContent),
    ).toEqual([message]);
    expect(
      screen.getByRole("heading", { name: "Activity trend" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: "Recent activities" }),
    ).toBeTruthy();
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Next" }).disabled,
    ).toBe(true);
    expect(
      fetcher.mock.calls.some(([url]) =>
        url.includes("date_to=" + invalidDate),
      ),
    ).toBe(false);

    fireEvent.change(through, { target: { value: "2026-11-01" } });
    expect(screen.queryByRole("alert")).toBeNull();
    await waitFor(() => {
      const paths = fetcher.mock.calls
        .filter(([url]) => url.includes("date_to=2026-11-01"))
        .map(([url]) => url.split("?")[0]);
      expect(paths).toEqual(
        expect.arrayContaining([
          "/api/reports/timesheets",
          "/api/timesheets",
          "/api/reports/activity-trend",
        ]),
      );
    });
  },
);
