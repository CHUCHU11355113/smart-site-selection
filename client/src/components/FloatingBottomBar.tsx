import { ShoppingCart } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface FloatingBottomBarProps {
  itemCount: number;
  totalAmount: number;
  onClick: () => void;
}

export default function FloatingBottomBar({ itemCount, totalAmount, onClick }: FloatingBottomBarProps) {
  const { t } = useLanguage();
  
  const isActive = itemCount > 0;
  
  const handleClick = () => {
    console.log("FloatingBottomBar clicked, isActive:", isActive);
    if (isActive) {
      onClick();
    }
  };

  return (
    <div 
      className={`fixed bottom-20 left-0 right-0 mx-4 rounded-full shadow-2xl transition-all duration-300 z-50 ${
        isActive 
          ? "bg-gradient-to-r from-pink-500 to-pink-600 cursor-pointer hover:shadow-pink-500/50 scale-100" 
          : "bg-gray-300 cursor-not-allowed scale-95 opacity-70"
      }`}
      onClick={handleClick}
    >
      <div className="flex items-center justify-between px-6 py-4">
        {/* Left: Cart Icon + Item Count */}
        <div className="flex items-center gap-3">
          <div className={`relative ${isActive ? "text-white" : "text-gray-500"}`}>
            <ShoppingCart className="w-6 h-6" />
            {itemCount > 0 && (
              <div className="absolute -top-2 -right-2 w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center">
                <span className="text-xs font-bold text-gray-900">{itemCount}</span>
              </div>
            )}
          </div>
          <span className={`text-sm font-medium ${isActive ? "text-white" : "text-gray-500"}`}>
            {isActive ? t("order.viewCart") : t("order.noItemsSelected")}
          </span>
        </div>

        {/* Right: Total Amount */}
        <div className={`text-right ${isActive ? "text-white" : "text-gray-500"}`}>
          {isActive ? (
            <>
              <div className="text-xs opacity-80">{t("order.total")}</div>
              <div className="text-xl font-bold">¥{totalAmount.toFixed(2)}</div>
            </>
          ) : (
            <div className="text-sm">{t("order.addItemsToStart")}</div>
          )}
        </div>
      </div>

      {/* Pulse Animation when active */}
      {isActive && (
        <div className="absolute inset-0 rounded-full bg-pink-400 opacity-0 animate-ping" />
      )}
    </div>
  );
}
