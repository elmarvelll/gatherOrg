import Sidebar from "../Components/Home/NavBar/sidebar";
import { Suspense } from "react";
export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="app-shell">
      <Suspense fallback={<aside className="sidebar" />}>
        <Sidebar />
      </Suspense>
      <main id="main-content" className="main-content">
        {children}
      </main>
    </div>
  );
}
