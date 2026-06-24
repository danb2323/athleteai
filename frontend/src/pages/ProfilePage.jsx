import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { userApi } from "../api/userApi";
import Spinner from "../components/common/Spinner";
import Badge from "../components/common/Badge";

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({
    firstName: "", lastName: "", bio: "", position: "", school: "", graduationYear: "",
    height: "", weight: "", dominantFoot: "",
  });
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    if (user?.profile) {
      const p = user.profile;
      setForm({
        firstName: p.firstName || "", lastName: p.lastName || "", bio: p.bio || "",
        position: p.position || "", school: p.school || "",
        graduationYear: p.graduationYear || "", height: p.height || "",
        weight: p.weight || "", dominantFoot: p.dominantFoot || "",
      });
    }
  }, [user]);

  const update = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const saveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      // Only send fields that have values; coerce numeric inputs.
      const payload = {};
      for (const [k, v] of Object.entries(form)) {
        if (v === "" || v === null) continue;
        payload[k] = ["graduationYear", "height", "weight"].includes(k) ? Number(v) : v;
      }
      await userApi.updateProfile(payload);
      await refreshUser();
      toast.success("Profile saved");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (pw.newPassword.length < 8) {
      toast.error("New password must be at least 8 characters");
      return;
    }
    setSavingPw(true);
    try {
      await userApi.changePassword(pw);
      toast.success("Password changed");
      setPw({ currentPassword: "", newPassword: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not change password");
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-accent-lime">Profile</p>
          <h1 className="mt-1 font-display text-5xl text-ink">Settings</h1>
        </div>
        <Badge variant={user?.role}>{user?.role}</Badge>
      </div>

      <form onSubmit={saveProfile} className="card mb-6 space-y-4">
        <h2 className="font-display text-2xl text-ink">Personal details</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="firstName">First name</label>
            <input id="firstName" className="input-field" value={form.firstName} onChange={update("firstName")} />
          </div>
          <div>
            <label className="label" htmlFor="lastName">Last name</label>
            <input id="lastName" className="input-field" value={form.lastName} onChange={update("lastName")} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="bio">Bio</label>
          <textarea id="bio" rows={3} className="input-field" value={form.bio} onChange={update("bio")} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="position">Position</label>
            <input id="position" className="input-field" value={form.position} onChange={update("position")} />
          </div>
          <div>
            <label className="label" htmlFor="school">School</label>
            <input id="school" className="input-field" value={form.school} onChange={update("school")} />
          </div>
          <div>
            <label className="label" htmlFor="graduationYear">Graduation year</label>
            <input id="graduationYear" type="number" className="input-field" value={form.graduationYear} onChange={update("graduationYear")} />
          </div>
          <div>
            <label className="label" htmlFor="dominantFoot">Dominant foot/hand</label>
            <input id="dominantFoot" className="input-field" value={form.dominantFoot} onChange={update("dominantFoot")} />
          </div>
          <div>
            <label className="label" htmlFor="height">Height (cm)</label>
            <input id="height" type="number" className="input-field" value={form.height} onChange={update("height")} />
          </div>
          <div>
            <label className="label" htmlFor="weight">Weight (kg)</label>
            <input id="weight" type="number" className="input-field" value={form.weight} onChange={update("weight")} />
          </div>
        </div>
        <button type="submit" className="btn-primary" disabled={savingProfile}>
          {savingProfile ? <Spinner /> : "Save profile"}
        </button>
      </form>

      <form onSubmit={savePassword} className="card space-y-4">
        <h2 className="font-display text-2xl text-ink">Change password</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="currentPassword">Current password</label>
            <input id="currentPassword" type="password" autoComplete="current-password" className="input-field"
              value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="newPassword">New password</label>
            <input id="newPassword" type="password" autoComplete="new-password" className="input-field"
              value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
          </div>
        </div>
        <button type="submit" className="btn-primary" disabled={savingPw}>
          {savingPw ? <Spinner /> : "Update password"}
        </button>
      </form>
    </div>
  );
}
