import ArticleManager from "../components/ArticleManager";

export default function MyArticles({ role, user }) {
  return <ArticleManager role={role} user={user} mode="mine" />;
}
