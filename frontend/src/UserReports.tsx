import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Eye } from "lucide-react";
import { duration, useData, type User } from "./api";
import { Workspace } from "./Workspace";

type Person = Pick<User, "id" | "name" | "email">;
type ProjectTotals = {
  projectId: number;
  projectName: string;
  entries: number;
  minutes: number;
};
type UsersPage = {
  users: (Person & { projects: ProjectTotals[] })[];
  hasNext: boolean;
};

export function UserReports() {
  const [page, setPage] = useState(0);
  const result = useData<UsersPage>(`/reports/users?page=${page}`);
  return (
    <>
      <header className="pagehead">
        <h1>Users Reports</h1>
      </header>
      <section>
        <header>
          <h2>Timesheets by user and project</h2>
        </header>
        {result.error ? (
          <p role="alert">{result.error.message}</p>
        ) : result.isPending ? (
          <p>Loading users…</p>
        ) : !result.data?.users.length ? (
          <p>No users on this page.</p>
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {[
                    "User name",
                    "Email",
                    "Project",
                    "Activities",
                    "Minutes",
                    "Hours and minutes",
                    "Inspect",
                  ].map((title) => (
                    <th key={title} scope="col">
                      {title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.data.users.flatMap((user) => {
                  const projects = user.projects.length
                    ? user.projects
                    : [null];
                  return projects.map((project, index) => (
                    <tr key={`${user.id}-${project?.projectId ?? "empty"}`}>
                      {index === 0 && (
                        <>
                          <th scope="row" rowSpan={projects.length}>
                            {user.name}
                          </th>
                          <td rowSpan={projects.length}>{user.email}</td>
                        </>
                      )}
                      <td>{project?.projectName ?? "No activities"}</td>
                      <td>{project?.entries ?? 0}</td>
                      <td>{project?.minutes ?? 0}</td>
                      <td>{duration(project?.minutes ?? 0)}</td>
                      {index === 0 && (
                        <td rowSpan={projects.length}>
                          <Link
                            to={`/users-reports/${user.id}`}
                            aria-label={`Inspect ${user.name}`}
                          >
                            <Eye size={18} aria-hidden="true" />
                          </Link>
                        </td>
                      )}
                    </tr>
                  ));
                })}
              </tbody>
            </table>
          </div>
        )}
        <footer>
          <button disabled={!page} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          <span>Page {page + 1}</span>
          <button
            disabled={!result.data?.hasNext}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </footer>
      </section>
    </>
  );
}

export function UserReportOverview({ actor }: { actor: User }) {
  const { id } = useParams();
  const person = useData<Person>(
    `/reports/users/${encodeURIComponent(id ?? "")}`,
  );
  return (
    <>
      <Link to="/users-reports" className="report-back">
        <ArrowLeft size={16} aria-hidden="true" /> Back to Users Reports
      </Link>
      {person.error ? (
        <p role="alert">{person.error.message}</p>
      ) : person.data ? (
        <Workspace
          key={person.data.id}
          user={actor}
          ownerId={person.data.id}
          view="Overview"
          title={`${person.data.name} — Overview`}
        />
      ) : (
        <p>Loading user overview…</p>
      )}
    </>
  );
}
