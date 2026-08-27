import { useState } from "react";
import { useSelector } from "react-redux";
import {
  useArchiveFeatureMutation,
  useCreateFeatureMutation,
  useGetFeatureTreeQuery,
  useGetFeaturesQuery,
  useUpdateFeatureMutation
} from "../services/api";

const statusOptions = ["idea", "planned", "in_progress", "done", "deprecated"];
const priorityOptions = ["low", "medium", "high"];

export function HierarchyPage() {
  const selectedProductId = useSelector((state) => state.ui.selectedProductId);
  const role = useSelector((state) => state.auth.user?.role);
  const canEdit = role === "admin" || role === "editor";
  const { data: tree = [] } = useGetFeatureTreeQuery(selectedProductId, {
    skip: !selectedProductId
  });
  const { data: flatFeatures = [] } = useGetFeaturesQuery(selectedProductId, {
    skip: !selectedProductId
  });
  const [createFeature] = useCreateFeatureMutation();
  const [updateFeature] = useUpdateFeatureMutation();
  const [archiveFeature] = useArchiveFeatureMutation();
  const [form, setForm] = useState({
    name: "",
    description: "",
    status: "idea",
    priority: "medium",
    parentId: ""
  });

  const submit = async (event) => {
    event.preventDefault();
    if (!selectedProductId || !form.name.trim()) {
      return;
    }
    await createFeature({
      productId: selectedProductId,
      name: form.name,
      description: form.description,
      status: form.status,
      priority: form.priority,
      parentId: form.parentId || null
    });
    setForm({
      name: "",
      description: "",
      status: "idea",
      priority: "medium",
      parentId: ""
    });
  };

  if (!selectedProductId) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
        Select a product first.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
        <h2 className="mb-4 text-xl font-semibold text-slate-900">Feature Hierarchy</h2>
        <Tree
          nodes={tree}
          isRoot
          canEdit={canEdit}
          onStatusChange={(id, status) => updateFeature({ productId: selectedProductId, id, status })}
          onArchive={(id) => archiveFeature({ productId: selectedProductId, id })}
        />
      </section>
      {canEdit ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-base font-semibold text-slate-900">Add Feature</h3>
          <form onSubmit={submit} className="space-y-3">
            <input
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-blue-500 focus:ring-2"
              placeholder="Feature name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <textarea
              className="min-h-24 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-blue-500 focus:ring-2"
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <select
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-blue-500 focus:ring-2"
              value={form.parentId}
              onChange={(e) => setForm({ ...form, parentId: e.target.value })}
            >
              <option value="">No parent (top-level)</option>
              {flatFeatures.map((feature) => (
                <option key={feature.id} value={feature.id}>
                  {feature.name}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <select
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-blue-500 focus:ring-2"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              <select
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-blue-500 focus:ring-2"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                {priorityOptions.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>
            <button className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
              Create feature
            </button>
          </form>
        </section>
      ) : null}
    </div>
  );
}

function Tree({ nodes, canEdit, onStatusChange, onArchive, isRoot = false }) {
  return (
    <ul className={`${isRoot ? "space-y-3" : "ml-6 mt-3 space-y-3 border-l border-slate-300 pl-4"}`}>
      {nodes.map((node) => (
        <li key={node.id} className="relative">
          {!isRoot ? <span className="absolute -left-4 top-6 h-px w-4 bg-slate-300" /> : null}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <strong className="mr-1 text-sm text-slate-900">{node.name}</strong>
              <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs text-slate-700">
                {node.status}
              </span>
              <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs text-indigo-700">
                {node.priority}
              </span>
              {canEdit ? (
                <>
                  <select
                    className="ml-auto rounded-lg border border-slate-300 px-2 py-1 text-xs outline-none ring-blue-500 focus:ring-2"
                    value={node.status}
                    onChange={(e) => onStatusChange(node.id, e.target.value)}
                  >
                    {statusOptions.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  <button
                    className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-700"
                    onClick={() => onArchive(node.id)}
                  >
                    Archive
                  </button>
                </>
              ) : null}
            </div>
            {node.description ? <div className="mt-2 text-sm text-slate-600">{node.description}</div> : null}
          </div>
          {node.children?.length ? (
            <Tree
              nodes={node.children}
              canEdit={canEdit}
              onStatusChange={onStatusChange}
              onArchive={onArchive}
            />
          ) : null}
        </li>
      ))}
    </ul>
  );
}
