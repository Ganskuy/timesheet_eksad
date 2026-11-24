import {Notice} from "./components/shared/Feedback";
import { useState } from "react";
import { ActionForm } from "./Forms";
import { Dialog } from "./Workspace";
import { cache, request, useData, type User } from "./api";
export function Users() {
  const projection = useData<{ ready: boolean }>("/operations/cdc");
  const [notice,setNotice]=useState("");
  const [page, setPage] = useState(0),
    q = useData<User[]>("/users?size=15&page=" + page),
    [edit, setEdit] = useState<User | "new">();
  const u = edit === "new" ? undefined : edit;
  return (
    <>
      {notice&&<Notice message={notice} clear={()=>setNotice("")}/>}
      <header className="pagehead">
        <h1>Users</h1>
        <button className="primary" onClick={() => setEdit("new")}>
          Create user
        </button>
      </header>
      <small>
        CDC worker ·{" "}
        {projection.data?.ready
          ? "Ready"
          : projection.isPending
            ? "Checking…"
            : "Unavailable"}
      </small>
      <section>
        {q.error && <p role="alert">{q.error.message}</p>}
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {["ID", "Name", "Email", "Role", "Status", ""].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {q.data?.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>{u.active ? "Active" : "Inactive"}</td>
                  <td>
                    <button onClick={() => setEdit(u)}>Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <footer>
          <button disabled={!page} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          <span>Page {page + 1}</span>
          <button
            disabled={(q.data?.length || 0) < 15}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </footer>
      </section>
      {edit && (
        <Dialog
          title={u ? "Edit user" : "Create user"}
          close={() => setEdit(undefined)}
        >
          <ActionForm
            button="Save user"
            action={async (f) => {
              const body = Object.fromEntries(f);
              await request(
                u ? "/users/" + u.id : "/users",
                u ? "PATCH" : "POST",
                u ? { ...body, active: body.active === "true" } : body,
              );
              await cache.invalidateQueries();
              setEdit(undefined);setNotice(u?"User updated":"User created");
            }}
          >
            <label>
              Name
              <input
                name="name"
                required
                maxLength={120}
                defaultValue={u?.name}
              />
            </label>
            {!u && (
              <>
                <label>
                  Email
                  <input type="email" name="email" required />
                </label>
                <label>
                  Initial password
                  <input
                    type="password"
                    name="password"
                    minLength={12}
                    maxLength={72}
                    required
                  />
                </label>
              </>
            )}
            <label>
              Role
              <select name="role" defaultValue={u?.role || "USER"}>
                <option>USER</option>
                <option>ADMIN</option>
              </select>
            </label>
            {u && (
              <label>
                Status
                <select name="active" defaultValue={String(u.active)}>
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </label>
            )}
          </ActionForm>
        </Dialog>
      )}
    </>
  );
}
