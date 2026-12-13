import Sidebar from "../Components/Home/NavBar/sidebar";

export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-0 flex-1 flex-col bg-zinc-200">
      <div className="grid min-h-0 w-full flex-1 grid-cols-[1fr_5fr] gap-1 p-3">
        <Sidebar />
        {children}
      </div>
    </div>
  );
}
