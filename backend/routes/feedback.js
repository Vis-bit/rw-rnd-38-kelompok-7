import { Router } from "express";
import {
  createFeedback,
  listFeedback,
  getFeedback,
  updateFeedback,
  deleteFeedback,
  claimGuestFeedback,
} from "../controllers/feedbackController.js";
import { optionalAuth, authenticate } from "../middleware/auth.js";

const router = Router();

router.post("/claim", authenticate, claimGuestFeedback);

router.use(optionalAuth);

router.post("/", createFeedback);
router.get("/", listFeedback);
router.get("/:id", getFeedback);
router.put("/:id", updateFeedback);
router.delete("/:id", deleteFeedback);

export default router;
