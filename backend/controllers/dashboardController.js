  const { pool } = require("../config/db");

const getDashboardStats = async (req, res) => {
  try {
    const role = req.user.canonicalRole;

    const [
      [userStats],
      [roleStats],
      [bulletinStats],
      [articleStats],
      [publishedStats],
      [recentArticles],
      [upcomingDeadlines],
      [unreadNotifs],
    ] = await Promise.all([
      pool.execute(`
        SELECT
          COUNT(*) AS totalUsers,
          SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) AS activeUsers,
          SUM(CASE WHEN status = 'Inactive' THEN 1 ELSE 0 END) AS inactiveUsers
        FROM users
      `),
      pool.execute(`SELECT COUNT(*) AS totalRoles FROM roles`),
      pool.execute(`
        SELECT
          COUNT(*) AS totalBulletins,
          SUM(CASE WHEN status NOT IN ('Published','Archived') THEN 1 ELSE 0 END) AS activeBulletins
        FROM bulletins
      `),
      pool.execute(`
        SELECT
          COUNT(*) AS totalArticles,
          SUM(CASE WHEN submitted_at IS NOT NULL OR status <> 'Draft' THEN 1 ELSE 0 END) AS submittedArticles,
          SUM(CASE WHEN status IN ('Submitted','Resubmitted','Under Editorial Screening','Under Technical Review','Under Fact Checking','Awaiting Editor-in-Chief Decision') THEN 1 ELSE 0 END) AS pendingReviews,
          SUM(CASE WHEN status IN ('Accepted','Assigned to Bulletin','Published') THEN 1 ELSE 0 END) AS acceptedArticles,
          SUM(CASE WHEN status = 'Rejected' THEN 1 ELSE 0 END) AS rejectedArticles,
          SUM(CASE WHEN status IN ('Submitted','Resubmitted','Under Editorial Screening') THEN 1 ELSE 0 END) AS inScreening,
          SUM(CASE WHEN status = 'Under Technical Review' THEN 1 ELSE 0 END) AS inTechReview,
          SUM(CASE WHEN status = 'Under Fact Checking' THEN 1 ELSE 0 END) AS inFactCheck,
          SUM(CASE WHEN status = 'Awaiting Editor-in-Chief Decision' THEN 1 ELSE 0 END) AS awaitingEic,
          SUM(CASE WHEN status = 'Published' THEN 1 ELSE 0 END) AS publishedArticles
        FROM articles
      `),
      pool.execute(`SELECT COUNT(*) AS publishedEditions FROM published_editions`),
      pool.execute(`
        SELECT a.id, a.ref_code, a.title, a.author_name, a.status, a.updated_at, a.owner_user_id, b.ref_code AS bulletin_ref
        FROM articles a
        LEFT JOIN bulletins b ON b.id = a.bulletin_id
        ORDER BY a.updated_at DESC
        LIMIT 12
      `),
      pool.execute(`
        SELECT id, ref_code, bulletin_title, theme, submission_deadline, review_deadline, planned_date, status
        FROM bulletins
        WHERE status NOT IN ('Published','Archived')
        ORDER BY id DESC
        LIMIT 5
      `),
      pool.execute(
        `SELECT COUNT(*) AS unreadCount FROM notifications WHERE user_id = ? AND is_read = 0`,
        [req.user.id]
      ),
    ]);

    const hasStaffView = req.user.hasRole(
      "System Administrator",
      "Editorial Coordinator",
      "Section Editor",
      "Technical Reviewer",
      "Fact Checker",
      "Editor-in-Chief",
      "Graphics & Design Editor",
      "Final Publication Approver"
    );

    const filteredRecent = hasStaffView
      ? recentArticles
      : req.user.hasRole("Contributor / Author")
        ? recentArticles.filter((a) => a.owner_user_id === req.user.id)
        : recentArticles.filter((a) => a.status === "Published");

    return res.status(200).json({
      success: true,
      dashboard: {
        role,
        roles: req.user.roles,
        totalUsers: Number(userStats[0]?.totalUsers || 0),
        activeUsers: Number(userStats[0]?.activeUsers || 0),
        inactiveUsers: Number(userStats[0]?.inactiveUsers || 0),
        totalRoles: Number(roleStats[0]?.totalRoles || 0),
        totalBulletins: Number(bulletinStats[0]?.totalBulletins || 0),
        activeBulletins: Number(bulletinStats[0]?.activeBulletins || 0),
        publishedEditions: Number(publishedStats[0]?.publishedEditions || 0),
        totalArticles: Number(articleStats[0]?.totalArticles || 0),
        submittedArticles: Number(articleStats[0]?.submittedArticles || 0),
        pendingReviews: Number(articleStats[0]?.pendingReviews || 0),
        acceptedArticles: Number(articleStats[0]?.acceptedArticles || 0),
        rejectedArticles: Number(articleStats[0]?.rejectedArticles || 0),
        unreadNotifications: Number(unreadNotifs[0]?.unreadCount || 0),
        pipeline: {
          activeIssues: Number(bulletinStats[0]?.activeBulletins || 0),
          inScreening: Number(articleStats[0]?.inScreening || 0),
          inTechReview: Number(articleStats[0]?.inTechReview || 0),
          factChecking: Number(articleStats[0]?.inFactCheck || 0),
          chiefDecision: Number(articleStats[0]?.awaitingEic || 0),
          publishedArticles: Number(articleStats[0]?.publishedArticles || 0),
        },
        recentArticles: filteredRecent.slice(0, 6),
        upcomingDeadlines,
      },
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics",
    });
  }
};

module.exports = { getDashboardStats };
