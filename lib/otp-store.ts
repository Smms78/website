// OTP Store utility functions
// استفاده از global variable برای حفظ state بین درخواست‌ها
declare global {
  var otpStore: Map<string, { code: string; expiresAt: number }> | undefined;
}

// اگر otpStore وجود ندارد، آن را ایجاد کن (برای اولین بار یا بعد از hot reload)
function getOtpStore(): Map<string, { code: string; expiresAt: number }> {
  if (!global.otpStore) {
    global.otpStore = new Map<string, { code: string; expiresAt: number }>();
  }
  return global.otpStore;
}

export function getStoredOTP(phone: string): { code: string; expiresAt: number } | null {
  const store = getOtpStore();
  
  const stored = store.get(phone);
  
  console.log('🔍 getStoredOTP called:', {
    phone,
    found: !!stored,
    storeSize: store.size,
    allPhones: Array.from(store.keys()),
  });
  
  if (!stored) return null;
  
  if (Date.now() > stored.expiresAt) {
    store.delete(phone);
    console.log('⏰ OTP expired for phone:', phone);
    return null;
  }
  
  return stored;
}

export function deleteOTP(phone: string) {
  const store = getOtpStore();
  store.delete(phone);
  console.log('🗑️ OTP deleted for phone:', phone, 'Store size:', store.size);
}

export function setOTP(phone: string, code: string, expiresAt: number) {
  const store = getOtpStore();
  store.set(phone, { code, expiresAt });
  console.log('💾 OTP stored:', {
    phone,
    code,
    expiresAt: new Date(expiresAt).toISOString(),
    storeSize: store.size,
  });
}

