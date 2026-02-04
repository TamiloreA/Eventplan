import React from 'react';
import { router } from 'expo-router';
import { OtpVerification } from '../../../components/ui/auth/OtpVerification';

export default function EmailVerifyScreen() {
  const handleVerify = (otp: string) => {
    console.log('Verifying email code:', otp);
    // TODO: Call API to verify email code
    // Navigate to main app after successful verification
    router.replace('/(tabs)');
  };

  const handleResend = () => {
    console.log('Resending email verification code');
    // TODO: Call API to resend email code
  };

  return (
    <OtpVerification
      title="Verify your email"
      subtitle="Enter the 6-digit verification code sent to your work email."
      buttonText="Verify & Sign in"
      initialTimer={60}
      onVerify={handleVerify}
      onResend={handleResend}
    />
  );
}
