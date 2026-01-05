/**
 * Mock Payment Gateway Adapter
 * Simulates pre-authorization (hold), capture, and void operations
 */

export interface PaymentAuthResponse {
  success: boolean;
  transactionId?: string;
  error?: string;
}

export interface PaymentCaptureResponse {
  success: boolean;
  error?: string;
}

export async function authorizePayment(
  amount: number,
  userId: number
): Promise<PaymentAuthResponse> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  // Mock: 95% success rate
  const success = Math.random() > 0.05;

  if (success) {
    const transactionId = `TXN_${Date.now()}_${userId}_${Math.random().toString(36).substring(7)}`;
    return {
      success: true,
      transactionId,
    };
  } else {
    return {
      success: false,
      error: "Insufficient funds or card declined",
    };
  }
}

export async function capturePayment(transactionId: string): Promise<PaymentCaptureResponse> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 300));

  // Mock: Always succeed for capture
  return {
    success: true,
  };
}

export async function voidPayment(transactionId: string): Promise<PaymentCaptureResponse> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 300));

  // Mock: Always succeed for void
  return {
    success: true,
  };
}

/**
 * Mock IIKO API Adapter
 * Simulates order submission to IIKO POS system
 */

export interface IIKOOrderRequest {
  orderId: number;
  prefixId: string;
  dailySequenceId: string;
  items: Array<{
    productName: string;
    quantity: number;
    price: number;
    specifications: Record<string, any>;
  }>;
  totalAmount: number;
  deliveryMethod: "pickup" | "delivery";
}

export interface IIKOOrderResponse {
  success: boolean;
  iikoOrderId?: string;
  error?: string;
}

export async function submitOrderToIIKO(request: IIKOOrderRequest): Promise<IIKOOrderResponse> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 800));

  // Mock: 90% success rate (simulate occasional POS failures)
  const success = Math.random() > 0.1;

  if (success) {
    const iikoOrderId = `IIKO_${request.prefixId}${request.dailySequenceId}_${Date.now()}`;
    console.log(`[IIKO] Order submitted successfully: ${iikoOrderId}`);
    return {
      success: true,
      iikoOrderId,
    };
  } else {
    console.error(`[IIKO] Order submission failed for ${request.prefixId}${request.dailySequenceId}`);
    return {
      success: false,
      error: "IIKO POS system temporarily unavailable",
    };
  }
}
