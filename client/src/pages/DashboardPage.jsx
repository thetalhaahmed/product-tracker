import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  useCreateProductMutation,
  useGetDashboardQuery,
  useGetProductsQuery
} from "../services/api";
import { setSelectedProductId } from "../store";

export function DashboardPage() {
  const dispatch = useDispatch();
  const role = useSelector((state) => state.auth.user?.role);
  const selectedProductId = useSelector((state) => state.ui.selectedProductId);
  const { data: products = [] } = useGetProductsQuery();
  const [createProduct] = useCreateProductMutation();
  const { data: dashboard } = useGetDashboardQuery(selectedProductId, {
    skip: !selectedProductId
  });
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");

  const canEdit = role === "admin" || role === "editor";
  const selected = products.find((item) => item.id === selectedProductId);

  const create = async (event) => {
    event.preventDefault();
    if (!newName.trim()) {
      return;
    }
    const product = await createProduct({ name: newName, description: newDescription }).unwrap();
    dispatch(setSelectedProductId(product.id));
    setNewName("");
    setNewDescription("");
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
        <h2 className="text-xl font-semibold text-slate-900">Product Dashboard</h2>
        {!selectedProductId ? (
          <p className="mt-2 text-sm text-slate-500">Select a product from top nav.</p>
        ) : null}
        {selected ? <p className="mt-2 text-sm text-slate-600">{selected.description}</p> : null}
        {dashboard ? (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-blue-50 p-4">
              <p className="text-xs uppercase tracking-wide text-blue-700">Total features</p>
              <p className="mt-1 text-2xl font-semibold text-blue-900">{dashboard.totalFeatures}</p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-4">
              <p className="text-xs uppercase tracking-wide text-emerald-700">Active this week</p>
              <p className="mt-1 text-2xl font-semibold text-emerald-900">{dashboard.activeThisWeek}</p>
            </div>
            <div className="rounded-xl bg-indigo-50 p-4">
              <p className="text-xs uppercase tracking-wide text-indigo-700">Active this month</p>
              <p className="mt-1 text-2xl font-semibold text-indigo-900">{dashboard.activeThisMonth}</p>
            </div>
          </div>
        ) : null}
      </section>

      {dashboard ? (
        <>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-3 text-base font-semibold text-slate-900">Hot branches</h3>
            {(dashboard.hotBranches || []).map((item) => (
              <div
                key={item.rootId}
                className="mb-2 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2"
              >
                <span className="text-sm text-slate-700">{item.rootName}</span>
                <strong className="text-sm text-slate-900">{item.activeCount}</strong>
              </div>
            ))}
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-3 text-base font-semibold text-slate-900">Branch size</h3>
            {(dashboard.branchSize || []).map((item) => (
              <div
                key={item.rootId}
                className="mb-2 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2"
              >
                <span className="text-sm text-slate-700">{item.rootName}</span>
                <strong className="text-sm text-slate-900">{item.totalCount}</strong>
              </div>
            ))}
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
            <h3 className="mb-3 text-base font-semibold text-slate-900">Recent activity</h3>
            {(dashboard.recentActivity || []).map((item) => (
              <div
                key={item.id}
                className="mb-2 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2"
              >
                <span className="text-sm text-slate-700">{item.name}</span>
                <small className="text-xs text-slate-500">
                  {new Date(item.updatedAt).toLocaleString()}
                </small>
              </div>
            ))}
          </section>
        </>
      ) : null}

      {canEdit ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-base font-semibold text-slate-900">Create product</h3>
          <form onSubmit={create} className="space-y-3">
            <input
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-blue-500 focus:ring-2"
              placeholder="Name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <textarea
              className="min-h-24 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-blue-500 focus:ring-2"
              placeholder="Description"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
            />
            <button className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
              Create
            </button>
          </form>
        </section>
      ) : null}
    </div>
  );
}
