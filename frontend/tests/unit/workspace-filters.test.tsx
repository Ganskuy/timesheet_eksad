import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import {
  useWorkspaceFilters,
  WorkspaceFilters,
} from "../../src/WorkspaceFilters";

afterEach(cleanup);

function View({ scope }: { scope: string }) {
  const { filters, setFilter } = useWorkspaceFilters(scope);
  return (
    <label>
      From
      <input
        type="date"
        value={filters.date_from ?? ""}
        onChange={(event) => setFilter("date_from", event.target.value)}
      />
    </label>
  );
}

it("retains each view's date range and resets it on identity change", () => {
  const layout = (scope: string, identity = "admin:1") => (
    <WorkspaceFilters key={identity}>
      <View key={scope} scope={scope} />
    </WorkspaceFilters>
  );
  const { rerender } = render(layout("Overview:1"));
  const date = () => screen.getByLabelText<HTMLInputElement>("From");
  fireEvent.change(date(), { target: { value: "2026-11-01" } });
  rerender(layout("Overview:2"));
  expect(date().value).toBe("");
  fireEvent.change(date(), { target: { value: "2026-11-10" } });
  rerender(layout("Reports:1"));
  expect(date().value).toBe("");
  rerender(layout("Overview:1"));
  expect(date().value).toBe("2026-11-01");
  rerender(layout("Overview:2"));
  expect(date().value).toBe("2026-11-10");
  rerender(layout("Overview:1", "user:1"));
  expect(date().value).toBe("");
});
