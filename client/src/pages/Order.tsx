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
            <h3 className="font-medium mb-2">{t("productModal.cupSize")}</h3>
            <div className="flex gap-2">
              {product.sizes?.map((size: any) => (
                <button
                  key={size.id}
                  onClick={() => setSelectedSize(size.id)}
                  className={`flex-1 py-2 px-4 rounded-full border transition-colors ${
                    selectedSize === size.id
                      ? "bg-pink-500 text-white border-pink-500"
                      : "border-gray-300 text-gray-700"
                  }`}
                >
                  {ml(size.names)} ¥{size.price}
                </button>
              ))}
            </div>
          </div>

          {/* Temperature */}
          {tempGroup && (
            <div>
              <h3 className="font-medium mb-2">{t("productModal.temperature")}</h3>
              <div className="flex gap-2">
                {tempGroup.options.map((opt: any) => (
                  <button
                    key={opt.id}
                    onClick={() => setSelectedTemp(ml(opt.names))}
                    className={`flex-1 py-2 px-4 rounded-full border transition-colors ${
                      selectedTemp === ml(opt.names)
                        ? "bg-pink-500 text-white border-pink-500"
                        : "border-gray-300 text-gray-700"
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
              <h3 className="font-medium mb-2">{t("productModal.iceLevel")}</h3>
              <div className="flex gap-2">
                {iceGroup.options.map((opt: any) => (
                  <button
                    key={opt.id}
                    onClick={() => setSelectedIce(ml(opt.names))}
                    className={`flex-1 py-2 px-4 rounded-full border transition-colors text-sm ${
                      selectedIce === ml(opt.names)
                        ? "bg-pink-500 text-white border-pink-500"
                        : "border-gray-300 text-gray-700"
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
              <h3 className="font-medium mb-2">{t("productModal.sugarLevel")}</h3>
              <div className="flex gap-2 flex-wrap">
                {sugarGroup.options.map((opt: any) => (
                  <button
                    key={opt.id}
                    onClick={() => setSelectedSugar(ml(opt.names))}
                    className={`py-2 px-4 rounded-full border transition-colors text-sm ${
                      selectedSugar === ml(opt.names)
                        ? "bg-pink-500 text-white border-pink-500"
                        : "border-gray-300 text-gray-700"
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
              <h3 className="font-medium mb-2">{t("productModal.toppings")}</h3>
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
                      className={`py-2 px-4 rounded-full border transition-colors text-sm ${
                        isSelected
                          ? "bg-pink-500 text-white border-pink-500"
                          : "border-gray-300 text-gray-700"
                      }`}
                    >
                      {ml(opt.names)}
                      {!isNone && parseFloat(opt.priceModifier) > 0 && ` +¥${opt.priceModifier}`}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="flex items-center justify-between">
            <h3 className="font-medium">{t("productModal.quantity")}</h3>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center"
              >
                -
              </button>
              <span className="w-8 text-center">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center"
              >
                +
              </button>
            </div>
          </div>

          {/* Add to Cart Button */}
          <Button
            onClick={handleAddToCart}
            disabled={!selectedSize}
            className="w-full bg-pink-500 hover:bg-pink-600 text-white"
          >
            {t("productModal.addToCart")} - ¥{totalPrice.toFixed(2)}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
