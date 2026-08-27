import { useState } from "react";
import { useSelector } from "react-redux";
import {
  useApproveDocMutation,
  useGenerateDocMutation,
  useGetDocsQuery,
  useRejectDocMutation
} from "../services/api";

const apiBase = (import.meta.env.VITE_API_BASE || "http://localhost:3000/api").replace(/\/$/, "");

export function DocsPage() {
  const role = useSelector((state) => state.auth.user?.role);
  const token = useSelector((state) => state.auth.token);
  const selectedProductId = useSelector((state) => state.ui.selectedProductId);
  const canGenerate = role === "admin" || role === "editor";
  const isAdmin = role === "admin";
  const { data: docs = [] } = useGetDocsQuery(selectedProductId, {
    skip: !selectedProductId
  });
  const [generateDoc] = useGenerateDocMutation();
  const [approveDoc] = useApproveDocMutation();
  const [rejectDoc] = useRejectDocMutation();
  const [docType, setDocType] = useState("internal");
  const [format, setFormat] = useState("markdown");
  const [rejectReasonById, setRejectReasonById] = useState({});
  const [downloadError, setDownloadError] = useState("");

  const downloadDoc = async (docId) => {
    setDownloadError("");
    try {
      const response = await fetch(`${apiBase}/products/${selectedProductId}/docs/${docId}/download`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!response.ok) {
        throw new Error("Download failed");
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `doc-${docId}`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      setDownloadError("Unable to download this doc in its current approval state.");
    }
  };

  if (!selectedProductId) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
        Select a product first.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      {canGenerate ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-xl font-semibold text-slate-900">Generate Doc</h2>
          <div className="flex flex-wrap items-center gap-2">
            <select
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-blue-500 focus:ring-2"
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
            >
              <option value="internal">internal</option>
              <option value="customer_facing">customer_facing</option>
            </select>
            <select
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-blue-500 focus:ring-2"
              value={format}
              onChange={(e) => setFormat(e.target.value)}
            >
              <option value="markdown">markdown</option>
              <option value="html">html</option>
            </select>
            <button
              className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              onClick={() => generateDoc({ productId: selectedProductId, type: docType, format })}
            >
              Generate
            </button>
          </div>
        </section>
      ) : null}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-xl font-semibold text-slate-900">Docs</h2>
        {downloadError ? (
          <div className="mb-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{downloadError}</div>
        ) : null}
        {docs.length === 0 ? <div className="text-sm text-slate-500">No docs generated yet.</div> : null}
        {docs.map((doc) => (
          <div
            key={doc.id}
            className="mb-3 flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 md:flex-row md:items-center md:justify-between"
          >
            <div>
              <strong className="text-sm text-slate-900">{doc.type}</strong>
              <span className="text-sm text-slate-600"> · {doc.format}</span>
              <div className="mt-1 text-xs text-slate-500">{doc.status}</div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                onClick={() => downloadDoc(doc.id)}
              >
                Download
              </button>
              {isAdmin && doc.status === "pending_approval" ? (
                <>
                  <button
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    onClick={() => approveDoc({ productId: selectedProductId, id: doc.id })}
                  >
                    Approve
                  </button>
                  <input
                    className="w-40 rounded-lg border border-slate-300 px-2 py-1.5 text-xs outline-none ring-blue-500 focus:ring-2"
                    placeholder="Reject reason"
                    value={rejectReasonById[doc.id] || ""}
                    onChange={(e) =>
                      setRejectReasonById({ ...rejectReasonById, [doc.id]: e.target.value })
                    }
                  />
                  <button
                    className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                    onClick={() =>
                      rejectDoc({
                        productId: selectedProductId,
                        id: doc.id,
                        reason: rejectReasonById[doc.id] || ""
                      })
                    }
                  >
                    Reject
                  </button>
                </>
              ) : null}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
