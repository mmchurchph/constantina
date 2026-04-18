'use client';

import { Modal } from '@/components/Modal';
import { useModal } from '@/hooks';

export default function EditLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { modal } = useModal();

  return (
    <>
      {children}
      {modal.isOpen && <Modal />}
    </>
  );
}
