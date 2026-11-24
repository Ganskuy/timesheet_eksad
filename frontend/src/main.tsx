import ErrorBoundary from "./ErrorBoundary";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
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
} from "lucide-react";
import { clearPrivateData, cache, request, useData, type User } from "./api";
import { Login } from "./Forms";
import { Workspace } from "./Workspace";
import { Users } from "./Users";
import "./style.css";
function App() {
  const me = useData<User | null>("/me");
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
  return (
    <div className="shell">
      <aside>
        <div className="brand">
          EKSAD <small>/ Timesheet</small>
        </div>
        <nav>
          {[
            [LayoutDashboard, "Overview", "/"],
            [Clock3, "Timesheets", "/timesheets"],
            [ChartColumn, "Reports", "/reports"],
            ...(u.role === "ADMIN" ? [[UsersRound, "Users", "/users"]] : []),
          ].map(([I, t, p]) => {
            const Icon = I as typeof Clock3;
            return (
              <NavLink end key={String(t)} to={String(p)}>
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
        <Routes>
          {[
            ["/", "Overview"],
            ["/timesheets", "Timesheets"],
            ["/reports", "Reports"],
          ].map(([path, view]) => (
            <Route
              key={path}
              path={path}
              element={<Workspace key={u.id + u.role + view} user={u} view={view} />}
            />
          ))}
          {u.role === "ADMIN" && <Route path="/users" element={<Users />} />}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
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
