import { useState } from "react";
import { formatRoleList, getLoggedInUser } from "../utils/rbac";

export default function ESignModal({
  isOpen,
  onClose,
  onConfirm,
  actionTitle = "Electronic Signature Verification",
  defaultMeaning = "I hereby electronically sign and approve this workflow action.",
  requireRemarks = false,
  remarksLabel = "Remarks / Decision Comments",
  loading = false,
}) {
  const user = getLoggedInUser();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [meaning, setMeaning] = useState(defaultMeaning);
  const [remarks, setRemarks] = useState("");
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleClose = () => {
    setPassword("");
    setShowPassword(false);
    setError("");
    onClose?.();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!password) {
      setError("Please enter your account password to sign.");
      return;
    }
    if (!meaning.trim()) {
      setError("Signature meaning is required.");
      return;
    }
    if (requireRemarks && !remarks.trim()) {
      setError(`${remarksLabel} is required.`);
      return;
    }
    try {
      await onConfirm({
        esign_password: password,
        signature_meaning: meaning.trim(),
        remarks: remarks.trim(),
      });
      setPassword("");
      setShowPassword(false);
      setRemarks("");
    } catch (err) {
      setError(err.message || "E-Signature failed.");
    }
  };

  return (
    <div className="fixed inset-0 z-[220] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="bg-gradient-to-r from-[#10283f] to-[#087f83] px-6 py-5 text-white">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#aee5d5]">
            21 CFR Part 11 · Electronic Signature
          </p>
          <h3 className="mt-1 text-lg font-bold">{actionTitle}</h3>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Signer Name:</span>
              <span className="font-bold text-slate-800">{user?.fullName || user?.username}</span>
            </div>
            <div className="mt-1.5 flex justify-between gap-2">
              <span className="shrink-0 text-slate-500">Authenticated Role(s):</span>
              <span className="text-right font-bold text-teal-700">{formatRoleList(user)}</span>
            </div>
          </div>

          {requireRemarks && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {remarksLabel} *
              </label>
              <textarea
                rows={3}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Enter detailed decision remarks..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#087f83]"
                required
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Signature Meaning *
            </label>
            <input
              type="text"
              value={meaning}
              onChange={(e) => setMeaning(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#087f83]"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Confirm Account Password *
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your login password to apply e-signature"
                autoComplete="current-password"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-3.5 pr-20 text-sm outline-none focus:border-[#087f83]"
                required
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 inline-flex -translate-y-1/2 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold text-[#087f83] hover:bg-teal-50"
              >
                {showPassword ? "HIDE" : "SHOW"}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-[#087f83] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#06686b] disabled:opacity-60"
            >
              {loading ? "Signing..." : "Confirm & E-Sign"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
