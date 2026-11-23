
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

function MainLayout() {
  return (
    <div className="flex min-h-screen bg-[#f4f7fa]">

      {/* Left Sidebar */}
      <Sidebar />

      {/* Right Main Area */}
      <div className="flex-1 min-w-0">

        {/* Top Navbar */}
        <Navbar />

        {/* Page Content */}
        <main className="p-6">
          <h1 className="text-2xl font-bold text-slate-800">
            Executive Dashboard
          </h1>

          <p className="text-slate-500 mt-2">
            Welcome to QUALITY LEARNERS Bulletin Management Studio.
          </p>
        </main>

      </div>
    </div>
  );
}

export default MainLayout;
