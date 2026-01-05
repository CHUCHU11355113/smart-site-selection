import { X, Minus, Plus, MapPin, Tag, Star } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useState, useEffect } from "react";

interface CheckoutDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: Array<{
    productId: number;
    sizeId: number;
    quantity: number;
    selectedSpecs: Record<string, any>;
    product?: any;
    size?: any;
  }>;
  onQuantityChange: (productId: number, sizeId: number, newQuantity: number) => void;
}

export default function CheckoutDrawer({ isOpen, onClose, cart, onQuantityChange }: CheckoutDrawerProps) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [deliveryMethod, setDeliveryMethod] = useState<"pickup" | "delivery">("pickup");
  const [selectedCoupon, setSelectedCoupon] = useState<number | null>(null);
  const [usePoints, setUsePoints] = useState(false);

  const { data: coupons } = trpc.coupons.list.useQuery();

  // Calculate subtotal
  const subtotal = cart.reduce((sum, item) => {
    const basePrice = parseFloat(item.size?.price || "0");
    return sum + basePrice * item.quantity;
  }, 0);

  // Calculate delivery fee
  const deliveryFee = deliveryMethod === "delivery" ? 10 : 0;

  // Calculate discount from coupon
  let discount = 0;
  if (selectedCoupon && coupons) {
    const coupon = coupons.find((c) => c.id === selectedCoupon);
    if (coupon) {
      if (coupon.type === "fixed") {
        discount = parseFloat(coupon.value);
      } else if (coupon.type === "percentage") {
        discount = (subtotal * parseFloat(coupon.value)) / 100;
      }
    }
  }

  // Check if cart contains special products (on-sale or promotional)
  const hasSpecialProducts = cart.some((item) => {
    return item.product?.isOnSale || item.product?.isPromotional;
  });

  // Points restriction flag
  const pointsRestricted = !!selectedCoupon || hasSpecialProducts;
  const canUsePoints = user && user.pointsBalance > 0 && !pointsRestricted;

  // Calculate points deduction
  let pointsDeduction = 0;
  if (usePoints && canUsePoints) {
    const afterDiscount = subtotal + deliveryFee - discount;
    pointsDeduction = Math.min(user.pointsBalance, Math.floor(afterDiscount));
  }

  // Calculate total
  const total = Math.max(0, subtotal + deliveryFee - discount - pointsDeduction);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop with Blur */}
      <div 
        className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Bottom Sheet Drawer */}
      <div className="fixed inset-x-0 bottom-0 z-50 animate-slide-up">
        <div 
          className="bg-white rounded-t-[32px] shadow-2xl max-h-[67vh] overflow-y-auto"
          style={{
            boxShadow: "0 -10px 40px rgba(0, 0, 0, 0.15)",
          }}
        >
          {/* Drag Handle */}
          <div className="flex justify-center pt-3 pb-2">
            <div className="w-12 h-1.5 bg-gray-300 rounded-full" />
          </div>

          {/* Header */}
          <div className="flex items-center justify-between px-6 py-3 border-b">
            <h2 className="text-xl font-bold">{t("checkout.title")}</h2>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="px-6 py-4 space-y-6">
            {/* Order Items */}
            <Card className="p-4">
              <h3 className="font-semibold mb-3">{t("checkout.orderItems")}</h3>
              <div className="space-y-3">
                {cart.map((item, index) => (
                  <div key={index} className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="font-medium">
                        {item.product?.names?.zh || "Unknown Product"}
                      </p>
                      <p className="text-sm text-gray-500">
                        ({item.size?.names?.zh || "Unknown Size"}, {item.selectedSpecs.temperature || "Cold"})
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => onQuantityChange(item.productId, item.sizeId, item.quantity - 1)}
                          className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="text-sm font-medium w-8 text-center">{item.quantity}</span>
                        <button
                          onClick={() => onQuantityChange(item.productId, item.sizeId, item.quantity + 1)}
                          className="w-6 h-6 rounded-full bg-pink-500 text-white flex items-center justify-center hover:bg-pink-600"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">¥{parseFloat(item.size?.price || "0").toFixed(2)}</p>
                      <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t flex justify-between font-semibold">
                <span>{t("checkout.subtotal")}:</span>
                <span>¥{subtotal.toFixed(2)}</span>
              </div>
            </Card>

            {/* Delivery Method */}
            <Card className="p-4">
              <h3 className="font-semibold mb-3">{t("checkout.deliveryMethod")}</h3>
              <RadioGroup value={deliveryMethod} onValueChange={(v) => setDeliveryMethod(v as "pickup" | "delivery")}>
                <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                  <RadioGroupItem value="delivery" id="delivery" />
                  <Label htmlFor="delivery" className="flex-1 cursor-pointer">
                    {t("checkout.delivery")} +¥15
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer mt-2">
                  <RadioGroupItem value="pickup" id="pickup" />
                  <Label htmlFor="pickup" className="flex-1 cursor-pointer">
                    {t("checkout.pickup")}
                  </Label>
                </div>
              </RadioGroup>
            </Card>

            {/* Coupons */}
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Tag className="w-5 h-5 text-pink-500" />
                  <h3 className="font-semibold">{t("checkout.coupons")}</h3>
                </div>
                <span className="text-sm text-gray-500">
                  {coupons?.filter((c) => !c.isUsed).length || 0} {t("checkout.available")}
                </span>
              </div>
            </Card>

            {/* Points Redemption */}
            <Card className={`p-4 ${pointsRestricted ? "bg-gray-50" : ""}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Star className={`w-5 h-5 ${pointsRestricted ? "text-gray-400" : "text-yellow-500"}`} />
                  <div>
                    <h3 className={`font-semibold ${pointsRestricted ? "text-gray-500" : ""}`}>
                      {t("checkout.pointsRedemption")}
                    </h3>
                    <p className="text-xs text-gray-500">
                      {t("checkout.youHave")} {user?.pointsBalance || 0} {t("checkout.points")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {pointsRestricted && (
                    <span className="text-xs text-orange-600 font-medium">DISABLED</span>
                  )}
                  <Switch
                    checked={usePoints}
                    onCheckedChange={setUsePoints}
                    disabled={!canUsePoints || pointsRestricted}
                  />
                </div>
              </div>
              {pointsRestricted && (
                <div className="mt-2 p-2 bg-orange-50 border border-orange-200 rounded text-xs text-orange-700">
                  {selectedCoupon && "⚠️ " + t("checkout.pointsRestrictedCoupon")}
                  {hasSpecialProducts && "⚠️ " + t("checkout.pointsRestrictedSale")}
                </div>
              )}
              {!pointsRestricted && canUsePoints && user && user.pointsBalance < (subtotal + deliveryFee - discount) && (
                <div className="mt-2 p-2 bg-orange-50 border border-orange-200 rounded text-xs text-orange-700">
                  {t("checkout.insufficientPoints")} ({t("checkout.need")} {Math.ceil(subtotal + deliveryFee - discount)})
                </div>
              )}
            </Card>

            {/* Payment Summary */}
            <Card className="p-4 bg-gray-50">
              <h3 className="font-semibold mb-3">{t("checkout.paymentSummary")}</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">{t("checkout.subtotal")}:</span>
                  <span>¥{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{t("checkout.delivery")}:</span>
                  <span>¥{deliveryFee.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>{t("checkout.discount")}:</span>
                    <span>-¥{discount.toFixed(2)}</span>
                  </div>
                )}
                {pointsDeduction > 0 && (
                  <div className="flex justify-between text-pink-600">
                    <span>{t("checkout.points")}:</span>
                    <span>-¥{pointsDeduction.toFixed(2)}</span>
                  </div>
                )}
                <div className="pt-2 border-t flex justify-between text-lg font-bold">
                  <span>{t("checkout.total")}:</span>
                  <span className="text-pink-600">¥{total.toFixed(2)}</span>
                </div>
              </div>
            </Card>

            {/* Place Order Button */}
            <Button 
              className="w-full h-12 text-lg bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700"
              onClick={() => {
                // TODO: Implement order placement
                alert("Order placement coming soon!");
              }}
            >
              {t("checkout.placeOrder")} - ¥{total.toFixed(2)}
            </Button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes slide-up {
          from {
            transform: translateY(100%);
          }
          to {
            transform: translateY(0);
          }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
      `}</style>
    </>
  );
}
