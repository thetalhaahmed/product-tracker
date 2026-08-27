import { useState } from "react";
import { useSelector } from "react-redux";
import { useCreateUserMutation, useGetUsersQuery, useUpdateUserRoleMutation } from "../services/api";

export function UsersPage() {
  const role = useSelector((state) => state.auth.user?.role);
  const { data: users = [] } = useGetUsersQuery(undefined, { skip: role !== "admin" });
  const [createUser] = useCreateUserMutation();
  const [updateRole] = useUpdateUserRoleMutation();
  const [form, setForm] = useState({
    email: "",
    password: "",
    role: "viewer"
  });

  if (role !== "admin") {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
        Admin-only screen.
      </div>
    );
  }

  const submit = async (event) => {
    event.preventDefault();
    if (!form.email || !form.password) {
      return;
    }
    await createUser(form);
    setForm({ email: "", password: "", role: "viewer" });
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-xl font-semibold text-slate-900">Create User</h2>
        <form className="space-y-3" onSubmit={submit}>
          <input
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-blue-500 focus:ring-2"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-blue-500 focus:ring-2"
            placeholder="Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <select
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-blue-500 focus:ring-2"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          >
            <option value="admin">admin</option>
            <option value="editor">editor</option>
            <option value="viewer">viewer</option>
          </select>
          <button className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
            Create
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-xl font-semibold text-slate-900">Users</h2>
        {users.map((user) => (
          <div
            key={user.id}
            className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5"
          >
            <span className="text-sm text-slate-700">{user.email}</span>
            <select
              className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs outline-none ring-blue-500 focus:ring-2"
              value={user.role}
              onChange={(e) => updateRole({ id: user.id, role: e.target.value })}
            >
              <option value="admin">admin</option>
              <option value="editor">editor</option>
              <option value="viewer">viewer</option>
            </select>
          </div>
        ))}
      </section>
    </div>
  );
}
