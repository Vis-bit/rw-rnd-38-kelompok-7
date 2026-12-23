import React, { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../api/client";
import Navbar from "../components/Navbar";
import FeedbackForm from "../components/FeedbackForm";

const STATUS_TABS = [
  { value: "all", label: "Semua" },
  { value: "open", label: "Open" },
  { value: "resolved", label: "Resolved" },
];

export default function AdminPage() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  const [togglingId, setTogglingId] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchInput), 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchFeedbacks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.listFeedback({
        status: statusFilter,
        q: debouncedQuery,
      });
      setFeedbacks(data);
    } catch (err) {
      setError(err.message || "Gagal memuat data feedback");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, debouncedQuery]);

  useEffect(() => {
    fetchFeedbacks();
  }, [fetchFeedbacks]);

  const stats = useMemo(() => {
    const total = feedbacks.length;
    const open = feedbacks.filter((f) => f.status === "open").length;
    const resolved = feedbacks.filter((f) => f.status === "resolved").length;
    const avgRating =
      total > 0
        ? (feedbacks.reduce((sum, f) => sum + f.rating, 0) / total).toFixed(1)
        : "0.0";
    return { total, open, resolved, avgRating };
  }, [feedbacks]);

  async function handleToggleStatus(item) {
    const nextStatus = item.status === "open" ? "resolved" : "open";
    setTogglingId(item.id);
    setError("");
    try {
      const updated = await api.updateFeedback(item.id, { status: nextStatus });
      setFeedbacks((prev) =>
        prev
          .map((f) => (f.id === item.id ? { ...f, ...updated } : f))
          .filter((f) => statusFilter === "all" || f.status === statusFilter)
      );
    } catch (err) {
      setError(err.message || "Gagal mengubah status");
    } finally {
      setTogglingId(null);
    }
  }

  async function handleEditSubmit(payload) {
    const updated = await api.updateFeedback(editingItem.id, payload);
    setFeedbacks((prev) =>
      prev
        .map((f) => (f.id === editingItem.id ? { ...f, ...updated } : f))
        .filter((f) => statusFilter === "all" || f.status === statusFilter)
    );
    setEditingItem(null);
  }

  async function handleConfirmDelete() {
    if (!deletingItem) return;
    setDeleting(true);
    setError("");
    try {
      await api.deleteFeedback(deletingItem.id);
      setFeedbacks((prev) => prev.filter((f) => f.id !== deletingItem.id));
      setDeletingItem(null);
    } catch (err) {
      setError(err.message || "Gagal menghapus feedback");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Admin Panel — Event Feedback
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Kelola seluruh feedback peserta acara internal BNCC, ubah status
              tindak lanjut, atau hapus data.
            </p>
          </div>
          <button
            type="button"
            onClick={fetchFeedbacks}
            disabled={loading}
            className="self-start sm:self-auto px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg shadow-sm transition disabled:opacity-50"
          >
            {loading ? "Memuat..." : "Muat Ulang"}
          </button>
        </div>

        {/* Summary KPI Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              Total Feedback
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900">
              {stats.total}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
            <div className="text-xs font-medium text-amber-600 uppercase tracking-wide">
              Open
            </div>
            <div className="mt-2 text-2xl font-bold text-amber-600">
              {stats.open}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
            <div className="text-xs font-medium text-emerald-600 uppercase tracking-wide">
              Resolved
            </div>
            <div className="mt-2 text-2xl font-bold text-emerald-600">
              {stats.resolved}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              Rata-rata Rating
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-2xl font-bold text-slate-900">
                {stats.avgRating}
              </span>
              <span className="text-sm text-amber-500 font-semibold">★ / 5</span>
            </div>
          </div>
        </section>

        {/* Filter & Search Bar */}
        <section className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg self-start">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setStatusFilter(tab.value)}
                  className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition ${
                    active
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-80">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari nama, event, atau komentar..."
              className="w-full pl-3 pr-9 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
                aria-label="Hapus pencarian"
              >
                ✕
              </button>
            )}
          </div>
        </section>

        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-500">
            Memuat daftar feedback...
          </div>
        ) : feedbacks.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
            <p className="text-base font-medium text-slate-800">
              Tidak ada feedback ditemukan
            </p>
            <p className="text-sm text-slate-500 mt-1">
              Coba ubah filter status atau kata kunci pencarian.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      <th className="py-3.5 px-4">Peserta</th>
                      <th className="py-3.5 px-4">Acara</th>
                      <th className="py-3.5 px-4">Rating</th>
                      <th className="py-3.5 px-4">Komentar</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {feedbacks.map((item) => {
                      const isResolved = item.status === "resolved";
                      const isToggling = togglingId === item.id;
                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-slate-50/80 transition"
                        >
                          <td className="py-3.5 px-4 align-top">
                            <div className="font-medium text-slate-900">
                              {item.name}
                            </div>
                            {item.user?.email && (
                              <div className="text-xs text-slate-500">
                                {item.user.email}
                              </div>
                            )}
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              {new Date(item.createdAt).toLocaleDateString(
                                "id-ID",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                }
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 align-top font-medium text-slate-800">
                            {item.eventName}
                          </td>
                          <td className="py-3.5 px-4 align-top whitespace-nowrap">
                            <span className="text-amber-400">
                              {"★".repeat(item.rating)}
                            </span>
                            <span className="text-slate-300">
                              {"★".repeat(5 - item.rating)}
                            </span>
                            <span className="ml-1.5 text-xs font-medium text-slate-600">
                              {item.rating}/5
                            </span>
                          </td>
                          <td className="py-3.5 px-4 align-top max-w-xs">
                            {item.comment ? (
                              <p className="text-slate-700 line-clamp-2">
                                {item.comment}
                              </p>
                            ) : (
                              <span className="text-slate-400 italic">
                                Tidak ada komentar
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 align-top">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                                isResolved
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-amber-100 text-amber-700"
                              }`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={isToggling}
                                onClick={() => handleToggleStatus(item)}
                                className={`px-2.5 py-1 text-xs font-medium rounded-lg transition disabled:opacity-50 ${
                                  isResolved
                                    ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                                    : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                }`}
                              >
                                {isToggling
                                  ? "..."
                                  : isResolved
                                  ? "Buka Lagi"
                                  : "Selesaikan"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingItem(item)}
                                className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingItem(item)}
                                className="px-2.5 py-1 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition"
                              >
                                Hapus
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-3">
              {feedbacks.map((item) => {
                const isResolved = item.status === "resolved";
                const isToggling = togglingId === item.id;
                return (
                  <div
                    key={item.id}
                    className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-slate-900">
                          {item.eventName}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {item.name}
                          {item.user?.email ? ` (${item.user.email})` : ""}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                          isResolved
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <div className="text-sm">
                      <span className="text-amber-400">
                        {"★".repeat(item.rating)}
                      </span>
                      <span className="text-slate-300">
                        {"★".repeat(5 - item.rating)}
                      </span>
                      <span className="ml-1.5 text-xs font-medium text-slate-600">
                        {item.rating}/5
                      </span>
                    </div>

                    {item.comment && (
                      <p className="text-sm text-slate-700">{item.comment}</p>
                    )}

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        disabled={isToggling}
                        onClick={() => handleToggleStatus(item)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg transition disabled:opacity-50 ${
                          isResolved
                            ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                            : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        }`}
                      >
                        {isToggling
                          ? "..."
                          : isResolved
                          ? "Buka Lagi"
                          : "Selesaikan"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingItem(item)}
                        className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingItem(item)}
                        className="px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </main>

      {/* Edit Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900">
                Edit Feedback
              </h2>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="text-slate-400 hover:text-slate-600 text-sm"
              >
                ✕
              </button>
            </div>
            <FeedbackForm
              initialData={editingItem}
              allowStatus
              submitLabel="Simpan Perubahan"
              onSubmit={handleEditSubmit}
              onCancel={() => setEditingItem(null)}
            />
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">
              Hapus Feedback?
            </h2>
            <p className="text-sm text-slate-600">
              Feedback untuk acara{" "}
              <span className="font-semibold text-slate-800">
                {deletingItem.eventName}
              </span>{" "}
              oleh{" "}
              <span className="font-semibold text-slate-800">
                {deletingItem.name}
              </span>{" "}
              akan dihapus permanen.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeletingItem(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-lg transition"
              >
                {deleting ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
