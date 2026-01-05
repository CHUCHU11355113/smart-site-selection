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

export default function Order() {
  const { t, ml, language } = useLanguage();
  const [, setLocation] = useLocation();
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [modalPreviewPrice, setModalPreviewPrice] = useState(0);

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
  const cartTotal = cart?.reduce((sum, item) => {
    const price = parseFloat(item.size?.price || "0");
    return sum + price * item.quantity;
  }, 0) || 0;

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
          setModalPreviewPrice(0);
        }}
        onAddToCart={(data) => {
          addToCartMutation.mutate(data);
        }}
        onPriceChange={(price) => {
          setModalPreviewPrice(price);
        }}
      />

      {/* Floating Bottom Bar */}
      <FloatingBottomBar
        itemCount={cartItemCount}
        totalAmount={cartTotal + modalPreviewPrice}
        onClick={() => setDrawerOpen(true)}
      />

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
  const updateCartMutation = trpc.cart.update.useMutation({
    onSuccess: () => {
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
  const basePrice = selectedSizeData ? parseFloat(selectedSizeData.price) : 0;
  
  const toppingsPrice = selectedToppings.reduce((sum, toppingId) => {
    const topping = toppingsGroup?.options.find((opt: any) => opt.id === toppingId);
    return sum + (topping ? parseFloat(topping.priceModifier) : 0);
  }, 0);

  const unitPrice = basePrice + toppingsPrice;
  const totalPrice = unitPrice * (cartQuantity || 1);

  // Track initial price when modal opens or product changes
  useEffect(() => {
    if (product && open) {
      // Calculate initial total price for this product in cart
      const initialTotal = cartQuantity > 0 ? unitPrice * cartQuantity : 0;
      setInitialPrice(initialTotal);
    }
  }, [product, open]);

  // Notify parent component of price changes (MUST be before conditional return)
  useEffect(() => {
    if (onPriceChange && selectedSize && product) {
      // Calculate current total price
      const currentTotal = unitPrice * (cartQuantity || 1);
      // Report the delta: new price - initial price
      // This way cartTotal + modalPreviewPrice = correct real-time total
      const priceDelta = currentTotal - initialPrice;
      onPriceChange(priceDelta);
    }
  }, [unitPrice, cartQuantity, selectedSize, onPriceChange, product, initialPrice]);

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

    updateCartMutation.mutate({
      productId: product.id,
      sizeId: selectedSize,
      quantity: newQuantity,
      selectedSpecs: cartItem.selectedSpecs,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-[92%] max-w-md h-[65vh] overflow-hidden p-0 rounded-3xl shadow-2xl">
        <DialogHeader className="px-6 pt-6 pb-3">
          <DialogTitle>
            {ml(product.names)}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 px-6">
          {/* Product Image */}
          <img
            src={product.imageUrl || "https://via.placeholder.com/300"}
            alt={ml(product.names)}
            className="w-full h-48 object-cover rounded-xl"
          />

          {/* Cup Size */}
          <div>
            <h3 className="font-semibold text-lg mb-3">{t("productModal.cupSize")}</h3>
            <div className="flex gap-3">
              {product.sizes?.map((size: any) => (
                <button
                  key={size.id}
                  onClick={() => setSelectedSize(size.id)}
                  className={`flex-1 py-3 px-4 rounded-lg border-2 transition-colors ${
                    selectedSize === size.id
                      ? "border-orange-500 bg-orange-50 text-orange-600 font-medium"
                      : "border-gray-200 text-gray-700 bg-gray-50"
                  }`}
                >
                  <div className="text-sm">{ml(size.names)}</div>
                  <div className="text-red-500 font-semibold">¥{size.price}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Temperature */}
          {tempGroup && (
            <div>
              <h3 className="font-semibold text-lg mb-3">{t("productModal.temperature")}</h3>
              <div className="flex gap-3">
                {tempGroup.options.map((opt: any) => (
                  <button
                    key={opt.id}
                    onClick={() => setSelectedTemp(ml(opt.names))}
                    className={`flex-1 py-3 px-4 rounded-lg border-2 transition-colors ${
                      selectedTemp === ml(opt.names)
                        ? "border-orange-500 bg-orange-50 text-orange-600 font-medium"
                        : "border-gray-200 text-gray-700 bg-gray-50"
                    }`}
                  >
                    {ml(opt.names)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Ice Level (only if Cold) */}
          {iceGroup && selectedTemp === "Cold" && (
            <div>
              <h3 className="font-semibold text-lg mb-3">{t("productModal.iceLevel")}</h3>
              <div className="grid grid-cols-3 gap-3">
                {iceGroup.options.map((opt: any) => (
                  <button
                    key={opt.id}
                    onClick={() => setSelectedIce(ml(opt.names))}
                    className={`py-3 px-4 rounded-lg border-2 transition-colors text-sm ${
                      selectedIce === ml(opt.names)
                        ? "border-orange-500 bg-orange-50 text-orange-600 font-medium"
                        : "border-gray-200 text-gray-700 bg-gray-50"
                    }`}
                  >
                    {ml(opt.names)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Sugar Level */}
          {sugarGroup && (
            <div>
              <h3 className="font-semibold text-lg mb-3">{t("productModal.sugarLevel")}</h3>
              <div className="grid grid-cols-3 gap-3">
                {sugarGroup.options.map((opt: any) => (
                  <button
                    key={opt.id}
                    onClick={() => setSelectedSugar(ml(opt.names))}
                    className={`py-3 px-4 rounded-lg border-2 transition-colors text-sm ${
                      selectedSugar === ml(opt.names)
                        ? "border-orange-500 bg-orange-50 text-orange-600 font-medium"
                        : "border-gray-200 text-gray-700 bg-gray-50"
                    }`}
                  >
                    {ml(opt.names)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Toppings */}
          {toppingsGroup && (
            <div>
              <h3 className="font-semibold text-lg mb-3">{t("productModal.toppings")}</h3>
              <div className="grid grid-cols-2 gap-3">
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
                      className={`py-3 px-4 rounded-lg border-2 transition-colors text-sm ${
                        isSelected
                          ? "border-orange-500 bg-orange-50 text-orange-600 font-medium"
                          : "border-gray-200 text-gray-700 bg-gray-50"
                      }`}
                    >
                      {ml(opt.names)}
                      {!isNone && parseFloat(opt.priceModifier) > 0 && (
                        <span className="text-red-500 ml-1">+¥{opt.priceModifier}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Selected Specs Summary */}
          {selectedSize && selectedSizeData && (
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-sm text-gray-600">
                <span className="font-medium">已选规格：</span>
                {ml(selectedSizeData.names)}
                {selectedTemp && `, ${selectedTemp}`}
                {selectedIce && `, ${selectedIce}`}
                {selectedSugar && `, ${selectedSugar}`}
              </p>
            </div>
          )}

          {/* Spacer for bottom bar */}
          <div className="h-20"></div>
        </div>

        {/* Fixed Bottom Bar with Transparent Background */}
        <div className="absolute bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Left: Price */}
            <div className="text-2xl font-bold text-red-500">
              ¥{totalPrice.toFixed(0)}
            </div>

            {/* Right: Dynamic Button */}
            <div>
              {cartQuantity === 0 ? (
                /* Add to Cart Button */
                <Button
                  onClick={handleAddToCart}
                  disabled={!selectedSize}
                  className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 px-6 py-2 font-medium"
                >
                  {t("productModal.addToCart")}
                </Button>
              ) : (
                /* Quantity Controls */
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleQuantityChange(cartQuantity - 1)}
                    className="w-9 h-9 rounded-full bg-yellow-400 hover:bg-yellow-500 flex items-center justify-center text-xl font-bold text-gray-900"
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-medium text-lg">{cartQuantity}</span>
                  <button
                    onClick={() => handleQuantityChange(cartQuantity + 1)}
                    className="w-9 h-9 rounded-full bg-yellow-400 hover:bg-yellow-500 flex items-center justify-center text-xl font-bold text-gray-900"
                  >
                    +
                  </button>
                </div>
              )}
            </div>
          </div>


        </div>
      </DialogContent>
      
      {/* Floating Close Button (outside modal, in gap between modal and cart bar) */}
      {open && (
        <button
          onClick={onClose}
          className="fixed bottom-24 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-white/90 backdrop-blur-sm border-2 border-gray-300 flex items-center justify-center hover:bg-white transition-all shadow-2xl z-50"
        >
          <X className="w-6 h-6 text-gray-600" />
        </button>
      )}
    </Dialog>
  );
}
