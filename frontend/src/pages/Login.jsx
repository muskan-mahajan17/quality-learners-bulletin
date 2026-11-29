
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!username.trim() || !password) {
      setMessage("Please enter your username and password.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username: username.trim(),
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        setMessage(data.message || "Login failed.");
        return;
      }

      if (rememberMe) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
      } else {
        sessionStorage.setItem("token", data.token);
        sessionStorage.setItem("user", JSON.stringify(data.user));
      }

      if (data.user.role === "Admin") {
        navigate("/admin-dashboard", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (error) {
      setMessage("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="ql-login">
      <style>{`
        * {
          box-sizing: border-box;
        }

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
          background:
            linear-gradient(110deg, rgba(239,247,248,.92), rgba(235,244,247,.76)),
            url("https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=2000&q=85");
          background-size: cover;
          background-position: center;
        }

        .ql-login::before {
          content: "";
          position: absolute;
          width: 360px;
          height: 360px;
          border-radius: 50%;
          background: rgba(40, 174, 158, .12);
          filter: blur(80px);
          top: -160px;
          left: -100px;
        }

        .ql-login::after {
          content: "";
          position: absolute;
          width: 400px;
          height: 400px;
          border-radius: 50%;
          background: rgba(25, 65, 105, .10);
          filter: blur(90px);
          bottom: -200px;
          right: -100px;
        }

        .ql-container {
          width: 100%;
          max-width: 1080px;
          min-height: 620px;
          display: grid;
          grid-template-columns: 1fr 0.9fr;
          position: relative;
          z-index: 1;
          background: rgba(255,255,255,.76);
          border: 1px solid rgba(255,255,255,.85);
          border-radius: 25px;
          overflow: hidden;
          box-shadow: 0 25px 75px rgba(25, 53, 75, .13);
          backdrop-filter: blur(18px);
          animation: qlAppear .6s ease;
        }

        @keyframes qlAppear {
          from {
            opacity: 0;
            transform: translateY(15px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .ql-brand-panel {
          padding: 65px 55px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          position: relative;
          background: linear-gradient(
            145deg,
            rgba(245,250,250,.82),
            rgba(229,243,243,.65)
          );
        }

        .ql-brand {
          display: flex;
          align-items: center;
          gap: 13px;
          margin-bottom: 75px;
        }

        .ql-logo {
          width: 49px;
          height: 49px;
          border-radius: 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 25px;
          font-weight: 700;
          background: linear-gradient(145deg, #123b5a, #1aa995);
          box-shadow: 0 8px 20px rgba(21, 119, 119, .18);
        }

        .ql-brand-name {
          font-size: 17px;
          font-weight: 800;
          letter-spacing: .3px;
          color: #17364f;
        }

        .ql-brand-subtitle {
          font-size: 9px;
          letter-spacing: 2px;
          color: #81949e;
          margin-top: 5px;
        }

        .ql-eyebrow {
          color: #159b8d;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2.5px;
          text-transform: uppercase;
          margin-bottom: 17px;
        }

        .ql-main-heading {
          color: #17364f;
          font-size: clamp(36px, 4vw, 49px);
          line-height: 1.13;
          letter-spacing: -1.8px;
          font-weight: 750;
          margin: 0;
        }

        .ql-main-heading span {
          color: #159b8d;
        }

        .ql-description {
          max-width: 390px;
          color: #71838e;
          font-size: 14px;
          line-height: 1.9;
          margin-top: 23px;
        }

        .ql-line {
          width: 65px;
          height: 3px;
          background: #19a999;
          border-radius: 5px;
          margin-top: 35px;
        }

        .ql-quote {
          color: #476577;
          font-size: 13px;
          letter-spacing: .4px;
          margin-top: 16px;
        }

        .ql-form-panel {
          padding: 65px 55px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          background: rgba(255,255,255,.88);
        }

        .ql-form-heading {
          color: #17364f;
          font-size: 30px;
          font-weight: 750;
          letter-spacing: -.8px;
          margin: 0 0 9px;
        }

        .ql-form-subtitle {
          color: #8a9aa4;
          font-size: 13px;
          margin: 0 0 36px;
        }

        .ql-field {
          margin-bottom: 21px;
        }

        .ql-label {
          display: block;
          color: #3c5668;
          font-size: 12px;
          font-weight: 650;
          margin-bottom: 9px;
        }

        .ql-input {
          width: 100%;
          height: 51px;
          padding: 0 16px;
          border: 1px solid #dce6e9;
          border-radius: 11px;
          outline: none;
          background: #fbfdfd;
          color: #233f52;
          font-size: 13px;
          transition: .2s ease;
        }

        .ql-input::placeholder {
          color: #a3b0b8;
        }

        .ql-input:focus {
          border-color: #1aa995;
          background: white;
          box-shadow: 0 0 0 4px rgba(26,169,149,.09);
        }

        .ql-password-wrap {
          position: relative;
        }

        .ql-password-wrap .ql-input {
          padding-right: 65px;
        }

        .ql-show-password {
          position: absolute;
          right: 15px;
          top: 50%;
          transform: translateY(-50%);
          border: none;
          background: transparent;
          color: #159b8d;
          font-size: 10px;
          font-weight: 750;
          letter-spacing: .5px;
          cursor: pointer;
        }

        .ql-options {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin: 3px 0 27px;
        }

        .ql-remember {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #758791;
          font-size: 11px;
          cursor: pointer;
        }

        .ql-remember input {
          accent-color: #159b8d;
          width: 14px;
          height: 14px;
        }

        .ql-forgot {
          border: none;
          background: transparent;
          color: #159b8d;
          font-size: 11px;
          font-weight: 650;
          cursor: pointer;
        }

        .ql-forgot:hover {
          text-decoration: underline;
        }

        .ql-submit {
          width: 100%;
          height: 52px;
          border: none;
          border-radius: 11px;
          background: #173d59;
          color: white;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: .4px;
          cursor: pointer;
          transition: .25s ease;
          box-shadow: 0 8px 18px rgba(23,61,89,.15);
        }

        .ql-submit:hover {
          background: #159b8d;
          transform: translateY(-2px);
          box-shadow: 0 12px 22px rgba(21,155,141,.2);
        }

        .ql-submit:disabled {
          opacity: .65;
          cursor: not-allowed;
          transform: none;
        }

        .ql-message {
          color: #bd594d;
          font-size: 11px;
          text-align: center;
          margin-top: 15px;
        }

        .ql-security {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          color: #91a0a8;
          font-size: 10px;
          margin-top: 29px;
        }

        .ql-security span {
          color: #159b8d;
          font-size: 14px;
        }

        .ql-footer {
          color: #a0adb4;
          font-size: 10px;
          text-align: center;
          margin-top: 35px;
        }

        @media (max-width: 850px) {
          .ql-container {
            max-width: 570px;
            grid-template-columns: 1fr;
          }

          .ql-brand-panel {
            padding: 35px 40px 25px;
          }

          .ql-brand {
            margin-bottom: 28px;
          }

          .ql-main-heading {
            font-size: 34px;
          }

          .ql-description {
            margin-top: 12px;
          }

          .ql-line,
          .ql-quote {
            display: none;
          }

          .ql-form-panel {
            padding: 35px 40px 45px;
          }
        }

        @media (max-width: 520px) {
          .ql-login {
            padding: 15px;
          }

          .ql-container {
            border-radius: 19px;
          }

          .ql-brand-panel {
            padding: 28px 25px 15px;
          }

          .ql-brand {
            margin-bottom: 25px;
          }

          .ql-brand-name {
            font-size: 15px;
          }

          .ql-main-heading {
            font-size: 30px;
          }

          .ql-form-panel {
            padding: 30px 25px 35px;
          }

          .ql-form-heading {
            font-size: 26px;
          }
        }
      `}</style>

      <div className="ql-container">

        {/* LEFT BRANDING SECTION */}
        <section className="ql-brand-panel">
          <div className="ql-brand">
            <div className="ql-logo">Q</div>

            <div>
              <div className="ql-brand-name">
                QUALITY LEARNERS
              </div>
              <div className="ql-brand-subtitle">
                BULLETIN MANAGEMENT
              </div>
            </div>
          </div>

          <p className="ql-eyebrow">
            Learn · Share · Grow
          </p>

          <h1 className="ql-main-heading">
            Advancing
            <br />
            Quality.
            <br />
            <span>Together.</span>
          </h1>

          <p className="ql-description">
            Your professional space for pharmaceutical
            knowledge, editorial collaboration and
            regulatory intelligence.
          </p>

          <div className="ql-line" />

          <p className="ql-quote">
            Better Knowledge. A Healthier Tomorrow.
          </p>
        </section>

        {/* RIGHT LOGIN SECTION */}
        <section className="ql-form-panel">
          <div>
            <p className="ql-eyebrow">Member Access</p>

            <h2 className="ql-form-heading">
              Welcome back.
            </h2>

            <p className="ql-form-subtitle">
              Sign in to continue to your workspace.
            </p>

            <form onSubmit={handleLogin}>
              <div className="ql-field">
                <label className="ql-label">
                  Username
                </label>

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
                <label className="ql-label">
                  Password
                </label>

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
                  Remember me
                </label>

                <button
                  type="button"
                  className="ql-forgot"
                  onClick={() =>
                    setMessage(
                      "Please contact your administrator for password assistance."
                    )
                  }
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="ql-submit"
              >
                {loading ? "Signing In..." : "Sign In to Workspace  →"}
              </button>

              {message && (
                <p className="ql-message">
                  {message}
                </p>
              )}
            </form>

            <div className="ql-security">
              <span>◆</span>
              Secure access for authorized members
            </div>

            <div className="ql-footer">
              © 2026 Quality Learners Bulletin. All rights reserved.
            </div>
          </div>
        </section>

      </div>
    </main>
  );
}

export default Login;
