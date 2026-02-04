import React from 'react';
import { ConnectDrawer } from '@/components/ui/modals/ConnectDrawer';
import { useConnectModalStore } from '@/store/connectModalStore';

export const ConnectModal: React.FC = () => {
  const { isOpen, contact, closeConnect } = useConnectModalStore();

  return (
    <ConnectDrawer 
      visible={isOpen}
      contact={contact}
      onClose={closeConnect}
    />
  );
};

export default ConnectModal;
