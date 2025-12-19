'use client';

import { Modal } from '@/components/Modal';
import { useData } from '@/hooks';

export default function CreateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { modal } = useData();

  console.log('is modal open', modal.isOpen);

  return (
    <>
      {children}
      {modal.isOpen && <Modal />}
    </>
  );
}
