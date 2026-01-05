import BottomNav from "@/components/BottomNav";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { format } from "date-fns";

export default function Orders() {
  const { t } = useLanguage();
  const { data: orders, isLoading } = trpc.orders.list.useQuery();

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="flex items-center justify-between h-14 px-4">
          <h1 className="text-lg font-semibold">{t("ordersPage.title")}</h1>
        </div>
      </header>

      <div className="p-4 space-y-3">
        {isLoading && <p className="text-center text-gray-500">{t("common.loading")}</p>}
        
        {orders?.length === 0 && (
          <p className="text-center text-gray-500 mt-20">No orders yet</p>
        )}

        {orders?.map((order) => (
          <Card key={order.id} className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium">
                {t("ordersPage.pickupCode")}: {order.prefixId}{order.dailySequenceId}
              </span>
              <span
                className={`text-sm px-3 py-1 rounded-full ${
                  order.status === "CAPTURED"
                    ? "bg-green-100 text-green-700"
                    : order.status === "FAILED" || order.status === "VOIDED"
                    ? "bg-red-100 text-red-700"
                    : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {t(`ordersPage.status.${order.status}`)}
              </span>
            </div>
            
            <div className="text-sm text-gray-600 space-y-1">
              <p>
                {t("ordersPage.orderTime")}: {format(new Date(order.createdAt), "yyyy-MM-dd HH:mm")}
              </p>
              <p className="font-medium text-lg text-gray-900">¥{order.totalAmount}</p>
            </div>
          </Card>
        ))}
      </div>

      <BottomNav />
    </div>
  );
}
