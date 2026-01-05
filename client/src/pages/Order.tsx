import { useState } from "react";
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

  const { data: categories } = trpc.categories.list.useQuery();
  const { data: products } = trpc.products.list.useQuery();
  const { data: cart } = trpc.cart.get.useQuery();
  
  const addToCartMutation = trpc.cart.add.useMutation({
    onSuccess: () => {
      utils.cart.get.invalidate();
      setModalOpen(false);
      setSelectedProduct(null);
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
        }}
        onAddToCart={(data) => {
          addToCartMutation.mutate(data);
        }}
      />

      {/* Floating Bottom Bar */}
      <FloatingBottomBar
        itemCount={cartItemCount}
        totalAmount={cartTotal}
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
}: {
  product: any;
  open: boolean;
  onClose: () => void;
  onAddToCart: (data: any) => void;
}) {
  const { t, ml } = useLanguage();
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [selectedTemp, setSelectedTemp] = useState<string>("Cold");
  const [selectedIce, setSelectedIce] = useState<string>("");
  const [selectedSugar, setSelectedSugar] = useState<string>("");
  const [selectedToppings, setSelectedToppings] = useState<number[]>([]);
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const tempGroup = product.specifications?.find((g: any) => ml(g.names) === "Temperature" || g.names.en === "Temperature");
  const iceGroup = product.specifications?.find((g: any) => ml(g.names) === "Ice Level" || g.names.en === "Ice Level");
  const sugarGroup = product.specifications?.find((g: any) => ml(g.names) === "Sugar Level" || g.names.en === "Sugar Level");
  const toppingsGroup = product.specifications?.find((g: any) => ml(g.names) === "Toppings" || g.names.en === "Toppings");

  const selectedSizeData = product.sizes?.find((s: any) => s.id === selectedSize);
  const basePrice = selectedSizeData ? parseFloat(selectedSizeData.price) : 0;
  
  const toppingsPrice = selectedToppings.reduce((sum, toppingId) => {
    const topping = toppingsGroup?.options.find((opt: any) => opt.id === toppingId);
    return sum + (topping ? parseFloat(topping.priceModifier) : 0);
  }, 0);

  const totalPrice = (basePrice + toppingsPrice) * quantity;

  const handleAddToCart = () => {
    if (!selectedSize) return;

    onAddToCart({
      productId: product.id,
      sizeId: selectedSize,
      quantity,
      selectedSpecs: {
        temperature: selectedTemp,
        ice: selectedIce,
        sugar: selectedSugar,
        toppings: selectedToppings,
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            {ml(product.names)}
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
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
          {selectedSize && (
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

          {/* Bottom Bar: Price + Quantity */}
          <div className="flex items-center justify-between pt-2">
            <div className="text-2xl font-bold text-red-500">
              ¥{totalPrice.toFixed(0)}
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 rounded-full bg-yellow-400 hover:bg-yellow-500 flex items-center justify-center text-xl font-bold"
              >
                -
              </button>
              <span className="w-8 text-center font-medium">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="w-10 h-10 rounded-full bg-yellow-400 hover:bg-yellow-500 flex items-center justify-center text-xl font-bold"
              >
                +
              </button>
            </div>
          </div>

          {/* Add to Cart Button */}
          <Button
            onClick={handleAddToCart}
            disabled={!selectedSize}
            className="w-full bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white py-3 text-base font-medium"
          >
            {t("productModal.addToCart")} - ¥{totalPrice.toFixed(2)}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
