import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import AdminLayout from "./admin-panel/admin-layouts/AdminLayout";
import Login from "./pages/Login";
import ProtectedRoute from "./ProtectedRoute";
import { ThemeProvider } from "./context/ThemeContext";
import LoginToast from "./components/LoginToast";

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <LoginToast />
        <Routes>
          <Route path="/login" element={<Login />} />

          {/* Protected User Workspace (all roles) */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          />

          {/* Separate Admin Panel for System Administrator */}
          <Route
            path="/admin-dashboard"
            element={
              <ProtectedRoute allowedRole={["System Administrator", "Admin"]}>
                <AdminLayout />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
