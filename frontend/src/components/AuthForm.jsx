import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export function AuthForm({ isRegister }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/feedback";

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: "" }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setBusy(true);
    try {
      if (isRegister) {
        await register(form.name, form.email, form.password);
      } else {
        await login(form.email, form.password);
      }
      navigate(from, { replace: true });
    } catch (err) {
      const mapped = {};
      if (Array.isArray(err.errors)) {
        for (const e of err.errors) {
          mapped[e.field] = e.message;
        }
        setFieldErrors(mapped);
      } else {
        setError(err.message || "Something went wrong");
      }
    } finally {
      setBusy(false);
    }
  }

  const field =
    "mt-1 w-full rounded-md border border-hairline bg-card px-3 py-2 text-sm text-ink-primary placeholder:text-ink-muted transition-colors ease focus:border-accent focus:outline-none";

  return (
    <div className="grid min-h-[calc(100vh-56px)] place-items-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span
            className="bncc-logo mx-auto mb-3 h-12 w-12"
            role="img"
            aria-label="BNCC"
          />
          <h1 className="text-2xl font-medium text-ink-primary">
            {isRegister ? "Register" : "Login"}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            BNCC Internal Event Feedback
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-hairline bg-card p-6 shadow-card"
        >
          <div className="space-y-4">
            {isRegister && (
              <label className="block text-sm text-ink-secondary">
                Name
                <input
                  className={field}
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  placeholder="Alex"
                  required
                />
                {fieldErrors?.name && (
                  <p className="mt-1 text-sm text-negative">
                    {fieldErrors.name}
                  </p>
                )}
              </label>
            )}
            <label className="block text-sm text-ink-secondary">
              Email
              <input
                className={field}
                type="email"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                placeholder="you@bncc.net"
                required
              />
              {fieldErrors?.email && (
                <p className="mt-1 text-sm text-negative">
                  {fieldErrors.email}
                </p>
              )}
            </label>
            <label className="block text-sm text-ink-secondary">
              Password
              <input
                className={field}
                type="password"
                value={form.password}
                onChange={(e) => set("password", e.target.value)}
                placeholder="At least 6 characters"
                required
              />
              {fieldErrors?.password && (
                <p className="mt-1 text-sm text-negative">
                  {fieldErrors.password}
                </p>
              )}
            </label>
          </div>

          {error && <p className="mt-4 text-sm text-negative">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="mt-6 h-10 w-full rounded-md bg-accent text-sm font-medium text-white transition-colors ease hover:bg-accent-hover disabled:opacity-60"
          >
            {busy ? "Please wait" : isRegister ? "Register" : "Login"}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-ink-secondary">
          {isRegister ? "Already have an account?" : "New here?"}{" "}
          <Link
            to={isRegister ? "/login" : "/register"}
            className="font-medium text-accent hover:underline"
          >
            {isRegister ? "Login" : "Create an account"}
          </Link>
        </p>
      </div>
    </div>
  );
}
