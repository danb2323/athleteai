import { useState } from "react";
import { Link } from "react-router-dom";
import { authApi } from "../api/authApi";
import { useToast } from "../context/ToastContext";
import AuthShell from "../components/common/AuthShell";
import Spinner from "../components/common/Spinner";

export default function ForgotPasswordPage() {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authApi.forgotPassword(email);
      setSent(true);
    } catch {
      // Endpoint always returns success to avoid account enumeration; show
      // the same confirmation regardless.
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="We'll email you a secure link to set a new one."
      footer={
        <Link to="/login" className="font-semibold text-accent-lime hover:underline">
          Back to log in
        </Link>
      }
    >
      {sent ? (
        <div className="card text-sm text-ink-muted">
          If <span className="text-ink">{email}</span> is registered, a reset link is on its way.
          Check your inbox (and spam folder).
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" required className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? <Spinner /> : "Send reset link"}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
