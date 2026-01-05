import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import BottomNav from "@/components/BottomNav";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useLocation } from "wouter";

export default function Home() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="flex items-center justify-between h-14 px-4">
          <h1 className="text-lg font-semibold">{t("home.title")}</h1>
          <LanguageSwitcher />
        </div>
      </header>

      <div className="p-4 space-y-4">
        {/* Top Promotion Card */}
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-r from-pink-400 to-pink-600 p-6 text-white">
            <h2 className="text-xl font-bold mb-2">{t("home.promotions")}</h2>
            <p className="text-sm opacity-90">Limited time offer: Buy 1 Get 1 Free!</p>
            <Button
              variant="outline"
              className="mt-4 bg-white text-pink-500 hover:bg-gray-50"
              onClick={() => setLocation("/order")}
            >
              Order Now
            </Button>
          </div>
        </Card>

        {/* Brand Hero Image */}
        <Card className="overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1525385133512-2f3bdd039054?w=800"
            alt="Brand Hero"
            className="w-full h-64 object-cover"
          />
          <div className="p-4">
            <h3 className="font-semibold text-lg mb-2">Premium Milk Tea</h3>
            <p className="text-sm text-gray-600">
              Experience the finest selection of handcrafted bubble tea
            </p>
            <Button
              className="w-full mt-4 bg-pink-500 hover:bg-pink-600"
              onClick={() => setLocation("/order")}
            >
              Explore Menu
            </Button>
          </div>
        </Card>

        {/* New Products Card */}
        <Card className="p-4">
          <h3 className="font-semibold mb-3">{t("home.newProducts")}</h3>
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="rounded-xl overflow-hidden bg-gray-100">
                <img
                  src={`https://images.unsplash.com/photo-${
                    i === 1
                      ? "1525385133512-2f3bdd039054"
                      : i === 2
                      ? "1556679343-c7306c1976bc"
                      : i === 3
                      ? "1546173159-315724a31696"
                      : "1461023058943-07fcbe16d735"
                  }?w=200`}
                  alt={`Product ${i}`}
                  className="w-full h-24 object-cover"
                />
                <div className="p-2">
                  <p className="text-sm font-medium truncate">New Product {i}</p>
                  <p className="text-xs text-gray-500">¥28</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <BottomNav />
    </div>
  );
}
