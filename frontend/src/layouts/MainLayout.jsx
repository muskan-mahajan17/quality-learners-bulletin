import { useEffect, useState } from "react";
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
import AccessDenied from "../components/AccessDenied";
import ApplicationGuideModal from "../components/ApplicationGuideModal";
import { useTheme } from "../context/ThemeContext";
import { canAccessModule, getLoggedInUser, getUserRoles, hasRole } from "../utils/rbac";
import { getNotifications } from "../services/api";

function MainLayout() {
  const [activePage, setActivePage] = useState("Executive Dashboard");
  const [loggedInUser] = useState(getLoggedInUser);
  const [unreadCount, setUnreadCount] = useState(0);
  const [guideOpen, setGuideOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, setTheme } = useTheme();

  const userRoles = getUserRoles(loggedInUser);
  const role = userRoles.length > 0 ? userRoles : loggedInUser?.role || "";
  const isReaderOnly = userRoles.length === 1 && userRoles[0] === "Reader";

  useEffect(() => {
    const loadUnread = async () => {
      try {
        const res = await getNotifications();
        setUnreadCount((res.notifications || []).filter((n) => !n.is_read).length);
      } catch {
        // Silent
      }
    };
    loadUnread();
  }, [activePage]);

  const permitted = canAccessModule(role, activePage);

  const renderPage = () => {
    if (!permitted) {
      return (
        <AccessDenied
          moduleName={activePage}
          role={role}
          onBack={() => setActivePage("Executive Dashboard")}
        />
      );
    }

    if (activePage === "Executive Dashboard") {
      return isReaderOnly ? (
        <ReaderDashboard onNavigate={setActivePage} user={loggedInUser} />
      ) : (
        <Dashboard onNavigate={setActivePage} role={role} user={loggedInUser} />
      );
    }
    if (activePage === "Bulletin Management") return <BulletinManagement role={role} />;
    if (activePage === "Call for Articles") return <CallForArticles role={role} onNavigate={setActivePage} />;
    if (activePage === "Article Submissions") return <ArticleSubmissions role={role} user={loggedInUser} />;
    if (activePage === "My Articles") return <MyArticles role={role} user={loggedInUser} />;
    if (activePage === "Editorial Review Desk") return <EditorialReviewDesk role={role} user={loggedInUser} />;
    if (activePage === "Editor-in-Chief Approval") return <EditorInChiefApproval role={role} user={loggedInUser} />;
    if (activePage === "Content Library") return <ContentLibrary role={role} />;
    if (activePage === "Sunday Learning Journey") return <SundayLearningJourney role={role} />;
    if (activePage === "Global Regulatory Intelligence") return <GlobalRegulatoryIntelligence role={role} />;
    if (activePage === "Indian Regulatory Intelligence") return <IndianRegulatoryIntelligence role={role} />;
    if (activePage === "Bulletin Studio") return <BulletinStudio role={role} onNavigate={setActivePage} />;
    if (activePage === "Proofreading & Quality Check") return <ProofreadingQualityCheck role={role} onNavigate={setActivePage} />;
    if (activePage === "Final Bulletin Approval") return <FinalBulletinApproval role={role} onNavigate={setActivePage} />;
    if (activePage === "Published Editions") return <PublishedEditions role={role} />;
    if (activePage === "Contributor & Editorial Directory") return <ContributorEditorialDirectory role={role} />;
    if (activePage === "Analytics & Reports") return <AnalyticsReports role={role} />;
    if (activePage === "Notifications") {
      return (
        <Notifications
          onUnreadChange={setUnreadCount}
          onOpenRecord={(targetType) => {
            if (targetType === "BULLETIN") setActivePage("Final Bulletin Approval");
            else if (targetType === "CALL") setActivePage("Call for Articles");
            else if (targetType === "PUBLISHED_EDITION") setActivePage("Published Editions");
            else if (hasRole(role, "Section Editor", "Technical Reviewer", "Fact Checker", "Editorial Coordinator")) {
              setActivePage("Editorial Review Desk");
            } else if (hasRole(role, "Editor-in-Chief")) {
              setActivePage("Editor-in-Chief Approval");
            } else if (hasRole(role, "Contributor / Author")) {
              setActivePage("My Articles");
            } else {
              setActivePage("Editorial Review Desk");
            }
          }}
        />
      );
    }
    return <Dashboard onNavigate={setActivePage} role={role} user={loggedInUser} />;
  };

  return (
    <div data-theme={theme} className={`min-h-screen ${theme === "dark" ? "dark" : "light"}`}>
      <div className="flex min-h-screen bg-[#f4f7fa]">
        <Sidebar
          onNavigate={setActivePage}
          activePage={activePage}
          role={role}
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
        />

        <div className="relative min-w-0 flex-1">
          <Navbar
            activePage={activePage}
            onNavigate={setActivePage}
            user={loggedInUser}
            unreadCount={unreadCount}
            onOpenGuide={() => setGuideOpen(true)}
            onOpenMenu={() => setMobileMenuOpen(true)}
          />

          <main className="p-4 md:p-6">{renderPage()}</main>
        </div>
      </div>

      <ApplicationGuideModal isOpen={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  );
}

export default MainLayout;
