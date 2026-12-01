import ArticleManager from "../components/ArticleManager";

export default function ArticleSubmissions({ role, user }) {
  return <ArticleManager role={role} user={user} mode="submissions" />;
}
