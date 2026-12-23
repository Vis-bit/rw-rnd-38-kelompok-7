import React, { useCallback, useEffect, useState } from "react";
import { feedbackStore } from "../api/feedbackStore";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import FeedbackForm from "../components/FeedbackForm";
import FeedbackCard from "../components/FeedbackCard";

export default function MyFeedbackPage() {
  const { user } = useAuth();
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingItem, setEditingItem] = useState(null);

  const fetchMyFeedback = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await feedbackStore.list();
      setFeedbacks(data);
    } catch (err) {
      setError(err.message || "Gagal memuat feedback");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyFeedback();
  }, [fetchMyFeedback, user?.id]);

  async function handleCreate(payload) {
    const created = await feedbackStore.create(payload);
    setFeedbacks((prev) => [created, ...prev]);
  }

  async function handleUpdate(payload) {
    const updated = await feedbackStore.update(editingItem.id, payload);
    setFeedbacks((prev) =>
      prev.map((f) => (f.id === editingItem.id ? updated : f)),
    );
    setEditingItem(null);
  }

  async function handleDelete(item) {
    if (!window.confirm(`Hapus feedback untuk "${item.eventName}"?`)) return;
    try {
      await feedbackStore.remove(item.id);
      setFeedbacks((prev) => prev.filter((f) => f.id !== item.id));
    } catch (err) {
      setError(err.message || "Gagal menghapus feedback");
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <section className="lg:col-span-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm sticky top-24">
            <h2 className="text-lg font-bold text-slate-900">
              Kirim Feedback Acara
            </h2>
            <p className="text-sm text-slate-500 mt-1 mb-5">
              Bantu tim BNCC meningkatkan kualitas workshop &amp; seminar
              internal.
            </p>
            <FeedbackForm
              defaultName={user?.name || ""}
              onSubmit={handleCreate}
            />
          </div>
        </section>

        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Riwayat Feedback Saya
            </h2>
            <span className="text-xs font-medium text-slate-500">
              {feedbacks.length} feedback
            </span>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
              Memuat feedback...
            </div>
          ) : feedbacks.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
              Belum ada feedback yang dikirim.
            </div>
          ) : (
            <div className="space-y-3">
              {feedbacks.map((item) => (
                <FeedbackCard
                  key={item.id}
                  item={item}
                  onEdit={(f) => setEditingItem(f)}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </section>
      </main>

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
              submitLabel="Simpan Perubahan"
              onSubmit={handleUpdate}
              onCancel={() => setEditingItem(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
