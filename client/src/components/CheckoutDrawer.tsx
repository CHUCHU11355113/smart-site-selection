import { X, Minus, Plus, MapPin, Tag, Star, Store, Clock, Phone } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useState, useEffect } from "react";
import CouponSelectionDialog from "@/components/CouponSelectionDialog";
import { calculateCartTotal, formatPrice, yuanToCents, centsToYuan } from "@shared/pricing";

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
  const { t, ml } = useLanguage();
  const { user } = useAuth();
  const [orderType, setOrderType] = useState<"pickup" | "delivery">("pickup");
  const [selectedCoupon, setSelectedCoupon] = useState<number | null>(null);
  const [usePoints, setUsePoints] = useState(false);
  const [isCouponDialogOpen, setIsCouponDialogOpen] = useState(false);

  const { data: coupons } = trpc.coupons.list.useQuery();
  const utils = trpc.useUtils();

  // Order creation mutation
  const createOrderMutation = trpc.orders.create.useMutation({
    onSuccess: (data) => {
      // Clear cart
      utils.cart.get.invalidate();
      // Navigate to payment or order detail
      if (total === 0) {
        // Free order, go directly to order detail
        window.location.href = `/orders/${data.orderId}`;
      } else {
        // Paid order, go to payment gateway
        window.location.href = `/payment/${data.orderId}`;
      }
    },
    onError: (error) => {
      alert(`下单失败: ${error.message}`);
    },
  });

  const handlePlaceOrder = () => {
    if (!user) {
      alert("请先登录");
      return;
    }

    createOrderMutation.mutate({
      prefixId: "P", // PWA orders
      deliveryMethod: orderType,
      deliveryAddressId: undefined, // TODO: Add address selection
      couponId: selectedCoupon || undefined,
      usePoints,
    });
  };

  // Calculate subtotal using unified pricing module (same as backend)
  const subtotal = calculateCartTotal(cart as any);

  // Calculate delivery fee (only for delivery)
  const deliveryFee = orderType === "delivery" ? 15 : 0;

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

  // Calculate points deduction (100% allowed, using integer calculation for precision)
  let pointsDeduction = 0;
  if (usePoints && canUsePoints) {
    const afterDiscount = subtotal + deliveryFee - discount;
    // Convert to cents for precise calculation
    const afterDiscountCents = yuanToCents(afterDiscount.toFixed(2));
    const pointsBalanceCents = yuanToCents(user.pointsBalance.toFixed(2));
    // Allow full deduction up to order amount (no percentage limit)
    const deductionCents = Math.min(pointsBalanceCents, afterDiscountCents);
    // Convert back to yuan
    pointsDeduction = parseFloat(centsToYuan(deductionCents));
  }

  // Calculate total
  const total = Math.max(0, subtotal + deliveryFee - discount - pointsDeduction);

  // Auto-disable points when coupon is selected
  useEffect(() => {
    if (selectedCoupon) {
      setUsePoints(false);
    }
  }, [selectedCoupon]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop with Blur */}
      <div 
        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity duration-300"
        onClick={onClose}
      >
        {/* Full-Screen Bottom Sheet */}
        <div 
          className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-2xl max-h-[90vh] flex flex-col"
          style={{
            boxShadow: "0 -10px 40px rgba(0, 0, 0, 0.15)",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Drag Handle */}
          <div className="flex justify-center pt-3 pb-2">
            <div className="w-10 h-1 bg-gray-300 rounded-full"></div>
          </div>

          {/* Header with Tab Switcher */}
          <div className="px-6 py-3 border-b">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xl font-bold">{t("checkout.title")}</h2>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tab Switcher */}
            <div className="flex gap-2">
              <button
                onClick={() => setOrderType("delivery")}
                className={`flex-1 py-2.5 px-4 rounded-lg font-medium transition-all ${
                  orderType === "delivery"
                    ? "bg-orange-500 text-white shadow-md"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                🚚 {t("checkout.delivery")}
              </button>
              <button
                onClick={() => setOrderType("pickup")}
                className={`flex-1 py-2.5 px-4 rounded-lg font-medium transition-all ${
                  orderType === "pickup"
                    ? "bg-orange-500 text-white shadow-md"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                🏪 {t("checkout.pickup")}
              </button>
            </div>
          </div>

          {/* Scrollable Content Area */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            {/* Store Info (Pickup Only) */}
            {orderType === "pickup" && (
              <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <Store className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900">奶茶店 - 市中心旗舰店</h3>
                    <p className="text-sm text-gray-600 mt-1">📍 莫斯科市中心大街123号</p>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        预计15分钟
                      </span>
                      <span className="flex items-center gap-1">
                        <Phone className="w-4 h-4" />
                        +7 495 123-4567
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Delivery Address (Delivery Only) */}
            {orderType === "delivery" && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900">配送地址</h3>
                    <p className="text-sm text-gray-600 mt-1">莫斯科市中心大街456号</p>
                    <p className="text-xs text-gray-500 mt-1">预计30-45分钟送达 | 配送费 ¥15</p>
                  </div>
                  <button className="text-sm text-blue-600 font-medium hover:underline">
                    修改
                  </button>
                </div>
              </div>
            )}

            {/* Order Items List */}
            <div className="space-y-3">
              <h3 className="font-semibold text-gray-900">{t("checkout.orderItems")}</h3>
              {cart.map((item, index) => (
                <div key={index} className="flex items-start gap-3 py-3 border-b last:border-b-0">
                  <img
                    src={item.product?.imageUrl || "https://via.placeholder.com/60"}
                    alt={ml(item.product?.names)}
                    className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">
                      {ml(item.product?.names)}
                    </p>
                    
                    {/* Itemized Breakdown: Specs */}
                    <div className="text-xs text-gray-600 mt-1 space-y-0.5">
                      <p>
                        <span className="text-gray-500">规格：</span>
                        {ml(item.size?.names)}
                        {(() => {
                          const sizePrice = parseFloat(item.size?.price || "0");
                          // Find base price (smallest size) to calculate modifier
                          const sizes = item.product?.sizes || [];
                          const minPrice = sizes.length > 0 ? Math.min(...sizes.map((s: any) => parseFloat(s.price || "0"))) : sizePrice;
                          const priceModifier = sizePrice - minPrice;
                          return priceModifier > 0 ? ` (+¥${priceModifier.toFixed(2)})` : '';
                        })()}
                        {item.selectedSpecs.temperature && `, ${item.selectedSpecs.temperature}`}
                        {item.selectedSpecs.ice && `, ${item.selectedSpecs.ice}`}
                        {item.selectedSpecs.sugar && `, ${item.selectedSpecs.sugar}`}
                      </p>
                      
                      {/* Itemized Breakdown: Toppings with individual prices */}
                      {item.selectedSpecs?.toppings && Array.isArray(item.selectedSpecs.toppings) && item.selectedSpecs.toppings.length > 0 && (() => {
                        const toppingIds = item.selectedSpecs.toppings as number[];
                        const toppingDetails = toppingIds.map((toppingId) => {
                          const topping = item.product?.toppings?.find((t: any) => t.id === toppingId);
                          if (!topping) return null;
                          const price = parseFloat(topping.priceModifier || "0");
                          return {
                            name: ml(topping.names),
                            price: price.toFixed(2)
                          };
                        }).filter(Boolean);
                        
                        if (toppingDetails.length === 0) return null;
                        
                        return (
                          <p>
                            <span className="text-gray-500">加料：</span>
                            {toppingDetails.map((t, i) => (
                              <span key={i}>
                                {t!.name} (+¥{t!.price}){i < toppingDetails.length - 1 ? ', ' : ''}
                              </span>
                            ))}
                          </p>
                        );
                      })()}
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => onQuantityChange(item.productId, item.sizeId, item.quantity - 1)}
                        className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() => onQuantityChange(item.productId, item.sizeId, item.quantity + 1)}
                        className="w-6 h-6 rounded-full bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-semibold text-gray-900">¥{(() => {
                      // Use integer-based calculation to avoid floating point errors
                      const basePriceCents = yuanToCents(item.size?.price);
                      let toppingsPriceCents = 0;
                      if (item.selectedSpecs?.toppings && Array.isArray(item.selectedSpecs.toppings)) {
                        const toppingIds = item.selectedSpecs.toppings as number[];
                        toppingIds.forEach((toppingId) => {
                          const topping = item.product?.toppings?.find((t: any) => t.id === toppingId);
                          if (topping) {
                            toppingsPriceCents += yuanToCents(topping.priceModifier);
                          }
                        });
                      }
                      const unitPriceCents = basePriceCents + toppingsPriceCents;
                      const totalCents = unitPriceCents * item.quantity;
                      return centsToYuan(totalCents);
                    })()}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Coupons Section */}
            <div 
              className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl hover:border-orange-300 cursor-pointer transition-colors"
              onClick={() => setIsCouponDialogOpen(true)}
            >
              <div className="flex items-center gap-3">
                <Tag className="w-5 h-5 text-orange-500" />
                <div>
                  <h3 className="font-medium text-gray-900">{t("checkout.coupons")}</h3>
                  <p className="text-xs text-gray-500">
                    {coupons?.filter((c) => !c.isUsed).length || 0} {t("checkout.available")}
                  </p>
                </div>
              </div>
              <div className="text-sm text-orange-600 font-medium">
                {selectedCoupon ? `-¥${discount.toFixed(0)}` : "选择"}
              </div>
            </div>

            {/* Points Redemption */}
            <div className={`p-4 border rounded-xl ${pointsRestricted ? "bg-gray-50 border-gray-200" : "bg-white border-gray-200"}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <Star className={`w-5 h-5 ${pointsRestricted ? "text-gray-400" : "text-yellow-500"}`} />
                  <div className="flex-1">
                    <h3 className={`font-medium ${pointsRestricted ? "text-gray-500" : "text-gray-900"}`}>
                      {t("checkout.pointsRedemption")}
                    </h3>
                    {!pointsRestricted && user && user.pointsBalance > 0 ? (
                      <p className="text-sm font-semibold text-orange-600 mt-1">
                        可用 {user.pointsBalance.toLocaleString()} 积分，抵扣 ¥{Math.min(user.pointsBalance, Math.floor(subtotal + deliveryFee - discount)).toLocaleString()}
                      </p>
                    ) : (
                      <p className="text-xs text-gray-500">
                        {t("checkout.youHave")} {user?.pointsBalance || 0} {t("checkout.points")}
                      </p>
                    )}
                  </div>
                </div>
                <Switch
                  checked={usePoints}
                  onCheckedChange={setUsePoints}
                  disabled={!canUsePoints || pointsRestricted}
                />
              </div>
              {pointsRestricted && (
                <div className="mt-2 p-2 bg-orange-50 border border-orange-200 rounded text-xs text-orange-700">
                  {selectedCoupon && "⚠️ " + t("checkout.pointsRestrictedCoupon")}
                  {hasSpecialProducts && "⚠️ " + t("checkout.pointsRestrictedSale")}
                </div>
              )}
            </div>

            {/* Payment Summary */}
            <div className="bg-gray-50 rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">{t("checkout.subtotal")}</span>
                <span className="text-gray-900">¥{subtotal.toFixed(0)}</span>
              </div>
              {deliveryFee > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">{t("checkout.delivery")}</span>
                  <span className="text-gray-900">¥{deliveryFee.toFixed(0)}</span>
                </div>
              )}
              {discount > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>{t("checkout.discount")}</span>
                  <span>-¥{discount.toFixed(0)}</span>
                </div>
              )}
              {pointsDeduction > 0 && (
                <div className="flex justify-between text-sm text-orange-600">
                  <span>{t("checkout.points")}</span>
                  <span>-¥{pointsDeduction.toFixed(0)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Fixed Bottom: Total + Place Order Button */}
          <div className="border-t px-6 py-4 bg-white">
            <div className="flex items-center justify-between mb-3">
              <span className="text-gray-600">{t("checkout.total")}:</span>
              <span className="text-2xl font-bold text-orange-600">¥{total.toFixed(0)}</span>
            </div>
            <Button 
              className="w-full h-12 text-base font-bold bg-yellow-400 hover:bg-yellow-500 text-gray-900 shadow-lg"
              onClick={handlePlaceOrder}
              disabled={createOrderMutation.isPending}
            >
              {createOrderMutation.isPending 
                ? "处理中..." 
                : total === 0 
                  ? `确认下单 (免单) ¥${total.toFixed(2)}`
                  : `立即支付 ¥${total.toFixed(2)}`
              }
            </Button>
          </div>
        </div>
      </div>

      {/* Coupon Selection Dialog */}
      {coupons && (
        <CouponSelectionDialog
          isOpen={isCouponDialogOpen}
          onClose={() => setIsCouponDialogOpen(false)}
          coupons={coupons}
          selectedCouponId={selectedCoupon}
          onSelectCoupon={setSelectedCoupon}
          subtotal={subtotal}
        />
      )}
    </>
  );
}
