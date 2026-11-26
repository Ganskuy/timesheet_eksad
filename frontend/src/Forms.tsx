import { Button } from "./components/ui/button";
import { useState, type FormEvent, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  request,
  ApiError,
  clearPrivateData,
  cache,
  type Entry,
  type Project,
  type User,
} from "./api";
export function ActionForm({
  action,
  children,
  button,
}: {
  action: (f: FormData) => Promise<void>;
  children: ReactNode;
  button: string;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      await action(f);
    } catch (e) {
      setError(String(e instanceof Error ? e.message : e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit}>
      {children}
      {error && <p role="alert">{error}</p>}
      <Button className="primary" disabled={busy}>
        {busy ? "Saving…" : button}
      </Button>
    </form>
  );
}
export function Login() {
  return (
    <main className="login">
      <div className="intro">
        <div className="brand">
          EKSAD <small>/ Timesheet</small>
        </div>
        <h1>
          Your work,
          <br />
          on record.
        </h1>
        <p>Track project activities and review your recorded time.</p>
      </div>
      <section>
        <h2>Sign in</h2>
        <ActionForm
          button="Sign in"
          action={async (f) => {
            const u = await request<User>(
              "/auth/login",
              "POST",
              Object.fromEntries(f),
            );
            clearPrivateData();
            cache.setQueryData(["/me"], u);
          }}
        >
          <label>
            Email
            <input
              name="email"
              type="email"
              autoComplete="username"
              required
              autoFocus
            />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
        </ActionForm>
      </section>
    </main>
  );
}
type Draft = {
  work_date: string;
  project_id: number;
  activity: string;
  duration_minutes: number;
  notes: string;
};
const schema = z.object({
  work_date: z.iso.date(),
  project_id: z.number().int().positive(),
  activity: z.string().trim().min(1).max(240),
  duration_minutes: z.number().int().positive().max(2147483647),
  notes: z.string().max(2000),
});
export function EntryForm({
  entry,
  projects,
  projectId,
  done,
}: {
  entry?: Entry;
  projects: Project[];
  projectId?: number;
  done: () => void;
}) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Draft>({
    defaultValues: {
      work_date: entry?.workDate || new Date().toLocaleDateString("en-CA"),
      project_id: entry?.projectId ?? projectId ?? projects[0]?.id,
      activity: entry?.activity || "",
      duration_minutes: entry?.durationMinutes,
      notes: entry?.notes || "",
    },
  });
  function fieldProps(name: keyof Draft) {
    return {
      "aria-invalid": Boolean(errors[name]),
      "aria-describedby": errors[name] ? `entry-${name}-error` : undefined,
    };
  }
  function fieldMessage(name: keyof Draft) {
    return (
      errors[name] && (
        <span id={`entry-${name}-error`} role="alert">
          {errors[name]?.message}
        </span>
      )
    );
  }
  return (
    <form
      onSubmit={handleSubmit(async (values) => {
        const parsed = schema.safeParse(values);
        if (!parsed.success) {
          for (const i of parsed.error.issues)
            setError(i.path[0] as keyof Draft, { message: i.message });
          return;
        }
        try {
          await request(
            "/timesheets" + (entry ? "/" + entry.id : ""),
            entry ? "PUT" : "POST",
            parsed.data,
          );
          await cache.invalidateQueries();
          done();
        } catch (e) {
          const fields =
            e instanceof ApiError
              ? Object.entries(e.fields).filter(([field]) =>
                  Object.hasOwn(schema.shape, field),
                )
              : [];
          for (const [field, message] of fields)
            setError(field as keyof Draft, { type: "server", message });
          if (!fields.length)
            setError("root", { message: (e as Error).message });
        }
      })}
    >
      <label>
        Work date
        <input
          type="date"
          required
          {...register("work_date")}
          {...fieldProps("work_date")}
        />
        {fieldMessage("work_date")}
      </label>
      <label>
        Project
        <select
          required
          {...register("project_id", { valueAsNumber: true })}
          {...fieldProps("project_id")}
        >
          {entry &&
            !projects.some((project) => project.id === entry.projectId) && (
              <option value={entry.projectId}>
                Current project ({entry.projectId})
              </option>
            )}
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        {fieldMessage("project_id")}
      </label>
      <label>
        Activity
        <input
          required
          maxLength={240}
          {...register("activity")}
          {...fieldProps("activity")}
        />
        {fieldMessage("activity")}
      </label>
      <label>
        Duration (minutes)
        <input
          required
          type="number"
          min="1"
          max="2147483647"
          step="1"
          {...register("duration_minutes", { valueAsNumber: true })}
          {...fieldProps("duration_minutes")}
        />
        {fieldMessage("duration_minutes")}
      </label>
      <label>
        Notes
        <textarea
          maxLength={2000}
          {...register("notes")}
          {...fieldProps("notes")}
        />
        {fieldMessage("notes")}
      </label>
      {errors.root && <p role="alert">{errors.root.message}</p>}
      <Button className="primary" disabled={isSubmitting}>
        Save entry
      </Button>
    </form>
  );
}
