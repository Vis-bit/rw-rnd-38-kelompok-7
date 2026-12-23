import { api, getGuestId, clearGuestId } from "./client";

export const feedbackStore = {
  list: (params) => api.listFeedback(params),
  create: (payload) => api.createFeedback(payload),
  update: (id, payload) => api.updateFeedback(id, payload),
  remove: (id) => api.deleteFeedback(id),
};

export async function migrateGuestFeedback() {
  const guestId = localStorage.getItem("bncc_guest_id");
  if (!guestId) return 0;
  try {
    const res = await api.claimGuestFeedback(guestId);
    clearGuestId();
    return res?.claimed ?? 0;
  } catch {
    return 0;
  }
}
