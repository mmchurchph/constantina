'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import type {
  ApprovalRequest,
  ApprovalRequestAction,
  ApprovalRequestTargetType,
} from '@mmchurchph/types';

import { TrashIcon } from '@/components/Icons';
import { ConfirmModal } from '@/components/Modal';
import { API_URLS } from '@/constants/api';
import { useData, useFetch } from '@/hooks';

import styles from './DeleteRequest.module.scss';

interface DeleteRequestProps {
  action: ApprovalRequestAction;
  name: string;
  onError: (message: string) => void;
  onSuccess: () => void;
  subject?: string;
  targetId: string;
  targetType: ApprovalRequestTargetType;
}

export const DeleteRequest = ({
  action,
  name,
  onError,
  onSuccess,
  subject,
  targetId,
  targetType,
}: DeleteRequestProps) => {
  const { fetchDelete, fetchGet, fetchPost, isLoading } = useFetch();
  const { admin } = useData();

  const [isOpen, setIsOpen] = useState(false);
  const [pendingRequest, setPendingRequest] = useState<ApprovalRequest | null>(
    null,
  );
  const [reason, setReason] = useState('');
  // Fixed when the modal opens, so cancelling doesn't swap views mid-close
  const [isPendingView, setIsPendingView] = useState(false);

  const isPendingChecked = useRef<boolean>(false);

  const hasPending = !!pendingRequest;
  const subjectText = subject ? ` ${subject}` : '';

  const getPendingRequest = useCallback(async () => {
    const params = new URLSearchParams({ target_id: targetId, action });

    return await fetchGet<ApprovalRequest>(
      `${API_URLS.APPROVAL_REQUESTS}?${params}`,
    );
  }, [action, fetchGet, targetId]);

  const openRequest = useCallback(async () => {
    if (!admin) return onError('Admin access is required.');

    const latestPendingRequest = await getPendingRequest();

    setPendingRequest(latestPendingRequest);
    setIsPendingView(!!latestPendingRequest);
    setReason('');
    setIsOpen(true);
  }, [admin, getPendingRequest, onError, setIsOpen, setIsPendingView, setPendingRequest, setReason]);

  const submitRequest = useCallback(async () => {
    if (!admin) return onError('Admin access is required.');

    const approvalRequest = await fetchPost<ApprovalRequest>(
      API_URLS.APPROVAL_REQUESTS,
      {
        admin,
        payload: {
          action,
          target_type: targetType,
          target_id: targetId,
          reason: reason.trim(),
        },
      },
    );

    if (approvalRequest) return onSuccess();

    onError('Failed to request deletion. Please try again later.');
  }, [action, admin, fetchPost, onError, onSuccess, reason, targetId, targetType]);

  const cancelRequest = useCallback(async () => {
    if (!admin) return onError('Admin access is required.');
    if (!pendingRequest) return;

    const cancelledRequest = await fetchDelete<ApprovalRequest>(
      `${API_URLS.APPROVAL_REQUESTS}/${pendingRequest.request_id}`,
      { admin },
    );

    if (!cancelledRequest) {
      return onError('Failed to cancel the request. Please try again later.');
    }

    setPendingRequest(null);
  }, [admin, fetchDelete, onError, pendingRequest, setPendingRequest]);

  useEffect(() => {
    if (isPendingChecked.current) return;

    isPendingChecked.current = true;

    getPendingRequest().then(setPendingRequest);
  }, [getPendingRequest]);

  const renderModalBody = () => {
    if (isPendingView) {
      return (
        <div className={styles.modal}>
          <p>There&apos;s already a pending delete request for{subjectText}:</p>
          <p className={styles.name}>{name}</p>
        </div>
      );
    }

    return (
      <div className={styles.modal}>
        <p>Requesting approval to delete{subjectText}:</p>
        <p className={styles.name}>{name}</p>
        <textarea
          placeholder="Reason for deletion *"
          rows={4}
          value={reason}
          onChange={e => setReason(e.target.value)}
        />
      </div>
    );
  };

  const getModalProps = () => {
    if (!isPendingView) {
      return {
        confirmLabel: 'Request Approval',
        isConfirmDisabled: !reason.trim(),
        onConfirm: submitRequest,
      };
    }

    return {
      cancelLabel: 'Close',
      confirmLabel: 'Cancel Request',
      onConfirm: cancelRequest,
    };
  };

  return (
    <div className={styles.deleteRequest}>
      {hasPending && (
        <span
          role="img"
          aria-label="Pending delete request"
          title="Pending delete request">
          ⚠️
        </span>
      )}
      <button
        className={`iconButton ${styles.deleteButton}`}
        onClick={openRequest}
        disabled={isLoading}
        aria-label="Delete"
        title="Delete">
        <TrashIcon />
      </button>
      <ConfirmModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        {...getModalProps()}>
        {renderModalBody()}
      </ConfirmModal>
    </div>
  );
};
