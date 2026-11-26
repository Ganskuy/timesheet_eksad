import ErrorBoundary from "./ErrorBoundary";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import {
  BrowserRouter,
  NavLink,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import {
  ChartColumn,
  Clock3,
  LayoutDashboard,
  UsersRound,
  LogOut,
  Plus,
  FolderPlus,
  Eye,
} from "lucide-react";
import { clearPrivateData, cache, request, useData, type User } from "./api";
import { Login } from "./Forms";
import { Workspace } from "./Workspace";
import { WorkspaceFilters } from "./WorkspaceFilters";
import { Users } from "./Users";
import { AddProject, RecordActivity } from "./ProjectActions";
import { UserReportOverview, UserReports } from "./UserReports";
import { Notice } from "./components/shared/Feedback";
import "./style.css";
function App() {
  const me = useData<User | null>("/me");
  const [modal, setModal] = useState<"record" | "project">();
  const [projectId, setProjectId] = useState<number>();
  const [notice, setNotice] = useState("");
  if (me.isPending) return <main>Loading workspace…</main>;
  if (me.error && !me.data)
    return (
      <main>
        <p role="alert">{me.error.message}</p>
        <button onClick={() => me.refetch()}>Retry</button>
      </main>
    );
  if (!me.data) return <Login />;
  const u = me.data;
  const admin = u.role === "ADMIN";
  const close = () => setModal(undefined);
  return (
    <div className="shell">
      <aside>
        <div className="brand">
          EKSAD <small>/ Timesheet</small>
        </div>
        <nav>
          <button
            className="nav-action record-action"
            onClick={() => {
              setProjectId(undefined);
              setModal("record");
            }}
          >
            <Plus size={18} /> Record activity
          </button>
          {admin && (
            <button className="nav-action" onClick={() => setModal("project")}>
              <FolderPlus size={18} /> Add Project
            </button>
          )}
          <NavLink end to="/">
            <LayoutDashboard size={18} /> Overview
          </NavLink>
          <NavLink end to="/timesheets">
            <Clock3 size={18} /> Timesheets
          </NavLink>
          {[
            [ChartColumn, admin ? "My Reports" : "Reports", "/reports"],
            ...(admin
              ? [
                  [Eye, "Users Reports", "/users-reports"],
                  [UsersRound, "Users", "/users"],
                ]
              : []),
          ].map(([I, t, p]) => {
            const Icon = I as typeof Clock3;
            return (
              <NavLink
                end={p !== "/users-reports"}
                key={String(t)}
                to={String(p)}
              >
                <Icon size={18} />
                {String(t)}
              </NavLink>
            );
          })}
        </nav>
        <div className="identity">
          <b>{u.name}</b>
          <small>{u.role}</small>
          <button
            onClick={async () => {
              try {
                await request("/auth/logout", "POST");
                close();
                setNotice("");
                clearPrivateData();
                cache.setQueryData(["/me"], null);
              } catch (e) {
                alert((e as Error).message);
              }
            }}
          >
            <LogOut size={15} /> Sign out
          </button>
        </div>
      </aside>
      <main>
        {notice && <Notice message={notice} clear={() => setNotice("")} />}
        <WorkspaceFilters key={`${u.id}:${u.role}`}>
          <Routes>
            {(
              [
                ["/", "Overview"],
                ["/timesheets", "Timesheets"],
                ["/reports", "Reports"],
              ] as const
            ).map(([path, view]) => (
              <Route
                key={path}
                path={path}
                element={
                  <Workspace
                    key={u.id + u.role + view}
                    user={u}
                    view={view}
                    title={admin && view === "Reports" ? "My Reports" : view}
                  />
                }
              />
            ))}
            {admin && <Route path="/users" element={<Users />} />}
            {admin && <Route path="/users-reports" element={<UserReports />} />}
            {admin && (
              <Route
                path="/users-reports/:id"
                element={<UserReportOverview actor={u} />}
              />
            )}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </WorkspaceFilters>
      </main>
      {modal === "record" && (
        <RecordActivity
          key={u.id}
          close={close}
          projectId={projectId}
          saved={() => {
            close();
            setNotice("Entry saved");
          }}
        />
      )}
      {admin && modal === "project" && (
        <AddProject
          close={close}
          created={(project) => {
            setProjectId(project.id);
            setNotice("Project added");
            setModal("record");
          }}
        />
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={cache}>
    <BrowserRouter>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </BrowserRouter>
  </QueryClientProvider>,
);
