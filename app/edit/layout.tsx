'use client';

import { Modal } from '@/components/Modal';
import { useData } from '@/hooks';

export default function CreateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { modal } = useData();

  return (
    <>
      {children}
      {modal.isOpen && <Modal />}
    </>
  );
}
