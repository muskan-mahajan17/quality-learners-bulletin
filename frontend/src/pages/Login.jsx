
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

  // Handle user login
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

      // Store authentication details
      if (rememberMe) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
      } else {
        sessionStorage.setItem("token", data.token);
        sessionStorage.setItem("user", JSON.stringify(data.user));
      }

      // Redirect based on user role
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
    <main className="login-screen">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .login-screen {
          min-height: 100vh;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 35px 20px;
          position: relative;
          overflow: hidden;
          background-image:
            linear-gradient(
              120deg,
              rgba(5, 25, 43, 0.82),
              rgba(9, 43, 59, 0.67),
              rgba(5, 28, 46, 0.82)
            ),
            url("https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=2000&q=90");
          background-size: cover;
          background-position: center;
          background-attachment: fixed;
          font-family: Inter, Arial, sans-serif;
        }

        .login-screen::before {
          content: "";
          position: absolute;
          width: 500px;
          height: 500px;
          border-radius: 50%;
          background: rgba(72, 190, 164, 0.16);
          filter: blur(90px);
          top: -220px;
          left: -180px;
        }

        .login-screen::after {
          content: "";
          position: absolute;
          width: 450px;
          height: 450px;
          border-radius: 50%;
          background: rgba(39, 135, 180, 0.18);
          filter: blur(100px);
          bottom: -220px;
          right: -150px;
        }

        .login-card {
          width: 100%;
          max-width: 540px;
          position: relative;
          z-index: 2;
          padding: 42px 45px 35px;
          border-radius: 23px;
          background: rgba(255, 255, 255, 0.96);
          border: 1px solid rgba(255,255,255,0.7);
          box-shadow: 0 25px 90px rgba(0,0,0,0.32);
          backdrop-filter: blur(18px);
          animation: loginAppear .65s ease;
        }

        @keyframes loginAppear {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .login-input:focus {
          outline: none;
          border-color: #45ad9b;
          box-shadow: 0 0 0 4px rgba(69,173,155,.12);
        }

        .login-submit {
          background: linear-gradient(110deg, #10283f, #197e78, #4bb99e);
          transition: .25s ease;
        }

        .login-submit:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 24px rgba(25,126,120,.25);
        }

        @media(max-width: 520px) {
          .login-card {
            padding: 32px 24px 27px;
          }

          .login-screen {
            padding: 20px 14px;
            background-attachment: scroll;
          }
        }
      `}</style>

      <section className="login-card">

        {/* BRANDING */}
        <div className="flex items-center justify-center gap-3 mb-9">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#10283f] to-[#43b39d] flex items-center justify-center text-white text-2xl font-bold shadow-lg">
            Q
          </div>

          <div>
            <h2 className="text-[17px] font-extrabold tracking-[1px] text-[#173047]">
              QUALITY LEARNERS™
            </h2>
            <p className="text-[9px] tracking-[2px] text-[#8b9aa5] mt-1">
              BULLETIN MANAGEMENT STUDIO
            </p>
          </div>
        </div>

        {/* HEADING */}
        <div className="text-center mb-8">
          <p className="text-[11px] font-bold tracking-[2.5px] text-[#39a58f] uppercase mb-3">
            Welcome Back
          </p>

          <h1 className="text-[34px] font-bold leading-tight tracking-[-1px] text-[#142f45]">
            Sign in to your
            <span className="block text-[#279987]">
              workspace.
            </span>
          </h1>

          <p className="text-[12px] text-[#8796a1] leading-6 mt-3">
            Access your editorial workspace, regulatory
            intelligence and quality knowledge.
          </p>
        </div>

        {/* LOGIN FORM */}
        <form onSubmit={handleLogin} className="space-y-5">

          <div>
            <label className="block text-[12px] font-semibold text-[#344c5e] mb-2">
              Username
            </label>

            <input
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="login-input w-full h-[50px] px-4 rounded-xl border border-[#dfe7eb] bg-white text-[13px] text-[#243d50] transition"
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#344c5e] mb-2">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="login-input w-full h-[50px] px-4 pr-16 rounded-xl border border-[#dfe7eb] bg-white text-[13px] text-[#243d50] transition"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-[#319b89]"
              >
                {showPassword ? "HIDE" : "SHOW"}
              </button>
            </div>
          </div>

          <div className="flex justify-between items-center gap-3">
            <label className="flex items-center gap-2 text-[11px] text-[#71818d] cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="accent-[#279987]"
              />
              Remember me
            </label>

            <button
              type="button"
              onClick={() =>
                setMessage("Please contact your administrator for password assistance.")
              }
              className="text-[11px] font-semibold text-[#279987]"
            >
              Forgot Password?
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="login-submit w-full h-[51px] rounded-xl text-white text-[13px] font-bold tracking-wide disabled:opacity-60"
          >
            {loading ? "Signing In..." : "Sign In to Workspace →"}
          </button>

          {message && (
            <p className="text-[11px] text-[#b05d45] text-center">
              {message}
            </p>
          )}
        </form>

        {/* FOOTER */}
        <div className="mt-9 pt-5 border-t border-[#edf0f2] text-center">
          <p className="text-[10px] text-[#9aa6ae]">
            © 2026 Quality Learners Bulletin. All rights reserved.
          </p>
          <p className="text-[10px] text-[#379987] font-semibold mt-2">
            ◈ Secure Access for Authorized Members
          </p>
        </div>

      </section>
    </main>
  );
}

export default Login;
