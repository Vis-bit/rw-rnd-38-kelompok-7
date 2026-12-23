import React, { useEffect, useState } from "react";

export default function FeedbackForm({
  initialData = null,
  defaultName = "",
  onSubmit,
  onCancel,
  submitLabel = "Kirim Feedback",
  allowStatus = false,
}) {
  const [name, setName] = useState(initialData?.name ?? defaultName);
  const [eventName, setEventName] = useState(initialData?.eventName ?? "");
  const [rating, setRating] = useState(initialData?.rating ?? 5);
  const [comment, setComment] = useState(initialData?.comment ?? "");
  const [status, setStatus] = useState(initialData?.status ?? "open");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData) {
      setName(initialData.name ?? "");
      setEventName(initialData.eventName ?? "");
      setRating(initialData.rating ?? 5);
      setComment(initialData.comment ?? "");
      setStatus(initialData.status ?? "open");
    }
  }, [initialData]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        eventName: eventName.trim(),
        rating: Number(rating),
        comment: comment.trim(),
        ...(allowStatus ? { status } : {}),
      };
      await onSubmit(payload);
      if (!initialData) {
        setEventName("");
        setRating(5);
        setComment("");
      }
    } catch (err) {
      setError(err.message || "Gagal menyimpan feedback");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Nama Peserta
        </label>
        <input
          type="text"
          required
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Contoh: Budi Santoso"
          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Nama Acara / Event
        </label>
        <input
          type="text"
          required
          maxLength={150}
          value={eventName}
          onChange={(e) => setEventName(e.target.value)}
          placeholder="Contoh: Workshop React Fundamentals"
          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Rating (1–5)
          </label>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className={`w-9 h-9 rounded-lg text-sm font-semibold border transition ${
                  star <= rating
                    ? "bg-amber-400 border-amber-400 text-white"
                    : "bg-white border-slate-200 text-slate-400 hover:border-amber-300"
                }`}
                aria-label={`Rating ${star}`}
              >
                ★
              </button>
            ))}
            <span className="ml-2 text-sm font-medium text-slate-600">
              {rating}/5
            </span>
          </div>
        </div>

        {allowStatus && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="open">Open</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Komentar <span className="text-slate-400 font-normal">(opsional)</span>
        </label>
        <textarea
          rows={3}
          maxLength={1000}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Bagikan pengalaman atau saran untuk acara ini..."
          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div className="flex items-center justify-end gap-2 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
          >
            Batal
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg transition"
        >
          {submitting ? "Menyimpan..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
