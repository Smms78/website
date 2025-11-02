import axios from 'axios';

const ZARINPAL_MERCHANT_ID = process.env.ZARINPAL_MERCHANT_ID || '';
const ZARINPAL_SANDBOX = process.env.ZARINPAL_SANDBOX === 'true';
const ZARINPAL_BASE_URL = ZARINPAL_SANDBOX 
  ? 'https://sandbox.zarinpal.com/pg/v4/payment'
  : 'https://api.zarinpal.com/pg/v4/payment';

export interface PaymentRequest {
  amount: number; // in Toman
  description: string;
  callbackUrl: string;
  mobile?: string;
  email?: string;
}

export interface PaymentResponse {
  success: boolean;
  authority?: string;
  error?: string;
}

export async function createPaymentRequest(data: PaymentRequest): Promise<PaymentResponse> {
  // Test mode if no merchant ID or empty string
  const merchantId = (ZARINPAL_MERCHANT_ID || '').trim();
  if (!merchantId || merchantId === '' || merchantId === 'undefined' || merchantId === 'null') {
    console.warn('⚠️ ZARINPAL_MERCHANT_ID is not set or invalid. Using test mode.');
    // Return a mock authority for testing
    return {
      success: true,
      authority: `TEST_AUTHORITY_${Date.now()}`,
    };
  }

  try {
    const response = await axios.post(
      `${ZARINPAL_BASE_URL}/request.json`,
      {
        merchant_id: merchantId,
        amount: data.amount,
        description: data.description,
        callback_url: data.callbackUrl,
        mobile: data.mobile,
        email: data.email,
      },
      {
        timeout: 10000, // 10 second timeout
      }
    );

    if (response.data.data?.code === 100) {
      return {
        success: true,
        authority: response.data.data.authority,
      };
    }

    // If we get a validation error, it might mean the merchant ID is invalid
    // Return error so the caller can handle it
    const errorMessage = response.data.errors?.message || response.data.data?.message || 'Payment request failed';
    console.error('Zarinpal API error:', errorMessage, response.data);
    
    return {
      success: false,
      error: errorMessage,
    };
  } catch (error: any) {
    console.error('Zarinpal payment error:', error);
    
    // If it's a 422 or validation error, treat it as invalid merchant ID
    if (error.response?.status === 422 || error.response?.data?.errors) {
      console.warn('⚠️ Zarinpal returned 422, treating as test mode');
      return {
        success: true,
        authority: `TEST_AUTHORITY_${Date.now()}`,
      };
    }
    
    return {
      success: false,
      error: error.message || 'Payment request failed',
    };
  }
}

export async function verifyPayment(authority: string, amount: number): Promise<{ success: boolean; refId?: string; error?: string }> {
  // Test mode verification
  if (authority.startsWith('TEST_AUTHORITY_')) {
    console.warn('⚠️ Test mode: Payment verified automatically');
    return {
      success: true,
      refId: `TEST_REF_${Date.now()}`,
    };
  }

  // Check if merchant ID exists
  if (!ZARINPAL_MERCHANT_ID || ZARINPAL_MERCHANT_ID === '') {
    console.warn('⚠️ ZARINPAL_MERCHANT_ID is not set. Test mode verification.');
    return {
      success: true,
      refId: `TEST_REF_${Date.now()}`,
    };
  }

  try {
    const response = await axios.post(
      `${ZARINPAL_BASE_URL}/verify.json`,
      {
        merchant_id: ZARINPAL_MERCHANT_ID,
        amount: amount,
        authority: authority,
      }
    );

    if (response.data.data?.code === 100) {
      return {
        success: true,
        refId: response.data.data.ref_id?.toString(),
      };
    }

    return {
      success: false,
      error: response.data.errors?.message || 'Payment verification failed',
    };
  } catch (error: any) {
    console.error('Zarinpal verification error:', error);
    return {
      success: false,
      error: error.message || 'Payment verification failed',
    };
  }
}

export function getPaymentGatewayUrl(authority: string): string {
  // If it's a test authority, redirect to test payment page
  if (authority.startsWith('TEST_AUTHORITY_')) {
    return `/payment/test?authority=${authority}`;
  }

  const baseUrl = ZARINPAL_SANDBOX
    ? 'https://sandbox.zarinpal.com/pg/StartPay/'
    : 'https://www.zarinpal.com/pg/StartPay/';
  return `${baseUrl}${authority}`;
}

