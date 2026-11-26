
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import AdminLayout from "./admin-panel/admin-layouts/AdminLayout";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Existing Main Dashboard */}
        <Route path="/" element={<MainLayout />} />

        {/* Separate Admin Panel */}
        <Route path="/admin-dashboard" element={<AdminLayout />} />

        {/* Invalid URL */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
