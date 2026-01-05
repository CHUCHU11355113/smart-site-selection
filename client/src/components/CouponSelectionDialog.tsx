import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tag, Check } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface Coupon {
  id: number;
  code: string;
  type: "fixed" | "percentage";
  value: string;
  minOrderAmount: string | null;
  isUsed: boolean;
  expiresAt: Date | null;
}

interface CouponSelectionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  coupons: Coupon[];
  selectedCouponId: number | null;
  onSelectCoupon: (couponId: number | null) => void;
  subtotal: number;
}

export default function CouponSelectionDialog({
  isOpen,
  onClose,
  coupons,
  selectedCouponId,
  onSelectCoupon,
  subtotal,
}: CouponSelectionDialogProps) {
  const { t } = useLanguage();

  // Filter available coupons (not used and meets min order amount)
  const availableCoupons = coupons.filter((coupon) => {
    if (coupon.isUsed) return false;
    if (coupon.minOrderAmount && parseFloat(coupon.minOrderAmount) > subtotal) return false;
    return true;
  });

  const handleSelectCoupon = (couponId: number) => {
    if (selectedCouponId === couponId) {
      // Deselect if clicking the same coupon
      onSelectCoupon(null);
    } else {
      onSelectCoupon(couponId);
    }
    onClose();
  };

  const getCouponDisplayValue = (coupon: Coupon) => {
    if (coupon.type === "fixed") {
      return `¥${parseFloat(coupon.value).toFixed(0)}`;
    } else {
      return `${parseFloat(coupon.value).toFixed(0)}%`;
    }
  };

  const getCouponDescription = (coupon: Coupon) => {
    if (coupon.minOrderAmount) {
      return `满 ¥${parseFloat(coupon.minOrderAmount).toFixed(0)} 可用`;
    }
    return "无门槛";
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Tag className="w-5 h-5 text-orange-500" />
            选择优惠券
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 max-h-[60vh] overflow-y-auto">
          {availableCoupons.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Tag className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>暂无可用优惠券</p>
            </div>
          ) : (
            <>
              {/* Option to not use any coupon */}
              <div
                onClick={() => {
                  onSelectCoupon(null);
                  onClose();
                }}
                className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                  selectedCouponId === null
                    ? "border-orange-500 bg-orange-50"
                    : "border-gray-200 hover:border-orange-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">不使用优惠券</p>
                    <p className="text-xs text-gray-500 mt-1">按原价支付</p>
                  </div>
                  {selectedCouponId === null && (
                    <Check className="w-5 h-5 text-orange-500" />
                  )}
                </div>
              </div>

              {/* Available coupons */}
              {availableCoupons.map((coupon) => (
                <div
                  key={coupon.id}
                  onClick={() => handleSelectCoupon(coupon.id)}
                  className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                    selectedCouponId === coupon.id
                      ? "border-orange-500 bg-orange-50"
                      : "border-gray-200 hover:border-orange-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-orange-600">
                          {getCouponDisplayValue(coupon)}
                        </span>
                        <span className="text-xs text-gray-500">
                          {coupon.type === "fixed" ? "立减" : "折扣"}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {getCouponDescription(coupon)}
                      </p>
                      {coupon.expiresAt && (
                        <p className="text-xs text-gray-400 mt-1">
                          有效期至: {new Date(coupon.expiresAt).toLocaleDateString("zh-CN")}
                        </p>
                      )}
                    </div>
                    {selectedCouponId === coupon.id && (
                      <Check className="w-5 h-5 text-orange-500 flex-shrink-0 ml-3" />
                    )}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
