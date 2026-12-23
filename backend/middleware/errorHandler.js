import { ZodError } from "zod";

export function notFound(req, res) {
  res.status(404).json({ message: "Route not found" });
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: "Validation failed",
      errors: err.errors.map((e) => ({
        field: e.path.join("."),
        message: e.message,
      })),
    });
  }

  if (err.code === "P2025") {
    return res.status(404).json({ message: "Feedback not found" });
  }
  if (err.code === "P2002") {
    return res.status(409).json({ message: "Email already registered" });
  }

  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || "Internal server error",
  });
}
