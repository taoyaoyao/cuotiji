import { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Home, Camera, BookOpen, FileText, User } from "lucide-react";

const tabs = [
  { path: "/", label: "首页", icon: Home },
  { path: "/camera", label: "拍照", icon: Camera },
  { path: "/mistakes", label: "错题本", icon: BookOpen },
  { path: "/exam", label: "组卷", icon: FileText },
  { path: "/profile", label: "我的", icon: User },
];

export default function Layout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <div className="mx-auto min-h-screen max-w-[480px] bg-background relative flex flex-col">
      <main className="flex-1 overflow-y-auto pb-20 safe-top">
        {children}
      </main>

      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-white border-t border-gray-200 safe-bottom z-50">
        <div className="flex items-center justify-around h-16">
          {tabs.map((tab) => {
            const active = isActive(tab.path);
            const Icon = tab.icon;
            return (
              <button
                key={tab.path}
                onClick={() => navigate(tab.path)}
                className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full transition-colors ${
                  active ? "text-accent" : "text-gray-400"
                }`}
              >
                <div className="relative">
                  <Icon size={22} strokeWidth={active ? 2.5 : 1.8} />
                  {active && (
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-accent" />
                  )}
                </div>
                <span className={`text-[10px] ${active ? "font-medium" : ""}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
