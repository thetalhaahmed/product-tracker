import { NavLink, Outlet } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout, setSelectedProductId } from "../store";
import { useGetProductsQuery } from "../services/api";
import { NotificationBell } from "./notifications/NotificationBell";

export function Shell() {
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth);
  const selectedProductId = useSelector((state) => state.ui.selectedProductId);
  const { data: products = [] } = useGetProductsQuery();

  const showUsers = auth.user?.role === "admin";
  const navLinkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
          <div className="mr-2 text-base font-semibold text-slate-900">Product Feature Tracker</div>
          <div className="min-w-[220px] flex-1">
            <select
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 transition focus:ring-2"
              value={selectedProductId}
              onChange={(event) => dispatch(setSelectedProductId(event.target.value))}
            >
              <option value="">Select product</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </select>
          </div>
          <nav className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
            <NavLink className={navLinkClass} to="/dashboard">
              Dashboard
            </NavLink>
            <NavLink className={navLinkClass} to="/hierarchy">
              Hierarchy
            </NavLink>
            <NavLink className={navLinkClass} to="/docs">
              Docs
            </NavLink>
            {showUsers ? (
              <NavLink className={navLinkClass} to="/users">
                Users
              </NavLink>
            ) : null}
          </nav>
          <NotificationBell />
          <button
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            onClick={() => dispatch(logout())}
          >
            Logout
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-7xl p-4">
        <Outlet />
      </main>
    </div>
  );
}
