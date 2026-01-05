import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import BottomNav from "@/components/BottomNav";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, X, ShoppingCart } from "lucide-react";
import { useLocation } from "wouter";
import FloatingBottomBar from "@/components/FloatingBottomBar";
import CheckoutDrawer from "@/components/CheckoutDrawer";
import { calculateCartTotal, formatPrice, yuanToCents, centsToYuan, calculateUnitPriceCents, calculateToppingsTotalCents } from "@shared/pricing";

export default function Order() {
  const { t, ml, language } = useLanguage();
  const [, setLocation] = useLocation();
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  // REMOVED: modalPreviewPrice - background total should NOT change during modal spec selection
  // Background total only changes when user clicks "加入购物车"

  const { data: categories } = trpc.categories.list.useQuery();
  const { data: products } = trpc.products.list.useQuery();
  const { data: cart } = trpc.cart.get.useQuery();
  
  const addToCartMutation = trpc.cart.add.useMutation({
    onSuccess: () => {
      utils.cart.get.invalidate();
      // Keep modal open after adding to cart
      // setModalOpen(false);
      // setSelectedProduct(null);
    },
  });

  const updateCartMutation = trpc.cart.update.useMutation({
    onSuccess: () => {
      utils.cart.get.invalidate();
    },
  });

  const handleQuantityChange = (productId: number, sizeId: number, newQuantity: number) => {
    const cartItem = cart?.find((item) => item.productId === productId && item.sizeId === sizeId);
    if (!cartItem) return;

    if (newQuantity <= 0) {
      // Remove item from cart
      updateCartMutation.mutate({ 
        productId, 
        sizeId, 
        quantity: 0, 
        selectedSpecs: cartItem.selectedSpecs 
      });
    } else {
      updateCartMutation.mutate({ 
        productId, 
        sizeId, 
        quantity: newQuantity, 
        selectedSpecs: cartItem.selectedSpecs 
      });
    }
  };

  const filteredProducts = selectedCategory
    ? products?.filter((p) => p.categoryId === selectedCategory)
    : products;

  const cartItemCount = cart?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  // Use unified pricing module for cart total calculation
  const cartTotal = cart ? calculateCartTotal(cart as any) : 0;

  const utils = trpc.useUtils();

  const handleProductClick = async (productId: number) => {
    const productDetails = await utils.products.getById.fetch({ id: productId });
    setSelectedProduct(productDetails);
    setModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="flex items-center justify-between h-14 px-4">
          <h1 className="text-lg font-semibold">{t("orderPage.title")}</h1>
          <LanguageSwitcher />
        </div>
      </header>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-120px)]">
        {/* Left Sidebar - Categories */}
        <div className="w-24 bg-gray-100 overflow-y-auto">
          {categories?.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`w-full py-4 text-sm text-center transition-colors ${
                selectedCategory === category.id
                  ? "bg-white text-pink-500 border-l-3 border-pink-500 font-medium"
                  : "text-gray-700"
              }`}
            >
              {ml(category.names)}
            </button>
          ))}
        </div>

        {/* Right Content - Products */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-1 gap-3">
            {filteredProducts?.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-2xl p-3 shadow-sm flex gap-3"
              >
                <img
                  src={product.imageUrl || "https://via.placeholder.com/80"}
                  alt={ml(product.names)}
                  className="w-20 h-20 rounded-xl object-cover"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-base truncate">{ml(product.names)}</h3>
                  <p className="text-xs text-gray-500 line-clamp-2 mt-1">
                    {ml(product.descriptions)}
                  </p>
                </div>
                <button
                  onClick={() => handleProductClick(product.id)}
                  className="w-8 h-8 rounded-full bg-pink-500 text-white flex items-center justify-center flex-shrink-0"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Product Selection Modal */}
      <ProductModal
        product={selectedProduct}
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelectedProduct(null);
        }}
        onAddToCart={(data) => {
          addToCartMutation.mutate(data);
        }}
        // REMOVED: onPriceChange - Modal should NOT affect background total
        // Background total only changes when cart.get is invalidated after adding to cart
      />

      {/* Floating Bottom Bar - Hidden when checkout drawer is open */}
      {!drawerOpen && (
        <FloatingBottomBar
          itemCount={cartItemCount}
          totalAmount={cartTotal}
          onClick={() => setDrawerOpen(true)}
        />
      )}

      {/* Checkout Drawer */}
      <CheckoutDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        cart={cart || []}
        onQuantityChange={handleQuantityChange}
      />

      <BottomNav />
    </div>
  );
}

function ProductModal({
  product,
  open,
  onClose,
  onAddToCart,
  onPriceChange,
}: {
  product: any;
  open: boolean;
  onClose: () => void;
  onAddToCart: (data: any) => void;
  onPriceChange?: (price: number) => void;
}) {
  const { t, ml } = useLanguage();
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [selectedTemp, setSelectedTemp] = useState<string>("Cold");
  const [selectedIce, setSelectedIce] = useState<string>("");
  const [selectedSugar, setSelectedSugar] = useState<string>("");
  const [selectedToppings, setSelectedToppings] = useState<number[]>([]);
  const [quantity, setQuantity] = useState(0);
  const [initialPrice, setInitialPrice] = useState(0);

  // Hooks must be called before any conditional returns
  const { data: cart } = trpc.cart.get.useQuery();
  const utils = trpc.useUtils();
  
  // Use optimistic update for instant price sync
  const updateCartMutation = trpc.cart.update.useMutation({
    onMutate: async (newData) => {
      // Cancel outgoing refetches
      await utils.cart.get.cancel();
      
      // Snapshot previous value
      const previousCart = utils.cart.get.getData();
      
      // Optimistically update the cart
      utils.cart.get.setData(undefined, (old) => {
        if (!old) return old;
        
        if (newData.quantity === 0) {
          // Remove item from cart
          return old.filter(
            (item) => !(item.productId === newData.productId && item.sizeId === newData.sizeId)
          );
        } else {
          // Update quantity
          return old.map((item) =>
            item.productId === newData.productId && item.sizeId === newData.sizeId
              ? { ...item, quantity: newData.quantity }
              : item
          );
        }
      });
      
      return { previousCart };
    },
    onError: (err, newData, context) => {
      // Rollback on error
      if (context?.previousCart) {
        utils.cart.get.setData(undefined, context.previousCart);
      }
    },
    onSettled: () => {
      // Sync with server
      utils.cart.get.invalidate();
    },
  });

  // Calculate price values (safe to do before checking product)
  const cartItem = cart?.find(
    (item) => item.productId === product?.id && item.sizeId === selectedSize
  );
  const cartQuantity = cartItem?.quantity || 0;

  const tempGroup = product?.specifications?.find((g: any) => ml(g.names) === "Temperature" || g.names.en === "Temperature");
  const iceGroup = product?.specifications?.find((g: any) => ml(g.names) === "Ice Level" || g.names.en === "Ice Level");
  const sugarGroup = product?.specifications?.find((g: any) => ml(g.names) === "Sugar Level" || g.names.en === "Sugar Level");
  const toppingsGroup = product?.specifications?.find((g: any) => ml(g.names) === "Toppings" || g.names.en === "Toppings");

  const selectedSizeData = product?.sizes?.find((s: any) => s.id === selectedSize);
  // Use INTEGER calculation (cents) to avoid floating point errors like 32+2.5=35
  const basePriceCents = selectedSizeData ? yuanToCents(selectedSizeData.price) : 0;
  
  const toppingsPriceCents = selectedToppings.reduce((sum, toppingId) => {
    const topping = toppingsGroup?.options.find((opt: any) => opt.id === toppingId);
    return sum + (topping ? yuanToCents(topping.priceModifier) : 0);
  }, 0);

  // Calculate unit price in CENTS: 3200 + 250 = 3450 (not 32+2.5=35!)
  const unitPriceCents = basePriceCents + toppingsPriceCents;
  // For display: convert cents to yuan with 2 decimal places
  const unitPriceDisplay = centsToYuan(unitPriceCents);
  
  // Legacy compatibility (yuan as number)
  const unitPrice = unitPriceCents / 100;
  const totalPrice = unitPrice * (cartQuantity || 1);

  // Track initial price when modal opens or product changes
  // Reset modal state when opening (clean slate every time)
  useEffect(() => {
    if (product && open) {
      // Reset all selections to ZERO DEFAULT (user must manually select)
      setSelectedSize(null);
      setSelectedTemp("");
      setSelectedIce("");
      setSelectedSugar("");
      setSelectedToppings([]);
      setQuantity(0);
      
      // Calculate initial total price for this product in cart
      const initialTotal = cartQuantity > 0 ? unitPrice * cartQuantity : 0;
      setInitialPrice(initialTotal);
    }
  }, [product, open]);

  // REMOVED: onPriceChange notification - Modal no longer affects background total
  // Background total only changes when user clicks "加入购物车" and cart.get is invalidated

  if (!product) return null;

  const handleAddToCart = () => {
    if (!selectedSize) return;

    onAddToCart({
      productId: product.id,
      sizeId: selectedSize,
      quantity: 1,
      selectedSpecs: {
        temperature: selectedTemp,
        ice: selectedIce,
        sugar: selectedSugar,
        toppings: selectedToppings,
      },
    });
  };

  const handleQuantityChange = (newQuantity: number) => {
    if (!selectedSize || !cartItem) return;

    // If quantity reaches 0, the cart.update mutation will remove the item
    // Reset initialPrice to 0 when removing item so price delta calculation is correct
    if (newQuantity === 0) {
      setInitialPrice(0);
    }

    updateCartMutation.mutate({
      productId: product.id,
      sizeId: selectedSize,
      quantity: newQuantity,
      selectedSpecs: cartItem.selectedSpecs,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      {/* Meituan Commercial-Grade Floating Card Modal */}
      <DialogContent 
        showCloseButton={false}
        className="!top-[5%] !translate-y-0 w-[85%] !max-w-[380px] !rounded-[24px] shadow-2xl !p-0 !gap-0 overflow-hidden max-h-[95vh] flex flex-col"
      >
        {/* Hidden DialogTitle for Accessibility */}
        <DialogTitle className="sr-only">{ml(product.names)}</DialogTitle>

        {/* Ultra-Compact Specifications Grid - No Scrolling */}
        <div className="px-3 pt-2.5 pb-1 space-y-1.5">
          
          {/* Size (份量) */}
          <div>
            <h3 className="text-xs font-semibold text-gray-700 mb-1">份量</h3>
            <div className="flex gap-2">
              {product.sizes?.map((size: any) => (
                <button
                  key={size.id}
                  onClick={() => setSelectedSize(size.id)}
                  className={`flex-1 py-1.5 px-2.5 rounded-lg border-2 transition-colors text-xs ${
                    selectedSize === size.id
                      ? "border-orange-500 bg-orange-50"
                      : "border-gray-200 bg-white"
                  }`}
                >
                  <span className={selectedSize === size.id ? "text-orange-600 font-medium" : "text-gray-700"}>
                    {ml(size.names)}
                  </span>
                  <span className="text-orange-500 ml-1 font-medium">¥{size.price}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Temperature (温度) */}
          {tempGroup && (
            <div>
              <h3 className="text-xs font-semibold text-gray-700 mb-1">温度</h3>
              <div className="flex gap-2">
                {tempGroup.options.map((opt: any) => (
                  <button
                    key={opt.id}
                    onClick={() => setSelectedTemp(ml(opt.names))}
                    className={`flex-1 py-1 px-2.5 rounded-lg border-2 transition-colors text-xs ${
                      selectedTemp === ml(opt.names)
                        ? "border-orange-500 bg-orange-50 text-orange-600 font-medium"
                        : "border-gray-200 bg-white text-gray-700"
                    }`}
                  >
                    {ml(opt.names)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Ice Level (冰量) */}
          {iceGroup && selectedTemp === "Cold" && (
            <div>
              <h3 className="text-xs font-semibold text-gray-700 mb-1">冰量</h3>
              <div className="flex gap-2 flex-wrap">
                {iceGroup.options.map((opt: any) => (
                  <button
                    key={opt.id}
                    onClick={() => setSelectedIce(ml(opt.names))}
                      className={`py-1 px-2 rounded-lg border-2 transition-colors text-xs ${
                      selectedIce === ml(opt.names)
                        ? "border-orange-500 bg-orange-50 text-orange-600 font-medium"
                        : "border-gray-200 bg-white text-gray-700"
                    }`}
                  >
                    {ml(opt.names)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Sugar Level (糖度) */}
          {sugarGroup && (
            <div>
              <h3 className="text-xs font-semibold text-gray-700 mb-1">糖度</h3>
              <div className="space-y-2">
                {/* First Row: Normal Sugar */}
                <div className="flex gap-2">
                  {sugarGroup.options
                    .filter((opt: any) => {
                      const name = ml(opt.names);
                      return name.includes("正常") || name.includes("Normal") || name.includes("Обычный");
                    })
                    .map((opt: any) => (
                      <button
                        key={opt.id}
                        onClick={() => setSelectedSugar(ml(opt.names))}
                        className={`flex-1 py-1 px-2 rounded-lg border-2 transition-colors text-xs ${
                          selectedSugar === ml(opt.names)
                            ? "border-orange-500 bg-orange-50 text-orange-600 font-medium"
                            : "border-gray-200 bg-white text-gray-700"
                        }`}
                      >
                        {ml(opt.names)}
                      </button>
                    ))}
                </div>
                {/* Second Row: Percentage Options (70%, 50%, 30%, 0%) */}
                <div className="flex gap-2">
                  {sugarGroup.options
                    .filter((opt: any) => {
                      const name = ml(opt.names);
                      return !name.includes("正常") && !name.includes("Normal") && !name.includes("Обычный");
                    })
                    .map((opt: any) => (
                      <button
                        key={opt.id}
                        onClick={() => setSelectedSugar(ml(opt.names))}
                        className={`flex-1 py-0.5 px-1.5 rounded-lg border-2 transition-colors text-[11px] ${
                          selectedSugar === ml(opt.names)
                            ? "border-orange-500 bg-orange-50 text-orange-600 font-medium"
                            : "border-gray-200 bg-white text-gray-700"
                        }`}
                      >
                        {ml(opt.names)}
                      </button>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* Toppings (小料) */}
          {toppingsGroup && (
            <div>
              <h3 className="text-xs font-semibold text-gray-700 mb-1">小料</h3>
              <div className="flex gap-2 flex-wrap">
                {toppingsGroup.options.map((opt: any) => {
                  const isNone = ml(opt.names) === "None" || ml(opt.names) === "无" || ml(opt.names) === "Без добавок";
                  const isSelected = isNone
                    ? selectedToppings.length === 0
                    : selectedToppings.includes(opt.id);

                  return (
                    <button
                      key={opt.id}
                      onClick={() => {
                        if (isNone) {
                          setSelectedToppings([]);
                        } else {
                          setSelectedToppings((prev) =>
                            prev.includes(opt.id)
                              ? prev.filter((id) => id !== opt.id)
                              : [...prev, opt.id]
                          );
                        }
                      }}
                      className={`py-1 px-2 rounded-lg border-2 transition-colors text-xs ${
                        isSelected
                          ? "border-orange-500 bg-orange-50 text-orange-600 font-medium"
                          : "border-gray-200 bg-white text-gray-700"
                      }`}
                    >
                      {ml(opt.names)}
                      {!isNone && parseFloat(opt.priceModifier) > 0 && (
                        <span className="text-orange-500 ml-0.5 text-[10px]">+¥{opt.priceModifier}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Bar: Price + Add to Cart / Quantity Controls */}
        <div className="px-3 py-3 bg-white border-t border-gray-100">
          <div className="flex items-center justify-between">
            {/* Left: Price - Shows real-time preview with 2 decimal places */}
            <div className="text-xl font-bold text-red-500">
            ¥{unitPriceDisplay}
          </div>

          {/* Live Receipt Breakdown */}
          {selectedSize && (
            <div className="absolute bottom-full left-0 right-0 mb-2 bg-white/95 backdrop-blur-sm rounded-lg border border-gray-200 p-2.5 text-xs space-y-0.5 shadow-lg">
              {/* Base Price */}
              <div className="flex justify-between text-gray-700">
                <span>基础价：</span>
                <span>¥{centsToYuan(yuanToCents(selectedSizeData?.price))}</span>
              </div>
              
              {/* Size Modifier */}
              {(() => {
                const sizePrice = parseFloat(selectedSizeData?.price || "0");
                const sizes = product?.sizes || [];
                const minPrice = sizes.length > 0 ? Math.min(...sizes.map((s: any) => parseFloat(s.price || "0"))) : sizePrice;
                const priceModifier = sizePrice - minPrice;
                if (priceModifier > 0) {
                  return (
                    <div className="flex justify-between text-gray-700">
                      <span>规格：</span>
                      <span>+¥{priceModifier.toFixed(2)} ({ml(selectedSizeData?.names)})</span>
                    </div>
                  );
                }
                return null;
              })()}
              
              {/* Toppings */}
              {selectedToppings.length > 0 && selectedToppings.map((toppingId) => {
                const topping = product?.toppings?.find((t: any) => t.id === toppingId);
                if (!topping) return null;
                const price = parseFloat(topping.priceModifier || "0");
                return (
                  <div key={toppingId} className="flex justify-between text-gray-700">
                    <span>加料：</span>
                    <span>+¥{price.toFixed(2)} ({ml(topping.names)})</span>
                  </div>
                );
              })}
              
              {/* Divider */}
              <div className="border-t border-gray-300 my-1"></div>
              
              {/* Total */}
              <div className="flex justify-between font-semibold text-gray-900">
                <span>合计：</span>
                <span>¥{unitPriceDisplay}</span>
              </div>
            </div>
          )}

          {/* Right: Dynamic Button */}
            <div>
              {cartQuantity === 0 ? (
                <Button
                  onClick={handleAddToCart}
                  disabled={!selectedSize}
                  className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 px-5 py-2 font-medium rounded-full text-sm h-auto"
                >
                  加入购物车
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleQuantityChange(cartQuantity - 1)}
                    className="w-8 h-8 rounded-full bg-yellow-400 hover:bg-yellow-500 flex items-center justify-center text-lg font-bold text-gray-900"
                  >
                    -
                  </button>
                  <span className="w-5 text-center font-medium text-sm">{cartQuantity}</span>
                  <button
                    onClick={() => handleQuantityChange(cartQuantity + 1)}
                    className="w-8 h-8 rounded-full bg-yellow-400 hover:bg-yellow-500 flex items-center justify-center text-lg font-bold text-gray-900"
                  >
                    +
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
      
      {/* Floating Close Button - Below Modal, Above Background Cart Bar */}
      {open && (
        <button
          onClick={onClose}
          className="fixed bottom-24 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-white/95 backdrop-blur-sm border border-gray-300 flex items-center justify-center hover:bg-white transition-all shadow-xl z-[60]"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>
      )}
    </Dialog>
  );
}
