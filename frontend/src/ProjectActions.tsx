import { ActionForm, EntryForm } from "./Forms";
import { Dialog } from "./Workspace";
import { cache, request, useData, type Project } from "./api";

export function RecordActivity({
  close,
  saved,
  projectId,
}: {
  close: () => void;
  saved: () => void;
  projectId?: number;
}) {
  const projects = useData<Project[]>("/projects");
  return (
    <Dialog title="Record activity" close={close}>
      {projects.error ? (
        <p role="alert">{projects.error.message}</p>
      ) : projects.isPending ? (
        <p>Loading active projects…</p>
      ) : projects.data?.length ? (
        <EntryForm
          projects={projects.data}
          projectId={projectId}
          done={saved}
        />
      ) : (
        <p>No active projects are available. An administrator can add one.</p>
      )}
    </Dialog>
  );
}

export function AddProject({
  close,
  created,
}: {
  close: () => void;
  created: (project: Project) => void;
}) {
  return (
    <Dialog title="Add Project" close={close}>
      <ActionForm
        button="Create and record activity"
        action={async (form) => {
          const project = await request<Project>(
            "/projects",
            "POST",
            Object.fromEntries(form),
          );
          await cache.invalidateQueries({ queryKey: ["/projects"] });
          created(project);
        }}
      >
        <label>
          Project code
          <input
            name="code"
            required
            maxLength={32}
            placeholder="OPS-2026"
            pattern={"[A-Za-z0-9][A-Za-z0-9_\\-]{0,31}"}
            title="Start with a letter or number. Use letters, numbers, underscores or hyphens."
          />
        </label>
        <label>
          Project name
          <input name="name" required maxLength={120} />
        </label>
      </ActionForm>
    </Dialog>
  );
}
