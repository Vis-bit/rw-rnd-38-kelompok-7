import React from "react";

export default function FeedbackCard({ item, onEdit, onDelete }) {
  const isResolved = item.status === "resolved";

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow transition">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-slate-900">{item.eventName}</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Oleh {item.name} •{" "}
            {new Date(item.createdAt).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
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

      <div className="mt-2.5 flex items-center gap-1 text-amber-400 text-sm">
        {"★".repeat(item.rating)}
        <span className="text-slate-300">{"★".repeat(5 - item.rating)}</span>
        <span className="ml-1.5 text-xs font-medium text-slate-600">
          {item.rating}/5
        </span>
      </div>

      {item.comment && (
        <p className="mt-2 text-sm text-slate-700 leading-relaxed">
          {item.comment}
        </p>
      )}

      {(onEdit || onDelete) && (
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(item)}
              className="px-3 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
            >
              Edit
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(item)}
              className="px-3 py-1 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition"
            >
              Hapus
            </button>
          )}
        </div>
      )}
    </div>
  );
}
