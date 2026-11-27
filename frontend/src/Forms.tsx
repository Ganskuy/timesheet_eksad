import { Button } from "./components/ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown } from "lucide-react";
import { useId, useState, type FormEvent, type ReactNode } from "react";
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
const schema = z.object({
  work_date: z
    .string()
    .min(1, "Enter a work date.")
    .pipe(z.iso.date("Enter a valid work date.")),
  project_id: z.number("Select a project.").int().positive("Select a project."),
  activity: z.string().trim().min(1, "Enter an activity.").max(240),
  duration_minutes: z
    .number("Enter the duration in minutes.")
    .int("Enter a whole number of minutes.")
    .min(1, "Enter at least 1 minute.")
    .max(2147483647, "Enter at most 2,147,483,647 minutes."),
  notes: z.string().max(2000),
});
type Draft = z.infer<typeof schema>;

function RequiredLabel({ id, children }: { id: string; children: ReactNode }) {
  return (
    <span>
      <span id={id}>{children}</span>{" "}
      <span className="required-marker" aria-hidden="true">
        *
      </span>
    </span>
  );
}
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
  const id = useId();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Draft>({
    resolver: zodResolver(schema),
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
      "aria-labelledby": `${id}-${name}-label`,
      "aria-invalid": Boolean(errors[name]),
      "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
    };
  }
  function fieldMessage(name: keyof Draft) {
    return (
      errors[name] && (
        <span id={`${id}-${name}-error`} role="alert">
          {errors[name]?.message}
        </span>
      )
    );
  }
  return (
    <form
      className="entry-form"
      noValidate
      onSubmit={handleSubmit(async (values) => {
        try {
          await request(
            "/timesheets" + (entry ? "/" + entry.id : ""),
            entry ? "PUT" : "POST",
            values,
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
        <RequiredLabel id={`${id}-work_date-label`}>Work date</RequiredLabel>
        <input
          type="date"
          required
          {...register("work_date")}
          {...fieldProps("work_date")}
        />
        {fieldMessage("work_date")}
      </label>
      <label>
        <RequiredLabel id={`${id}-project_id-label`}>Project</RequiredLabel>
        <span className="project-select">
          <select
            required
            {...register("project_id", { valueAsNumber: true })}
            {...fieldProps("project_id")}
          >
            <option value="">Select a project</option>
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
          <ChevronDown size={16} aria-hidden="true" />
        </span>
        {fieldMessage("project_id")}
      </label>
      <label>
        <RequiredLabel id={`${id}-activity-label`}>Activity</RequiredLabel>
        <input
          required
          maxLength={240}
          {...register("activity")}
          {...fieldProps("activity")}
        />
        {fieldMessage("activity")}
      </label>
      <label>
        <RequiredLabel id={`${id}-duration_minutes-label`}>
          Duration (minutes)
        </RequiredLabel>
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
        <span id={`${id}-notes-label`}>
          Notes <span className="optional-label">(optional)</span>
        </span>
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
