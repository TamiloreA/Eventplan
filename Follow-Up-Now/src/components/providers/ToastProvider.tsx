import React from 'react';
import { SimpleToast } from '@/components/ui/toasts/SimpleToast';
import { useToast } from '@/hooks/useToast';

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { toast, hideToast } = useToast();

  return (
    <>
      {children}
      <SimpleToast
        visible={!!toast}
        message={toast?.message || ''}
        type={toast?.type || 'success'}
        duration={toast?.duration}
        onClose={hideToast}
      />
    </>
  );
};

export default ToastProvider;
