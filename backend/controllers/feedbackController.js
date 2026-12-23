import { prisma } from "../lib/prisma.js";
import {
  createFeedbackSchema,
  updateFeedbackSchema,
} from "../utils/validate.js";

const isAdmin = (req) => req.user?.role === "ADMIN";

function scopeWhere(req, id) {
  const where = { id };
  if (!isAdmin(req)) where.userId = req.user.id;
  return where;
}

const optional = (v) => (v === "" ? null : v);

// POST /api/feedback
export async function createFeedback(req, res, next) {
  try {
    const data = createFeedbackSchema.parse(req.body);
    const feedback = await prisma.feedback.create({
      data: {
        name: data.name,
        eventName: data.eventName,
        rating: data.rating,
        comment: optional(data.comment),
        status: data.status ?? "open",
        userId: req.user.id,
      },
    });
    res.status(201).json(feedback);
  } catch (err) {
    next(err);
  }
}

// GET /api/feedback  (admin: all, user: own)  ?status= &q=
export async function listFeedback(req, res, next) {
  try {
    const { status, q } = req.query;
    const where = {};
    if (!isAdmin(req)) where.userId = req.user.id;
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
    const feedback = await prisma.feedback.findFirst({
      where: scopeWhere(req, req.params.id),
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
    const data = updateFeedbackSchema.parse(req.body);
    if ("comment" in data) data.comment = optional(data.comment);

    const existing = await prisma.feedback.findFirst({
      where: scopeWhere(req, req.params.id),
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
    const existing = await prisma.feedback.findFirst({
      where: scopeWhere(req, req.params.id),
    });
    if (!existing)
      return res.status(404).json({ message: "Feedback not found" });

    await prisma.feedback.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
