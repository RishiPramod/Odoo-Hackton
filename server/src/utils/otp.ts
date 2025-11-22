import crypto from 'crypto';

const OTP_SECRET = process.env.OTP_SECRET || 'your-otp-secret-change-in-production';
const OTP_EXPIRY = 10 * 60 * 1000; // 10 minutes

interface OTPData {
  otp: string;
  expiresAt: number;
}

// In-memory store for OTPs (in production, use Redis)
const otpStore = new Map<string, OTPData>();

export function generateOTP(): string {
  return crypto.randomInt(100000, 999999).toString();
}

export function storeOTP(email: string, otp: string): void {
  otpStore.set(email, {
    otp,
    expiresAt: Date.now() + OTP_EXPIRY,
  });
}

export function verifyOTP(email: string, otp: string): boolean {
  const stored = otpStore.get(email);
  if (!stored) {
    return false;
  }
  if (Date.now() > stored.expiresAt) {
    otpStore.delete(email);
    return false;
  }
  if (stored.otp !== otp) {
    return false;
  }
  otpStore.delete(email);
  return true;
}

export function clearOTP(email: string): void {
  otpStore.delete(email);
}

