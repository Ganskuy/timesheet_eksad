import { Notice, LoadingRows } from "./components/shared/Feedback";
import { useState, type ReactNode, useRef, useEffect, useId } from "react";
import {
  Clock3,
  ListChecks,
  Layers3,
  ArrowDownToLine,
  ChevronDown,
} from "lucide-react";
import {
  useData,
  request,
  cache,
  duration,
  type Entry,
  type Project,
  type Report,
  type User,
} from "./api";
import { Trend } from "./Trend";
import { ActionForm, EntryForm } from "./Forms";
import { useWorkspaceFilters } from "./WorkspaceFilters";
export function Dialog({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} onCancel={close}>
      <header>
        <h2>{title}</h2>
        <button onClick={close} aria-label="Close dialog">
          ×
        </button>
      </header>
      {children}
    </dialog>
  );
}
function exportReport(r: Report) {
  const cell = (s: unknown) =>
    '"' +
    String(s)
      .replace(/^(?:\s*[=+@-]|[\t\r\n])/, "'$&")
      .replaceAll('"', '""') +
    '"';
  const data = [
    ["User", "Project", "Entries", "Minutes"],
    ...r.groups.map((g) => [g.userName, g.projectName, g.entries, g.minutes]),
  ]
    .map((row) => row.map(cell).join(","))
    .join("\r\n");
  const url = URL.createObjectURL(new Blob([data], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "timesheet-report.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function Workspace({
  user,
  view,
  ownerId = user.id,
  title = view,
}: {
  user: User;
  view: "Overview" | "Timesheets" | "Reports";
  ownerId?: number;
  title?: string;
}) {
  const { filters, setFilter } = useWorkspaceFilters(`${view}:${ownerId}`);
  const { date_from: from, date_to: through } = filters;
  const [badInput, setBadInput] = useState({ from: false, through: false });
  const dateFormat = /^\d{4}-\d{2}-\d{2}$/;
  const invalidFrom = badInput.from || Boolean(from && !dateFormat.test(from));
  const invalidThrough =
    badInput.through || Boolean(through && !dateFormat.test(through));
  const reversed = Boolean(from && through && from > through);
  const dateError =
    invalidFrom || invalidThrough
      ? "Enter a valid date with a four-digit year."
      : reversed
        ? "Start date exceeds end date"
        : undefined;
  const invalidDates = Boolean(dateError);
  const dateErrorId = useId();
  const [page, setPage] = useState(0),
    [editing, setEditing] = useState<Entry>(),
    [detail, setDetail] = useState<Entry>(),
    [del, setDel] = useState<Entry>(),
    [feedback, setFeedback] = useState("");
  const filtersQS = new URLSearchParams([
    ["user_id", String(ownerId)],
    ...Object.entries(filters).filter(([, v]) => v),
  ]).toString();
  const projects = useData<Project[]>("/projects"),
    report = useData<Report>(
      "/reports/timesheets?" + filtersQS,
      !invalidDates && view !== "Timesheets",
    ),
    entries = useData<Entry[]>(
      "/timesheets?" + filtersQS + "&size=10&page=" + page,
      !invalidDates && view !== "Reports",
    );
  const filter = (k: Parameters<typeof setFilter>[0], v: string) => {
    setFilter(k, v);
    setPage(0);
  };
  const r = invalidDates ? undefined : report.data,
    rows = invalidDates ? [] : entries.data || [],
    ps = projects.data || [];
  const totals = new Map<number, { name: string; minutes: number }>();
  for (const g of r?.groups || [])
    totals.set(g.projectId, {
      name: g.projectName,
      minutes: (totals.get(g.projectId)?.minutes ?? 0) + g.minutes,
    });
  return (
    <>
      <header className="pagehead">
        <h1>{title}</h1>
      </header>
      <div className="filters">
        <label>
          From
          <input
            type="date"
            aria-invalid={
              invalidFrom || (reversed && !invalidThrough) || undefined
            }
            aria-describedby={dateError ? dateErrorId : undefined}
            value={from ?? ""}
            onInput={(e) => {
              const bad = e.currentTarget.validity.badInput;
              setBadInput((previous) => ({ ...previous, from: bad }));
            }}
            onChange={(e) => filter("date_from", e.target.value)}
          />
        </label>
        <label>
          Through
          <input
            type="date"
            aria-invalid={
              invalidThrough || (reversed && !invalidFrom) || undefined
            }
            aria-describedby={dateError ? dateErrorId : undefined}
            value={through ?? ""}
            onInput={(e) => {
              const bad = e.currentTarget.validity.badInput;
              setBadInput((previous) => ({ ...previous, through: bad }));
            }}
            onChange={(e) => filter("date_to", e.target.value)}
          />
        </label>
        <label className="project-filter">
          Project
          <span className="project-select">
            <select
              value={filters.project_id || ""}
              onChange={(e) => filter("project_id", e.target.value)}
            >
              <option value="">All projects</option>
              {ps.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </span>
        </label>
      </div>
      {dateError && (
        <p id={dateErrorId} role="alert">
          {dateError}
        </p>
      )}
      {(invalidDates ? [projects] : [projects, report, entries]).map(
        (q, i) =>
          q.error && (
            <p key={i} role="alert">
              {q.error.message}
            </p>
          ),
      )}
      {feedback && <Notice message={feedback} clear={() => setFeedback("")} />}
      {view !== "Timesheets" && (r || invalidDates) && (
        <>
          {r && (
            <div className="stats">
              {[
                [
                  Clock3,
                  "Recorded time",
                  `${r.totalMinutes} min (${r.formatted})`,
                ],
                [ListChecks, "Activities", r.totalEntries],
                [Layers3, "Projects", totals.size],
              ].map(([I, title, val]) => {
                const Icon = I as typeof Clock3;
                return (
                  <article key={String(title)}>
                    <Icon size={20} />
                    <small>{String(title)}</small>
                    <strong>{String(val)}</strong>
                  </article>
                );
              })}
            </div>
          )}
          <section>
            <header>
              <h2>
                {view === "Reports"
                  ? "Report by user and project"
                  : "Project distribution"}
              </h2>
            </header>
            {r &&
              (!r.groups.length ? (
                <p>No recorded time for this period.</p>
              ) : view === "Reports" ? (
                <>
                  <div className="scroll">
                    <table>
                      <thead>
                        <tr>
                          {[
                            "User",
                            "Project",
                            "Activities",
                            "Minutes",
                            "Hours and minutes",
                          ].map((x) => (
                            <th key={x}>{x}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {r.groups.map((g) => (
                          <tr key={g.userId + "-" + g.projectId}>
                            <td>{g.userName}</td>
                            <td>{g.projectName}</td>
                            <td>{g.entries}</td>
                            <td>{g.minutes}</td>
                            <td>{duration(g.minutes)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                Array.from(totals).map(([id, { name, minutes }]) => (
                  <div className="bar" key={id}>
                    <label>
                      {name}
                      <b>{duration(minutes)}</b>
                    </label>
                    <progress value={minutes} max={r.totalMinutes} />
                  </div>
                ))
              ))}
            {r && view === "Reports" && (
              <button onClick={() => exportReport(r)}>
                <ArrowDownToLine size={15} /> Export CSV
              </button>
            )}
          </section>
        </>
      )}
      {view === "Overview" && (
        <Trend filters={filtersQS} enabled={!invalidDates} />
      )}
      {view !== "Reports" && (
        <section>
          <header>
            <h2>
              {view === "Overview" ? "Recent activities" : "Activity log"}
            </h2>
          </header>
          {!invalidDates &&
            (entries.isPending ? (
              <LoadingRows />
            ) : !rows.length ? (
              <p>No activities match these filters.</p>
            ) : (
              <div className="scroll">
                <table>
                  <thead>
                    <tr>
                      {["Activity", "Project", "Date", "Duration", ""].map(
                        (x) => (
                          <th key={x}>{x}</th>
                        ),
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((e) => (
                      <tr key={e.id}>
                        <td>
                          <button
                            className="link"
                            onClick={async () => {
                              try {
                                setDetail(
                                  await request<Entry>("/timesheets/" + e.id),
                                );
                              } catch (err) {
                                setFeedback((err as Error).message);
                              }
                            }}
                          >
                            {e.activity}
                          </button>
                        </td>
                        <td>
                          {ps.find((p) => p.id === e.projectId)?.name ||
                            e.projectId}
                        </td>
                        <td>{e.workDate}</td>
                        <td>{duration(e.durationMinutes)}</td>
                        <td>
                          {user.id === e.userId && (
                            <>
                              <button onClick={() => setEditing(e)}>
                                Edit
                              </button>{" "}
                              <button onClick={() => setDel(e)}>Delete</button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          <footer>
            <button
              disabled={invalidDates || !page}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </button>
            <span>Page {page + 1}</span>
            <button
              disabled={rows.length < 10}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </footer>
        </section>
      )}
      {editing && (
        <Dialog title="Edit activity" close={() => setEditing(undefined)}>
          <EntryForm
            entry={editing}
            projects={ps}
            done={() => {
              setEditing(undefined);
              setFeedback("Entry saved");
            }}
          />
        </Dialog>
      )}
      {del && (
        <Dialog title="Delete activity?" close={() => setDel(undefined)}>
          <p>
            {del.activity} · {duration(del.durationMinutes)}
          </p>
          <ActionForm
            button="Confirm delete"
            action={async () => {
              await request("/timesheets/" + del.id, "DELETE");
              setDel(undefined);
              await cache.invalidateQueries();
              setFeedback("Entry deleted");
            }}
          >
            {null}
          </ActionForm>
        </Dialog>
      )}
      {detail && (
        <Dialog title={detail.activity} close={() => setDetail(undefined)}>
          <p>
            {detail.workDate} · {duration(detail.durationMinutes)}
          </p>
          <p>{detail.notes || "No notes"}</p>
        </Dialog>
      )}
    </>
  );
}
