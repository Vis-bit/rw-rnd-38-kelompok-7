import { Router } from "express";
import {
  createFeedback,
  listFeedback,
  getFeedback,
  updateFeedback,
  deleteFeedback,
} from "../controllers/feedbackController.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

// Every feedback route requires a logged-in user.
// Ownership vs. admin override is enforced inside each controller.
router.use(authenticate);

router.post("/", createFeedback);
router.get("/", listFeedback);
router.get("/:id", getFeedback);
router.put("/:id", updateFeedback);
router.delete("/:id", deleteFeedback);

export default router;
