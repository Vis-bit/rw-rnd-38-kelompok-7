import { prisma } from "../lib/prisma.js";
import {
  createFeedbackSchema,
  updateFeedbackSchema,
} from "../utils/validate.js";

const isAdmin = (req) => req.user?.role === "ADMIN";
const optional = (v) => (v === "" ? null : v);

function ownerScope(req) {
  if (isAdmin(req)) return {}; // no restriction
  if (req.user) return { userId: req.user.id };
  if (req.guestId) return { guestId: req.guestId };
  return null;
}

// POST /api/feedback  (user or guest)
export async function createFeedback(req, res, next) {
  try {
    const data = createFeedbackSchema.parse(req.body);

    if (!req.user && !req.guestId) {
      return res.status(400).json({ message: "Missing guest id" });
    }

    const feedback = await prisma.feedback.create({
      data: {
        name: data.name,
        eventName: data.eventName,
        rating: data.rating,
        comment: optional(data.comment),
        status: data.status ?? "open",
        userId: req.user ? req.user.id : null,
        guestId: req.user ? null : req.guestId,
      },
    });
    res.status(201).json(feedback);
  } catch (err) {
    next(err);
  }
}

// GET /api/feedback  (admin: all, user: own, guest: own guest rows)  ?status= &q=
export async function listFeedback(req, res, next) {
  try {
    const scope = ownerScope(req);
    if (scope === null) return res.json([]); // unknown guest: nothing to show

    const { status, q } = req.query;
    const where = { ...scope };
    if (status === "open" || status === "resolved") where.status = status;
    if (q && q.trim()) {
      where.OR = [
        { name: { contains: q.trim(), mode: "insensitive" } },
        { eventName: { contains: q.trim(), mode: "insensitive" } },
        { comment: { contains: q.trim(), mode: "insensitive" } },
      ];
    }

    const feedbacks = await prisma.feedback.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: isAdmin(req)
        ? { user: { select: { id: true, name: true, email: true } } }
        : undefined,
    });
    res.json(feedbacks);
  } catch (err) {
    next(err);
  }
}

// GET /api/feedback/:id
export async function getFeedback(req, res, next) {
  try {
    const scope = ownerScope(req);
    if (scope === null)
      return res.status(404).json({ message: "Feedback not found" });

    const feedback = await prisma.feedback.findFirst({
      where: { id: req.params.id, ...scope },
    });
    if (!feedback)
      return res.status(404).json({ message: "Feedback not found" });
    res.json(feedback);
  } catch (err) {
    next(err);
  }
}

// PUT /api/feedback/:id
export async function updateFeedback(req, res, next) {
  try {
    const scope = ownerScope(req);
    if (scope === null)
      return res.status(404).json({ message: "Feedback not found" });

    const data = updateFeedbackSchema.parse(req.body);
    if ("comment" in data) data.comment = optional(data.comment);

    const existing = await prisma.feedback.findFirst({
      where: { id: req.params.id, ...scope },
    });
    if (!existing)
      return res.status(404).json({ message: "Feedback not found" });

    const feedback = await prisma.feedback.update({
      where: { id: req.params.id },
      data,
    });
    res.json(feedback);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/feedback/:id
export async function deleteFeedback(req, res, next) {
  try {
    const scope = ownerScope(req);
    if (scope === null)
      return res.status(404).json({ message: "Feedback not found" });

    const existing = await prisma.feedback.findFirst({
      where: { id: req.params.id, ...scope },
    });
    if (!existing)
      return res.status(404).json({ message: "Feedback not found" });

    await prisma.feedback.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// POST /api/feedback/claim  (new user claims their guest rows)
export async function claimGuestFeedback(req, res, next) {
  try {
    const guestId = (req.body?.guestId || "").trim();
    if (!guestId) return res.json({ claimed: 0 });

    const result = await prisma.feedback.updateMany({
      where: { guestId, userId: null },
      data: { userId: req.user.id, guestId: null },
    });
    res.json({ claimed: result.count });
  } catch (err) {
    next(err);
  }
}
