
import CallForArticles from "../pages/CallForArticles";
import ArticleSubmissions from "../pages/ArticleSubmissions";
import MyArticles from "../pages/MyArticles";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Dashboard, { ReaderDashboard } from "../pages/Dashboard";
import BulletinManagement from "../pages/BulletinManagement";
import EditorialReviewDesk from "../pages/EditorialReviewDesk";
import EditorInChiefApproval from "../pages/EditorInChiefApproval";
import ContentLibrary from "../pages/ContentLibrary";
import SundayLearningJourney from "../pages/SundayLearningJourney";
import GlobalRegulatoryIntelligence from "../pages/GlobalRegulatoryIntelligence";
import IndianRegulatoryIntelligence from "../pages/IndianRegulatoryIntelligence";
import BulletinStudio from "../pages/BulletinStudio";
import ProofreadingQualityCheck from "../pages/ProofreadingQualityCheck";
import FinalBulletinApproval from "../pages/FinalBulletinApproval";
import PublishedEditions from "../pages/PublishedEditions";
import ContributorEditorialDirectory from "../pages/ContributorEditorialDirectory";
import AnalyticsReports from "../pages/AnalyticsReports";
import Notifications from "../pages/Notifications";
import SettingsDataManagement from "../pages/SettingsDataManagement";
import { useState, useEffect } from "react";

const roleNames = {
  admin: "System Administrator",
  author: "Contributor / Author",
  coord: "Editorial Coordinator",
  section: "Section Editor",
  tech: "Technical Reviewer",
  fact: "Fact Checker",
  chief: "Editor-in-Chief · Uday Sir",
  design: "Graphics & Design Editor",
  approver: "Final Publication Approver",
  reader: "Reader",
};


const getLoggedInUser = () => {
  const storedUser =
    sessionStorage.getItem("user") ||
    localStorage.getItem("user");

  try {
    return storedUser ? JSON.parse(storedUser) : null;
  } catch (error) {
    console.error("User data error:", error);
    return null;
  }
};


function MainLayout() {
  const [activePage, setActivePage] = useState("Executive Dashboard");
  const [loggedInUser] = useState(getLoggedInUser);

const [role, setRole] = useState(
  loggedInUser?.role || ""
);
  const [simulatingRole, setSimulatingRole] = useState(null);

  // Global theme for the complete software
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("qlb-theme") || "light";
  });

  useEffect(() => {
    localStorage.setItem("qlb-theme", theme);
  }, [theme]);

  useEffect(() => {
    if (!simulatingRole) return;

    const timer = setTimeout(() => {
      setSimulatingRole(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [simulatingRole]);

  const handleRoleChange = (newRole) => {
    setRole(newRole);
    setSimulatingRole(newRole);
  };

  return (
    <div
      data-theme={theme}
      className={`app-theme min-h-screen ${
        theme === "dark" ? "dark" : "light"
      }`}
    >
      <div className="flex min-h-screen bg-[#f4f7fa]">
        {/* Left Sidebar */}
        <Sidebar
          onNavigate={setActivePage}
          activePage={activePage}
          role={role}
        />

        {/* Right Main Area */}
        <div className="relative min-w-0 flex-1">
          {/* Top Navbar */}
          <Navbar
            activePage={activePage}
            onNavigate={setActivePage}
            role={role}
            onRoleChange={handleRoleChange}
          />

          {/* Page Content */}
          <main className="p-6">
            {role === "reader" ? (
              <ReaderDashboard onNavigate={setActivePage} />
            ) : activePage === "Bulletin Management" ? (
              <BulletinManagement role={role} />
            ) : activePage === "Call for Articles" ? (
              <CallForArticles role={role} />
            ) : activePage === "Article Submissions" ? (
              <ArticleSubmissions role={role} />
            ) : activePage === "My Articles" ? (
              <MyArticles role={role} />
            ) : activePage === "Editorial Review Desk" ? (
              <EditorialReviewDesk />
            ) : activePage === "Editor-in-Chief Approval" ? (
              <EditorInChiefApproval />
            ) : activePage === "Content Library" ? (
              <ContentLibrary />
            ) : activePage === "Sunday Learning Journey" ? (
              <SundayLearningJourney />
            ) : activePage === "Global Regulatory Intelligence" ? (
              <GlobalRegulatoryIntelligence />
            ) : activePage === "Indian Regulatory Intelligence" ? (
              <IndianRegulatoryIntelligence />
            ) : activePage === "Bulletin Studio" ? (
              <BulletinStudio />
            ) : activePage === "Proofreading & Quality Check" ? (
              <ProofreadingQualityCheck />
            ) : activePage === "Final Bulletin Approval" ? (
              <FinalBulletinApproval />
            ) : activePage === "Published Editions" ? (
              <PublishedEditions />
            ) : activePage === "Contributor & Editorial Directory" ? (
              <ContributorEditorialDirectory />
            ) : activePage === "Analytics & Reports" ? (
              <AnalyticsReports />
            ) : activePage === "Notifications" ? (
              <Notifications
                onOpenRecord={() => setActivePage("Editorial Review Desk")}
              />
            ) : activePage === "Settings & Data Management" ? (
              <SettingsDataManagement
                theme={theme}
                onThemeChange={setTheme}
              />
            ) : (
              <Dashboard
                onNavigate={setActivePage}
                role={role}
              />
            )}
          </main>

          {/* Role Simulation Popup */}
          {simulatingRole && (
            <div className="fixed bottom-6 right-6 z-[200] w-[min(340px,calc(100vw-32px))] animate-[slideIn_0.3s_ease-out]">
              <div className="overflow-hidden rounded-2xl border border-teal-100 bg-white shadow-[0_12px_40px_rgba(16,40,63,0.18)]">
                <div className="flex items-center gap-3 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                    <svg
                      className="h-5 w-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[#10283f]">
                      Simulating {roleNames[simulatingRole]}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSimulatingRole(null)}
                    aria-label="Close notification"
                    className="shrink-0 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  >
                    ×
                  </button>
                </div>

                <div className="h-1 bg-slate-100">
                  <div className="h-full w-full origin-left animate-[shrink_3s_linear_forwards] rounded-full bg-teal-500" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>
        {`
          @keyframes slideIn {
            from {
              opacity: 0;
              transform: translateY(12px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes shrink {
            from {
              transform: scaleX(1);
            }
            to {
              transform: scaleX(0);
            }
          }
        `}
      </style>
    </div>
  );
}

export default MainLayout;
