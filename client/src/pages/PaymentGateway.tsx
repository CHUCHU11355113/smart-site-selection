import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, CheckCircle2, XCircle, CreditCard } from "lucide-react";

export default function PaymentGateway() {
  const { orderId } = useParams<{ orderId: string }>();
  const [, setLocation] = useLocation();
  const [processing, setProcessing] = useState(false);

  const { data: order, isLoading } = trpc.orders.getById.useQuery(
    { id: parseInt(orderId!) },
    { enabled: !!orderId }
  );

  const updateOrderMutation = trpc.orders.updateStatus.useMutation();

  useEffect(() => {
    // Simulate loading payment gateway
    if (order) {
      console.log("Payment gateway loaded for order:", order.id);
    }
  }, [order]);

  const handlePaymentSuccess = async () => {
    setProcessing(true);
    try {
      await updateOrderMutation.mutateAsync({
        id: parseInt(orderId!),
        status: "CAPTURED",
      });
      
      // Simulate payment processing delay
      setTimeout(() => {
        setLocation(`/orders/${orderId}`);
      }, 1500);
    } catch (error) {
      console.error("Payment success error:", error);
      setProcessing(false);
    }
  };

  const handlePaymentFailure = async () => {
    setProcessing(true);
    try {
      await updateOrderMutation.mutateAsync({
        id: parseInt(orderId!),
        status: "FAILED",
      });
      
      // Show error and redirect back
      setTimeout(() => {
        alert("支付失败，请重试");
        setLocation("/order");
      }, 1500);
    } catch (error) {
      console.error("Payment failure error:", error);
      setProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">订单不存在</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 px-4">
      <div className="max-w-md mx-auto">
        {/* Payment Gateway Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">
            <CreditCard className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Tinkoff 支付网关
          </h1>
          <p className="text-gray-600">安全支付环境</p>
        </div>

        {/* Order Summary Card */}
        <Card className="p-6 mb-6 shadow-lg">
          <h2 className="text-lg font-semibold mb-4 text-gray-900">订单信息</h2>
          
          <div className="space-y-3 mb-6">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">订单号</span>
              <span className="font-medium text-gray-900">{order.id}</span>
            </div>
            
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">商户名称</span>
              <span className="font-medium text-gray-900">奶茶平台</span>
            </div>
            
            {parseFloat(order.discountAmount) > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">优惠金额</span>
                <span className="font-medium text-green-600">
                  -¥{parseFloat(order.discountAmount).toFixed(2)}
                </span>
              </div>
            )}
            
            {order.pointsUsed > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">积分抵扣</span>
                <span className="font-medium text-green-600">
                  -{order.pointsUsed} 积分
                </span>
              </div>
            )}
            
            <div className="pt-3 border-t border-gray-200">
              <div className="flex justify-between items-center">
                <span className="text-gray-900 font-semibold">应付金额</span>
                <span className="text-2xl font-bold text-blue-600">
                  ¥{parseFloat(order.totalAmount).toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Mock Payment Methods */}
          <div className="mb-6">
            <p className="text-sm text-gray-600 mb-3">支付方式</p>
            <div className="flex gap-3">
              <div className="flex-1 p-3 border-2 border-blue-600 rounded-lg bg-blue-50">
                <p className="text-sm font-medium text-blue-900">Tinkoff Card</p>
                <p className="text-xs text-blue-700">**** 1234</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              onClick={handlePaymentSuccess}
              disabled={processing}
              className="w-full bg-green-600 hover:bg-green-700 text-white h-12 text-lg font-semibold"
            >
              {processing ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  处理中...
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-2 h-5 w-5" />
                  支付成功 (模拟)
                </>
              )}
            </Button>

            <Button
              onClick={handlePaymentFailure}
              disabled={processing}
              variant="destructive"
              className="w-full h-12 text-lg font-semibold"
            >
              {processing ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  处理中...
                </>
              ) : (
                <>
                  <XCircle className="mr-2 h-5 w-5" />
                  支付失败 (模拟)
                </>
              )}
            </Button>
          </div>
        </Card>

        {/* Security Notice */}
        <div className="text-center text-xs text-gray-500">
          <p>🔒 本页面为模拟支付网关演示</p>
          <p className="mt-1">实际生产环境将接入真实支付API</p>
        </div>
      </div>
    </div>
  );
}
