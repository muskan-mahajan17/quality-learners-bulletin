import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { forgotPasswordApi, loginApi } from "../services/api";
import { isAdminRole } from "../utils/rbac";
import loginBg from "../assets/login-bg.jpg";

const DEMO_ACCOUNTS = [
  ["System Administrator", "sysadmin"],
  ["Editorial Coordinator", "coordinator"],
  ["Contributor / Author", "author1"],
  ["Section Editor", "section_editor"],
  ["Technical Reviewer", "tech_reviewer"],
  ["Fact Checker", "fact_checker"],
  ["Editor-in-Chief", "uday_eic"],
  ["Graphics & Design Editor", "design_editor"],
  ["Final Publication Approver", "final_approver"],
  ["Reader", "reader1"],
];

function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotUsername, setForgotUsername] = useState("");
  const [forgotStatus, setForgotStatus] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!username.trim() || !password) {
      setMessage("Please enter your username and password.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const data = await loginApi({
        username: username.trim(),
        password,
      });

      localStorage.removeItem("token");
      localStorage.removeItem("user");
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");

      if (rememberMe) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
      } else {
        sessionStorage.setItem("token", data.token);
        sessionStorage.setItem("user", JSON.stringify(data.user));
      }

      const roleSummary = Array.isArray(data.user.roles) && data.user.roles.length > 0
        ? data.user.roles.join(", ")
        : data.user.role;

      window.dispatchEvent(
        new CustomEvent("ql:toast", {
          detail: {
            title: "Login Successful",
            message: `Welcome back, ${data.user.fullName || data.user.full_name || data.user.username} (${roleSummary}).`,
          },
        })
      );

      if (isAdminRole(data.user)) {
        navigate("/admin-dashboard", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (error) {
      setMessage(error.message || "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (!forgotUsername.trim()) return;
    try {
      const res = await forgotPasswordApi(forgotUsername.trim());
      setForgotStatus(res.message);
    } catch (err) {
      setForgotStatus(err.message);
    }
  };

  return (
    <main
      className="ql-login"
      style={{
        backgroundImage: `linear-gradient(135deg, rgba(255, 255, 255, 0.14) 0%, rgba(232, 246, 245, 0.08) 100%), url(${loginBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <style>{`
        * { box-sizing: border-box; }
        .ql-login {
          min-height: 100vh;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 35px;
          position: relative;
          overflow: hidden;
          font-family: Inter, "Segoe UI", Arial, sans-serif;
          background-color: #eef7f6;
        }
        .ql-container {
          width: 100%;
          max-width: 1080px;
          min-height: 620px;
          display: grid;
          grid-template-columns: 1fr 0.95fr;
          position: relative;
          z-index: 1;
          background: rgba(255, 255, 255, 0.96);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.88);
          border-radius: 25px;
          overflow: hidden;
          box-shadow: 0 28px 80px rgba(16, 40, 63, 0.12);
        }
        .ql-brand-panel {
          padding: 55px 50px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          background:
            radial-gradient(circle at 85% 15%, rgba(174, 229, 213, 0.16) 0%, transparent 45%),
            linear-gradient(155deg, #0d2338 0%, #10384e 52%, #0e636a 100%);
          color: white;
        }
        .ql-brand { display: flex; align-items: center; gap: 13px; margin-bottom: 48px; }
        .ql-logo {
          width: 49px; height: 49px; border-radius: 15px; display: flex; align-items: center;
          justify-content: center; color: #10283f; font-size: 25px; font-weight: 800;
          background: #aee5d5;
        }
        .ql-brand-name { font-size: 17px; font-weight: 800; letter-spacing: .3px; color: #fff; }
        .ql-brand-subtitle { font-size: 9px; letter-spacing: 2px; color: #aee5d5; margin-top: 4px; }
        .ql-eyebrow { color: #aee5d5; font-size: 11px; font-weight: 700; letter-spacing: 2.5px; text-transform: uppercase; margin-bottom: 14px; }
        .ql-main-heading { color: #fff; font-size: clamp(32px, 3.8vw, 46px); line-height: 1.13; letter-spacing: -1.4px; font-weight: 750; margin: 0; }
        .ql-main-heading span { color: #aee5d5; }
        .ql-description { max-width: 390px; color: #cee0ea; font-size: 14px; line-height: 1.8; margin-top: 20px; }
        .ql-line { width: 65px; height: 3px; background: #aee5d5; border-radius: 5px; margin-top: 30px; }
        .ql-quote { color: #d9ece8; font-size: 13px; margin-top: 14px; }
        .ql-form-panel { padding: 50px 48px; display: flex; flex-direction: column; justify-content: center; background: #ffffff; }
        .ql-form-heading { color: #17364f; font-size: 28px; font-weight: 750; letter-spacing: -.8px; margin: 0 0 8px; }
        .ql-form-subtitle { color: #64748b; font-size: 13px; margin: 0 0 28px; }
        .ql-field { margin-bottom: 18px; }
        .ql-label { display: block; color: #3c5668; font-size: 12px; font-weight: 650; margin-bottom: 7px; }
        .ql-input { width: 100%; height: 48px; padding: 0 15px; border: 1px solid #cbd5e1; border-radius: 11px; outline: none; background: #fbfdfd; color: #233f52; font-size: 13px; }
        .ql-input:focus { border-color: #087f83; background: white; box-shadow: 0 0 0 3px rgba(8,127,131,.12); }
        .ql-password-wrap { position: relative; }
        .ql-password-wrap .ql-input { padding-right: 65px; }
        .ql-show-password { position: absolute; right: 14px; top: 50%; transform: translateY(-50%); border: none; background: transparent; color: #087f83; font-size: 10px; font-weight: 750; cursor: pointer; }
        .ql-options { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 2px 0 22px; }
        .ql-remember { display: flex; align-items: center; gap: 8px; color: #64748b; font-size: 12px; cursor: pointer; }
        .ql-forgot { border: none; background: transparent; color: #087f83; font-size: 12px; font-weight: 650; cursor: pointer; }
        .ql-submit { width: 100%; height: 50px; border: none; border-radius: 11px; background: #087f83; color: white; font-size: 13px; font-weight: 700; cursor: pointer; }
        .ql-submit:hover { background: #06686b; }
        .ql-submit:disabled { opacity: .65; cursor: not-allowed; }
        .ql-message { color: #b91c1c; font-size: 12px; text-align: center; margin-top: 14px; background: #fef2f2; border: 1px solid #fecaca; padding: 8px 12px; border-radius: 8px; }
        @media (max-width: 850px) { .ql-container { grid-template-columns: 1fr; } .ql-brand-panel { padding: 32px; } .ql-form-panel { padding: 32px; } }
      `}</style>

      <div className="ql-container">
        <section className="ql-brand-panel">
          <div className="ql-brand">
            <div className="ql-logo">Q</div>
            <div>
              <div className="ql-brand-name">QUALITY LEARNERS™</div>
              <div className="ql-brand-subtitle">BULLETIN MANAGEMENT STUDIO</div>
            </div>
          </div>

          <p className="ql-eyebrow">Learn · Share · Grow</p>
          <h1 className="ql-main-heading">
            Advancing <br /> Quality. <br /> <span>Together.</span>
          </h1>
          <p className="ql-description">
            Role-based editorial publishing workspace with verified MySQL persistence and 21 CFR Part 11 electronic signatures.
          </p>
          <div className="ql-line" />
          <p className="ql-quote">Better Knowledge. A Healthier Tomorrow.</p>
        </section>

        <section className="ql-form-panel">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[2px] text-[#087f83]">
              Role-Based Access
            </p>
            <h2 className="ql-form-heading mt-1">Sign in to Workspace</h2>
            <p className="ql-form-subtitle">
              Log in with your assigned role credentials. Accounts are managed by the System Administrator.
            </p>

            <form onSubmit={handleLogin}>
              <div className="ql-field">
                <label className="ql-label">Username</label>
                <input
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="ql-input"
                  autoComplete="username"
                />
              </div>

              <div className="ql-field">
                <label className="ql-label">Password</label>
                <div className="ql-password-wrap">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="ql-input"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="ql-show-password"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "HIDE" : "SHOW"}
                  </button>
                </div>
              </div>

              <div className="ql-options">
                <label className="ql-remember">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  Keep me signed in
                </label>

                <button
                  type="button"
                  className="ql-forgot"
                  onClick={() => {
                    setForgotUsername(username);
                    setForgotStatus("");
                    setShowForgotModal(true);
                  }}
                >
                  Forgot Password?
                </button>
              </div>

              <button type="submit" disabled={loading} className="ql-submit">
                {loading ? "Signing In..." : "Sign In to Workspace →"}
              </button>

              {message && <p className="ql-message">{message}</p>}
            </form>

            {/* Quick Role Login Helper */}
            <div className="mt-5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setShowDemo(!showDemo)}
                className="text-xs font-semibold text-[#087f83] hover:underline"
              >
                {showDemo ? "Hide" : "Show"} Role Account Quick-Fill (Password: Password@123)
              </button>

              {showDemo && (
                <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                  {DEMO_ACCOUNTS.map(([label, uname]) => (
                    <button
                      key={uname}
                      type="button"
                      onClick={() => {
                        setUsername(uname);
                        setPassword("Password@123");
                      }}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-left text-[11px] font-medium text-slate-700 hover:border-[#087f83] hover:bg-teal-50"
                    >
                      <span className="block font-bold text-[#10283f]">{label}</span>
                      <span className="text-[10px] text-slate-500">@{uname}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-[#10283f]">Forgot Password Assistance</h3>
            <p className="mt-1 text-xs text-slate-500">
              Submit your username to notify the System Administrator for a password reset.
            </p>
            <form onSubmit={handleForgotSubmit} className="mt-4 space-y-4">
              <input
                type="text"
                placeholder="Enter your username"
                value={forgotUsername}
                onChange={(e) => setForgotUsername(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#087f83]"
              />
              {forgotStatus && (
                <p className="rounded-lg bg-teal-50 p-2.5 text-xs font-medium text-teal-800">
                  {forgotStatus}
                </p>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-600"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#087f83] px-4 py-2 text-xs font-semibold text-white"
                >
                  Send Reset Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default Login;
