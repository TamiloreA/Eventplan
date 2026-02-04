import React, { useState } from 'react';
import { router } from 'expo-router';
import { OtpVerification } from '../../../components/ui/auth/OtpVerification';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/hooks/useToast';

export default function LoginOtpScreen() {
  const [isLoading, setIsLoading] = useState(false);
  const { pendingPhoneNumber, verifyOTP, resendOTP } = useAuthStore();

  const handleVerify = async (otp: string) => {
    if (!pendingPhoneNumber) {
      toast.error('Phone number not found. Please go back and try again.');
      router.back();
      return;
    }

    setIsLoading(true);
    
    try {
      const result = await verifyOTP(pendingPhoneNumber, otp);
      
      if (result.success) {
        toast.success('Login successful!');
        // Navigate to main app after successful verification
        router.replace('/(tabs)');
      } else {
        toast.error(result.message || 'Invalid OTP');
      }
    } catch (error) {
      toast.error('Verification failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (!pendingPhoneNumber) {
      toast.error('Phone number not found');
      return;
    }

    try {
      const result = await resendOTP(pendingPhoneNumber);
      
      if (result.success) {
        toast.success('OTP resent successfully');
      } else {
        toast.error(result.message || 'Failed to resend OTP');
      }
    } catch (error) {
      toast.error('Failed to resend OTP');
    }
  };

  // Format phone number for display
  const displayPhone = pendingPhoneNumber 
    ? `${pendingPhoneNumber.slice(0, 3)} ${pendingPhoneNumber.slice(3, 6)} ${pendingPhoneNumber.slice(6)}`
    : 'your phone number';

  return (
    <OtpVerification
      title="We've sent you a code"
      subtitle={`Enter the 6-digit verification code sent to ${displayPhone}.`}
      buttonText={isLoading ? "Verifying..." : "Verify & Sign in"}
      initialTimer={38}
      onVerify={handleVerify}
      onResend={handleResend}
    />
  );
}
