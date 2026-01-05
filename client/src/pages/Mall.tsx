import BottomNav from "@/components/BottomNav";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Mall() {
  const { t } = useLanguage();
  
  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="flex items-center justify-between h-14 px-4">
          <h1 className="text-lg font-semibold">{t("nav.mall")}</h1>
        </div>
      </header>
      
      <div className="p-4">
        <p className="text-gray-500 text-center mt-20">Coming Soon</p>
      </div>
      
      <BottomNav />
    </div>
  );
}
