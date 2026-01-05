import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CheckCircle2, Clock, XCircle } from "lucide-react";

export default function OrderDetail() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const orderId = parseInt(params.id || "0");

  const { data: order, isLoading } = trpc.orders.getById.useQuery({ id: orderId });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">加载中...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 text-center">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">订单不存在</h2>
          <Button onClick={() => setLocation("/order")}>返回点单</Button>
        </Card>
      </div>
    );
  }

  const statusConfig = {
    PENDING: { icon: Clock, color: "text-yellow-600", bg: "bg-yellow-50", text: "待支付" },
    AUTHORIZED: { icon: Clock, color: "text-blue-600", bg: "bg-blue-50", text: "已授权" },
    CAPTURED: { icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50", text: "支付成功" },
    VOIDED: { icon: XCircle, color: "text-gray-600", bg: "bg-gray-50", text: "已取消" },
    FAILED: { icon: XCircle, color: "text-red-600", bg: "bg-red-50", text: "支付失败" },
  };

  const status = statusConfig[order.status as keyof typeof statusConfig] || statusConfig.PENDING;
  const StatusIcon = status.icon;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white border-b px-4 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">订单详情</h1>
          <Button variant="ghost" onClick={() => setLocation("/order")}>
            返回
          </Button>
        </div>
      </div>

      {/* Success Banner */}
      {order.status === "CAPTURED" && (
        <div className={`${status.bg} p-6 text-center`}>
          <StatusIcon className={`w-16 h-16 ${status.color} mx-auto mb-3`} />
          <h2 className="text-2xl font-bold mb-2">{status.text}！</h2>
          <p className="text-gray-600">请凭取餐码到店取餐</p>
        </div>
      )}

      <div className="p-4 space-y-4">
        {/* Pickup Code */}
        {order.pickupCode && (
          <Card className="p-6 text-center bg-gradient-to-br from-orange-50 to-yellow-50">
            <p className="text-sm text-gray-600 mb-2">取餐码</p>
            <p className="text-6xl font-bold text-orange-600 tracking-wider mb-2">
              {order.pickupCode}
            </p>
            <p className="text-xs text-gray-500">请向店员出示此取餐码</p>
          </Card>
        )}

        {/* Order Info */}
        <Card className="p-4">
          <h3 className="font-bold mb-3">订单信息</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">订单号</span>
              <span className="font-mono">{order.prefixId}{order.dailySequenceId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">订单状态</span>
              <span className={`font-semibold ${status.color}`}>{status.text}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">配送方式</span>
              <span>{order.deliveryMethod === "pickup" ? "自取" : "外卖"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">下单时间</span>
              <span>{new Date(order.createdAt).toLocaleString("zh-CN")}</span>
            </div>
          </div>
        </Card>

        {/* Price Breakdown */}
        <Card className="p-4">
          <h3 className="font-bold mb-3">费用明细</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">商品小计</span>
              <span>¥{(parseFloat(order.totalAmount) + parseFloat(order.discountAmount || "0") - parseFloat(order.deliveryFee || "0")).toFixed(2)}</span>
            </div>
            {parseFloat(order.deliveryFee || "0") > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-600">配送费</span>
                <span>¥{parseFloat(order.deliveryFee).toFixed(2)}</span>
              </div>
            )}
            {parseFloat(order.discountAmount || "0") > 0 && (
              <div className="flex justify-between text-green-600">
                <span>优惠券抵扣</span>
                <span>-¥{parseFloat(order.discountAmount).toFixed(2)}</span>
              </div>
            )}
            {order.pointsUsed > 0 && (
              <div className="flex justify-between text-orange-600">
                <span>积分抵扣 ({order.pointsUsed}分)</span>
                <span>-¥{order.pointsUsed.toFixed(2)}</span>
              </div>
            )}
            <div className="border-t pt-2 flex justify-between font-bold text-lg">
              <span>实付金额</span>
              <span className="text-orange-600">¥{parseFloat(order.totalAmount).toFixed(2)}</span>
            </div>
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="space-y-2">
          {order.status === "PENDING" && (
            <Button className="w-full bg-orange-500 hover:bg-orange-600 text-white">
              继续支付
            </Button>
          )}
          <Button 
            variant="outline" 
            className="w-full"
            onClick={() => setLocation("/order")}
          >
            再来一单
          </Button>
        </div>
      </div>
    </div>
  );
}
