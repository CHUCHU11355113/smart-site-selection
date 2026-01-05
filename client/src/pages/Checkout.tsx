import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function Checkout() {
  const { t, ml } = useLanguage();
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [deliveryMethod, setDeliveryMethod] = useState<"pickup" | "delivery">("pickup");
  const [selectedCoupon, setSelectedCoupon] = useState<number | undefined>();
  const [usePoints, setUsePoints] = useState(false);

  const { data: cart } = trpc.cart.get.useQuery();
  const { data: coupons } = trpc.coupons.list.useQuery();

  // Check if cart contains special products (on-sale or promotional)
  const hasSpecialProducts = cart?.some((item) => {
    return item.product?.isOnSale || item.product?.isPromotional;
  }) || false;

  // Points exclusion rules: cannot use/earn points if:
  // 1. Order uses a coupon
  // 2. Cart contains on-sale products
  // 3. Cart contains promotional products
  const pointsRestricted = !!selectedCoupon || hasSpecialProducts;
  const createOrderMutation = trpc.orders.create.useMutation({
    onSuccess: (data) => {
      toast.success(t("checkout.orderSuccess"));
      toast.info(`${t("checkout.pickupCode")}: ${data.pickupCode}`);
      setLocation("/orders");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  // Calculate prices
  const subtotal = cart?.reduce((sum, item) => {
    const basePrice = parseFloat(item.size?.price || "0");
    
    // Calculate toppings price from selectedSpecs
    let toppingsPrice = 0;
    if (item.selectedSpecs?.toppings && Array.isArray(item.selectedSpecs.toppings)) {
      // Note: We need to fetch topping prices from the product specifications
      // For now, we'll estimate based on common topping prices
      toppingsPrice = item.selectedSpecs.toppings.length * 3; // Assuming ¥3 per topping
    }
    
    return sum + (basePrice + toppingsPrice) * item.quantity;
  }, 0) || 0;
  
  const deliveryFee = deliveryMethod === "delivery" ? 10 : 0;

  const selectedCouponData = coupons?.find((c) => c.id === selectedCoupon);
  let discount = 0;
  if (selectedCouponData) {
    if (selectedCouponData.type === "fixed") {
      discount = parseFloat(selectedCouponData.value);
    } else {
      discount = (subtotal * parseFloat(selectedCouponData.value)) / 100;
    }
  }

  const afterDiscount = subtotal - discount;
  const withDelivery = afterDiscount + deliveryFee;
  const canUsePoints = !pointsRestricted && (user?.pointsBalance || 0) >= withDelivery;
  const pointsToUse = usePoints && canUsePoints ? Math.ceil(withDelivery) : 0;
  const totalAmount = usePoints && canUsePoints ? 0 : withDelivery;

  // Auto-disable points if restricted
  useEffect(() => {
    if (pointsRestricted && usePoints) {
      setUsePoints(false);
    }
  }, [pointsRestricted, usePoints]);

  const handlePlaceOrder = () => {
    createOrderMutation.mutate({
      prefixId: "P",
      deliveryMethod,
      couponId: selectedCoupon,
      usePoints: usePoints && canUsePoints,
    });
  };

  if (!cart || cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">Cart is empty</p>
          <Button onClick={() => setLocation("/order")}>Go to Order</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="flex items-center h-14 px-4">
          <button onClick={() => setLocation("/order")} className="mr-3">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-semibold">{t("checkout.title")}</h1>
        </div>
      </header>

      <div className="p-4 space-y-4">
        {/* Order Summary */}
        <Card className="p-4">
          <h2 className="font-semibold mb-3">{t("checkout.orderSummary")}</h2>
          <div className="space-y-2">
            {cart.map((item, index) => (
              <div key={index} className="flex justify-between text-sm">
                <span>
                  {ml(item.product?.names || { zh: "", en: "", ru: "" })} x {item.quantity}
                </span>
                <span>¥{(parseFloat(item.size?.price || "0") * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Delivery Method */}
        <Card className="p-4">
          <h2 className="font-semibold mb-3">{t("checkout.deliveryMethod")}</h2>
          <RadioGroup value={deliveryMethod} onValueChange={(v) => setDeliveryMethod(v as any)}>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="pickup" id="pickup" />
              <Label htmlFor="pickup">{t("checkout.pickup")}</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="delivery" id="delivery" />
              <Label htmlFor="delivery">{t("checkout.delivery")}</Label>
            </div>
          </RadioGroup>
        </Card>

        {/* Coupon Selection */}
        <Card className="p-4">
          <h2 className="font-semibold mb-3">{t("checkout.coupon")}</h2>
          {coupons && coupons.length > 0 ? (
            <RadioGroup
              value={selectedCoupon?.toString()}
              onValueChange={(v) => setSelectedCoupon(v ? parseInt(v) : undefined)}
            >
              {coupons.map((coupon) => (
                <div key={coupon.id} className="flex items-center space-x-2">
                  <RadioGroupItem value={coupon.id.toString()} id={`coupon-${coupon.id}`} />
                  <Label htmlFor={`coupon-${coupon.id}`} className="flex-1">
                    {coupon.code} -{" "}
                    {coupon.type === "fixed"
                      ? `¥${coupon.value}`
                      : `${coupon.value}% off`}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          ) : (
            <p className="text-sm text-gray-500">No coupons available</p>
          )}
        </Card>

        {/* Points Redemption */}
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold">{t("checkout.points")}</h2>
              <p className="text-sm text-gray-500">
                {t("profile.points")}: {user?.pointsBalance || 0}
              </p>
            </div>
            <Switch
              checked={usePoints}
              onCheckedChange={setUsePoints}
              disabled={!canUsePoints || pointsRestricted}
            />
          </div>
          
          {/* Points Restriction Warning */}
          {pointsRestricted && (
            <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-sm text-amber-800">
                ⚠️ {t("checkout.pointsRestricted")}
              </p>
              <p className="text-xs text-amber-600 mt-1">
                {selectedCoupon && t("checkout.pointsRestrictedCoupon")}
                {hasSpecialProducts && t("checkout.pointsRestrictedSale")}
              </p>
            </div>
          )}
          
          {/* Expected Points Preview */}
          {!pointsRestricted && !usePoints && (
            <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm text-green-800">
                💰 {t("checkout.expectedPoints")}: {Math.floor(withDelivery * 0.10)} {t("checkout.pointsUnit")}
              </p>
              <p className="text-xs text-green-600 mt-1">
                {t("checkout.tierBonus")}: {user?.tier?.toUpperCase() || "BRONZE"}
              </p>
            </div>
          )}
          
          {!canUsePoints && usePoints && (
            <p className="text-xs text-red-500 mt-2">{t("checkout.insufficientPoints")}</p>
          )}
        </Card>

        {/* Payment Summary */}
        <Card className="p-4">
          <h2 className="font-semibold mb-3">{t("checkout.paymentSummary")}</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>{t("checkout.subtotal")}</span>
              <span>¥{subtotal.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>{t("checkout.discount")}</span>
                <span>-¥{discount.toFixed(2)}</span>
              </div>
            )}
            {deliveryFee > 0 && (
              <div className="flex justify-between">
                <span>{t("checkout.deliveryFee")}</span>
                <span>¥{deliveryFee.toFixed(2)}</span>
              </div>
            )}
            {pointsToUse > 0 && (
              <div className="flex justify-between text-blue-600">
                <span>{t("checkout.pointsUsed")}</span>
                <span>-{pointsToUse} pts</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold text-pink-500 pt-2 border-t">
              <span>{t("checkout.totalAmount")}</span>
              <span>¥{totalAmount.toFixed(2)}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Place Order Button */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
        <Button
          onClick={handlePlaceOrder}
          disabled={createOrderMutation.isPending}
          className="w-full bg-pink-500 hover:bg-pink-600 text-white h-12 text-lg"
        >
          {createOrderMutation.isPending ? t("common.loading") : t("checkout.placeOrder")}
        </Button>
      </div>
    </div>
  );
}
