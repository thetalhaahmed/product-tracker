import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import { useLoginMutation } from "../services/api";
import { setCredentials } from "../store";

export function LoginPage() {
  const token = useSelector((state) => state.auth.token);
  const dispatch = useDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      const result = await login({ email, password }).unwrap();
      dispatch(setCredentials(result));
    } catch (requestError) {
      setError(requestError?.data?.error || "Login failed");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 via-blue-50 to-indigo-100 px-4">
      <form
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
        onSubmit={submit}
      >
        <h2 className="mb-1 text-2xl font-semibold text-slate-900">Welcome back</h2>
        <p className="mb-5 text-sm text-slate-600">Sign in to manage your product feature trees.</p>
        <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
        <input
          className="mb-3 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-blue-500 transition focus:ring-2"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
        <input
          type="password"
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-blue-500 transition focus:ring-2"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error ? <div className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div> : null}
        <button
          className="mt-4 w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isLoading}
        >
          {isLoading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </div>
  );
}
