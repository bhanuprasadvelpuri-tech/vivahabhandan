import axios from 'axios';
import * as WebBrowser from 'expo-web-browser';
import { CASHFREE_CONFIG } from '../../config/cashfreeConfig';

// Types
export interface CreateOrderRequest {
  order_amount: number;
  order_currency: string;
  order_id: string;
  customer_details: {
    customer_id: string;
    customer_name: string;
    customer_email: string;
    customer_phone: string;
  };
}

export interface CreateOrderResponse {
  order_id: string;
  order_token: string;
  order_amount: number;
  order_currency: string;
  payment_session_id?: string;
}

export interface PaymentSessionResponse {
  payment_session_id: string;
  order_token: string;
  payment_url: string;
}

export interface PaymentStatus {
  order_id: string;
  order_amount: number;
  order_status: 'PAID' | 'ACTIVE' | 'EXPIRED';
  payment_status: 'SUCCESS' | 'FAILED' | 'PENDING';
  payment_message: string;
}

/**
 * Cashfree Payment Service
 * Handles order creation, payment session generation, and payment processing
 */
class CashfreeService {
  private baseURL: string;
  private appId: string;
  private secretKey: string;

  constructor() {
    this.baseURL = CASHFREE_CONFIG.BASE_URL;
    this.appId = CASHFREE_CONFIG.APP_ID;
    this.secretKey = CASHFREE_CONFIG.SECRET_KEY;

    // Validate credentials
    if (!this.appId || this.appId === 'YOUR_TEST_APP_ID_HERE') {
      console.warn('⚠️ Cashfree APP_ID not configured. Please update config/cashfreeConfig.ts');
    }
    if (!this.secretKey || this.secretKey === 'YOUR_TEST_SECRET_KEY_HERE') {
      console.warn('⚠️ Cashfree SECRET_KEY not configured. Please update config/cashfreeConfig.ts');
    }
  }

  /**
   * Generate unique order ID
   */
  private generateOrderId(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    return `ORDER_${timestamp}_${random}`;
  }

  /**
   * Get authorization headers for Cashfree API
   */
  private getHeaders() {
    return {
      'Content-Type': 'application/json',
      'x-api-version': '2022-09-01',
      'x-client-id': this.appId,
      'x-client-secret': this.secretKey,
    };
  }

  /**
   * Create a new order in Cashfree
   * @param amount - Order amount in INR
   * @param customerDetails - Optional customer details
   * @returns Order details with order_id and order_token
   */
  async createOrder(
    amount: number,
    customerDetails?: {
      customer_id?: string;
      customer_name?: string;
      customer_email?: string;
      customer_phone?: string;
    }
  ): Promise<CreateOrderResponse> {
    try {
      const orderId = this.generateOrderId();

      const orderData: CreateOrderRequest = {
        order_amount: amount,
        order_currency: 'INR',
        order_id: orderId,
        customer_details: {
          customer_id: customerDetails?.customer_id || `CUST_${Date.now()}`,
          customer_name: customerDetails?.customer_name || 'Test User',
          customer_email: customerDetails?.customer_email || 'test@example.com',
          customer_phone: customerDetails?.customer_phone || '9999999999',
        },
      };

      const response = await axios.post<CreateOrderResponse>(
        CASHFREE_CONFIG.ORDER_URL,
        orderData,
        {
          headers: this.getHeaders(),
        }
      );

      if (response.data && response.data.order_id) {
        console.log('✅ Order created successfully:', response.data.order_id);
        return response.data;
      } else {
        throw new Error('Invalid response from Cashfree API');
      }
    } catch (error: any) {
      console.error('❌ Error creating order:', error.response?.data || error.message);
      throw new Error(
        error.response?.data?.message || 
        error.message || 
        'Failed to create order. Please check your credentials.'
      );
    }
  }

  /**
   * Generate payment session/token for an order
   * @param orderId - Order ID from createOrder
   * @returns Payment session with payment URL
   */
  async generatePaymentSession(orderId: string): Promise<PaymentSessionResponse> {
    try {
      const url = CASHFREE_CONFIG.PAYMENT_SESSION_URL.replace('{order_id}', orderId);

      const response = await axios.post<PaymentSessionResponse>(
        url,
        {},
        {
          headers: this.getHeaders(),
        }
      );

      if (response.data && response.data.payment_session_id) {
        console.log('✅ Payment session created:', response.data.payment_session_id);
        return response.data;
      } else {
        throw new Error('Invalid payment session response');
      }
    } catch (error: any) {
      console.error('❌ Error generating payment session:', error.response?.data || error.message);
      throw new Error(
        error.response?.data?.message || 
        error.message || 
        'Failed to generate payment session'
      );
    }
  }

  /**
   * Start payment process - Opens Cashfree payment page in browser
   * @param orderId - Order ID
   * @param paymentToken - Payment token from generatePaymentSession
   * @returns Payment result
   */
  async startPayment(orderId: string, paymentToken: string): Promise<PaymentStatus> {
    try {
      // Construct payment URL
      const paymentUrl = `https://sandbox.cashfree.com/pg/orders/${orderId}/payments?payment_session_id=${paymentToken}`;

      console.log('🌐 Opening payment page:', paymentUrl);

      // Open payment page in browser
      const result = await WebBrowser.openBrowserAsync(paymentUrl, {
        showTitle: true,
        enableBarCollapsing: false,
        showInRecents: true,
      });

      // Note: In a real implementation, you would:
      // 1. Set up a deep link/webhook to handle payment callback
      // 2. Poll the payment status API to check if payment is complete
      // 3. For now, we'll return a pending status and let the user check manually

      return {
        order_id: orderId,
        order_amount: 0, // Will be updated after payment verification
        order_status: 'ACTIVE',
        payment_status: 'PENDING',
        payment_message: 'Payment page opened. Please complete the payment.',
      };
    } catch (error: any) {
      console.error('❌ Error starting payment:', error.message);
      throw new Error('Failed to open payment page');
    }
  }

  /**
   * Check payment status
   * @param orderId - Order ID to check
   * @returns Payment status
   */
  async checkPaymentStatus(orderId: string): Promise<PaymentStatus> {
    try {
      const url = `${CASHFREE_CONFIG.BASE_URL}/orders/${orderId}`;

      const response = await axios.get(url, {
        headers: this.getHeaders(),
      });

      const orderData = response.data;

      return {
        order_id: orderData.order_id || orderId,
        order_amount: orderData.order_amount || 0,
        order_status: orderData.order_status || 'ACTIVE',
        payment_status: orderData.payment_status === 'SUCCESS' ? 'SUCCESS' : 
                       orderData.payment_status === 'FAILED' ? 'FAILED' : 'PENDING',
        payment_message: orderData.payment_message || 'Payment status checked',
      };
    } catch (error: any) {
      console.error('❌ Error checking payment status:', error.response?.data || error.message);
      throw new Error('Failed to check payment status');
    }
  }

  /**
   * Complete payment flow: Create order → Generate session → Start payment
   * @param amount - Payment amount
   * @param customerDetails - Optional customer details
   * @returns Payment result
   */
  async processPayment(
    amount: number,
    customerDetails?: {
      customer_id?: string;
      customer_name?: string;
      customer_email?: string;
      customer_phone?: string;
    }
  ): Promise<{ orderId: string; paymentUrl: string; status: string }> {
    try {
      // Step 1: Create order
      const order = await this.createOrder(amount, customerDetails);

      // Step 2: Generate payment session
      const paymentSession = await this.generatePaymentSession(order.order_id);

      // Step 3: Start payment
      const paymentUrl = `https://sandbox.cashfree.com/pg/orders/${order.order_id}/payments?payment_session_id=${paymentSession.payment_session_id}`;

      return {
        orderId: order.order_id,
        paymentUrl: paymentUrl,
        status: 'READY',
      };
    } catch (error: any) {
      console.error('❌ Payment processing error:', error.message);
      throw error;
    }
  }
}

// Export singleton instance
export const cashfreeService = new CashfreeService();

// Export convenience functions
export const createOrder = (amount: number, customerDetails?: any) =>
  cashfreeService.createOrder(amount, customerDetails);

export const generateToken = (orderId: string) =>
  cashfreeService.generatePaymentSession(orderId);

export const startPayment = (orderId: string, paymentToken: string) =>
  cashfreeService.startPayment(orderId, paymentToken);

export const checkPaymentStatus = (orderId: string) =>
  cashfreeService.checkPaymentStatus(orderId);

export const processPayment = (amount: number, customerDetails?: any) =>
  cashfreeService.processPayment(amount, customerDetails);

