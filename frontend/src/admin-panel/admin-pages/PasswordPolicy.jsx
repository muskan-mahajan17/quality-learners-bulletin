
import { useState } from "react";

function PasswordPolicy() {
  const [policy, setPolicy] = useState({
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumber: true,
    requireSpecialChar: true,
    passwordExpiry: 90,
    maxLoginAttempts: 5,
    lockoutDuration: 15,
  });

  const updatePolicy = (field, value) => {
    setPolicy((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    alert(
      "Password policy updated in frontend state. Backend integration is pending."
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Password Policy
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Configure password requirements and account security rules.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">
            Password Requirements
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Set the rules that users must follow when creating passwords.
          </p>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Minimum Password Length
              </label>
              <input
                type="number"
                min="8"
                max="32"
                value={policy.minLength}
                onChange={(e) =>
                  updatePolicy("minLength", Number(e.target.value))
                }
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />
              <p className="mt-1 text-xs text-slate-400">
                Minimum 8 characters recommended.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Password Expiry (Days)
              </label>
              <input
                type="number"
                min="0"
                max="365"
                value={policy.passwordExpiry}
                onChange={(e) =>
                  updatePolicy("passwordExpiry", Number(e.target.value))
                }
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />
              <p className="mt-1 text-xs text-slate-400">
                Enter 0 if passwords should not expire.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <h3 className="font-medium text-slate-700">
              Password Complexity
            </h3>

            {[
              ["requireUppercase", "Require uppercase letter (A-Z)"],
              ["requireLowercase", "Require lowercase letter (a-z)"],
              ["requireNumber", "Require at least one number (0-9)"],
              ["requireSpecialChar", "Require special character (@, #, !)"],
            ].map(([field, label]) => (
              <label
                key={field}
                className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 p-4"
              >
                <span className="text-sm text-slate-700">{label}</span>
                <input
                  type="checkbox"
                  checked={policy[field]}
                  onChange={(e) => updatePolicy(field, e.target.checked)}
                  className="h-5 w-5 accent-blue-600"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">
            Login Security
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Configure failed login attempt and account lockout settings.
          </p>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Maximum Failed Login Attempts
              </label>
              <input
                type="number"
                min="1"
                max="20"
                value={policy.maxLoginAttempts}
                onChange={(e) =>
                  updatePolicy("maxLoginAttempts", Number(e.target.value))
                }
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Account Lockout Duration (Minutes)
              </label>
              <input
                type="number"
                min="1"
                max="1440"
                value={policy.lockoutDuration}
                onChange={(e) =>
                  updatePolicy("lockoutDuration", Number(e.target.value))
                }
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Save Password Policy
          </button>
        </div>
      </form>
    </div>
  );
}

export default PasswordPolicy;
