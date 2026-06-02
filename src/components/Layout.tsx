import { Outlet, useLocation, Link } from "react-router-dom";
import Sidebar, { MobileNav } from "./Sidebar";
import { useApp } from "../hooks/useAppStore";

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/contacts": "Contacts",
  "/contacts/new": "New Contact",
  "/pipeline": "Pipeline",
  "/tasks": "Tasks",
  "/activity": "Activity",
  "/analytics": "Analytics",
  "/import-export": "Import / Export",
  "/settings": "Settings",
};

function getPageTitle(pathname: string): string {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  if (pathname.startsWith("/contacts/new")) return "New Contact";
  if (pathname.startsWith("/contacts")) return "Contacts";
  return "OpsPilot CRM";
}

export default function Layout() {
  const location = useLocation();
  const { currentRole } = useApp();
  const title = getPageTitle(location.pathname);

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center justify-between h-14 px-4 md:px-6 bg-white border-b border-gray-200 flex-shrink-0">
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="md:hidden text-lg font-bold text-gray-900">
              OpsPilot
            </Link>
            <h1 className="text-base font-semibold text-gray-900 hidden md:block">{title}</h1>
            <span className="badge bg-accent-50 text-accent-700 text-[10px] capitalize">
              {currentRole}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/settings"
              className="btn-ghost text-xs"
            >
              Settings
            </Link>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
          <Outlet />
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
