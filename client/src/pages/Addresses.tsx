import { useLocation } from "wouter";
import { ChevronLeft } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import AddressManagement from "@/components/AddressManagement";

export default function AddressesPage() {
  const [, setLocation] = useLocation();
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-gray-50 pb-6">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="flex items-center px-4 h-14">
          <button
            onClick={() => setLocation("/profile")}
            className="p-2 -ml-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-semibold ml-2">{t("address.title")}</h1>
        </div>
      </div>

      {/* Address Management Component */}
      <AddressManagement />
    </div>
  );
}
