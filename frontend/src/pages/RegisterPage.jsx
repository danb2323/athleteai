import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import AuthShell from "../components/common/AuthShell";
import Spinner from "../components/common/Spinner";

export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    role: "ATHLETE",
    sport: "SOCCER",
  });
  const [loading, setLoading] = useState(false);

  const update = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    setLoading(true);
    try {
      await register(form);
      toast.success("Account created — let's go!");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not create account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Free for student-athletes and coaches."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-accent-lime hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="firstName">First name</label>
            <input id="firstName" required className="input-field" value={form.firstName} onChange={update("firstName")} />
          </div>
          <div>
            <label className="label" htmlFor="lastName">Last name</label>
            <input id="lastName" required className="input-field" value={form.lastName} onChange={update("lastName")} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" required autoComplete="email" className="input-field" value={form.email} onChange={update("email")} />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" required autoComplete="new-password" className="input-field" value={form.password} onChange={update("password")} />
          <p className="mt-1 text-xs text-ink-faint">At least 8 characters.</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="role">I am a</label>
            <select id="role" className="input-field" value={form.role} onChange={update("role")}>
              <option value="ATHLETE">Athlete</option>
              <option value="COACH">Coach</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="sport">Sport</label>
            <select id="sport" className="input-field" value={form.sport} onChange={update("sport")}>
              <option value="SOCCER">Soccer</option>
              <option value="BASKETBALL">Basketball</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
        </div>
        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? <Spinner /> : "Create account"}
        </button>
      </form>
    </AuthShell>
  );
}
