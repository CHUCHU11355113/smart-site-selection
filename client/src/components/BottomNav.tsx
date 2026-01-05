import { Home, ShoppingBag, Store, FileText, User } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";

export default function BottomNav() {
  const [location] = useLocation();
  const { t } = useLanguage();

  const navItems = [
    { path: "/", icon: Home, label: t("nav.home") },
    { path: "/order", icon: ShoppingBag, label: t("nav.order") },
    { path: "/mall", icon: Store, label: t("nav.mall") },
    { path: "/orders", icon: FileText, label: t("nav.orders") },
    { path: "/profile", icon: User, label: t("nav.me") },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-gray-200 z-50">
      <div className="flex justify-around items-center h-16 max-w-screen-xl mx-auto px-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path;
          
          return (
            <Link key={item.path} href={item.path}>
              <a className="flex flex-col items-center justify-center gap-1 min-w-[60px]">
                <Icon
                  className={`w-6 h-6 transition-colors ${
                    isActive ? "text-pink-500" : "text-gray-600"
                  }`}
                />
                <span
                  className={`text-xs transition-colors ${
                    isActive ? "text-pink-500 font-medium" : "text-gray-600"
                  }`}
                >
                  {item.label}
                </span>
              </a>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
