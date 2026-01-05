import { ShoppingCart } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useState, useEffect } from "react";

interface FloatingBottomBarProps {
  itemCount: number;
  totalAmount: number;
  onClick: () => void;
}

export default function FloatingBottomBar({ itemCount, totalAmount, onClick }: FloatingBottomBarProps) {
  const { t } = useLanguage();
  const [prevAmount, setPrevAmount] = useState(totalAmount);
  const [isAnimating, setIsAnimating] = useState(false);
  
  const isActive = itemCount > 0;

  // Trigger animation when price changes
  useEffect(() => {
    if (totalAmount !== prevAmount && totalAmount > 0) {
      setIsAnimating(true);
      const timer = setTimeout(() => setIsAnimating(false), 600);
      setPrevAmount(totalAmount);
      return () => clearTimeout(timer);
    }
  }, [totalAmount, prevAmount]);
  
  const handleClick = () => {
    console.log("FloatingBottomBar clicked, isActive:", isActive);
    if (isActive) {
      onClick();
    }
  };

  return (
    <div 
      className="fixed bottom-20 left-0 right-0 bg-white border-t border-gray-200 shadow-lg transition-all duration-300 z-50"
      onClick={handleClick}
    >
      <div className="flex items-center justify-between px-4 py-3">
        {/* Left: Cart Icon + Price */}
        <div className="flex items-center gap-4">
          <div className={`relative ${isActive ? "text-pink-600" : "text-gray-400"}`}>
            <ShoppingCart className="w-7 h-7" />
            {itemCount > 0 && (
              <div className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                <span className="text-xs font-bold text-white">{itemCount}</span>
              </div>
            )}
          </div>
          <div className={`${isActive ? "text-gray-900" : "text-gray-400"}`}>
            {isActive ? (
              <>
                <div className="text-xs text-gray-500">{t("order.total")}</div>
                <div className={`text-xl font-bold text-red-600 transition-all duration-300 ${
                  isAnimating ? "scale-125 text-orange-500" : "scale-100"
                }`}>
                  ¥{totalAmount.toFixed(2)}
                </div>
              </>
            ) : (
              <div className="text-sm font-medium">{t("order.noItemsSelected")}</div>
            )}
          </div>
        </div>

        {/* Right: Checkout Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleClick();
          }}
          className={`px-6 py-2.5 rounded font-bold text-base transition-all ${
            isActive
              ? "bg-yellow-400 text-gray-900 hover:bg-yellow-500"
              : "bg-gray-200 text-gray-400 cursor-not-allowed"
          }`}
          disabled={!isActive}
        >
          {t("order.checkout")}
        </button>
      </div>


    </div>
  );
}
