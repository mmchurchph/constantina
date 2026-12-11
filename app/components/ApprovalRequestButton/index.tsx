'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { ApprovalRequest, ApprovalRequestAction } from '@mmchurchph/core';

import { RestoreIcon, TrashIcon } from '@/components/Icons';
import { ConfirmModal } from '@/components/Modal';
import { API_URLS } from '@/constants/api';
import { useFetch } from '@/hooks';

import styles from './ApprovalRequestButton.module.scss';

const ACTION_CONFIG = {
  [ApprovalRequestAction.MemberDelete]: {
    Icon: TrashIcon,
    label: 'Delete',
    verb: 'delete',
  },
  [ApprovalRequestAction.MemberRestore]: {
    Icon: RestoreIcon,
    label: 'Restore',
    verb: 'restore',
  },
  [ApprovalRequestAction.RecordDelete]: {
    Icon: TrashIcon,
    label: 'Delete',
    verb: 'delete',
  },
} as const;

const REASON_MAX_LENGTH = 100;

interface ApprovalRequestButtonProps {
  action: ApprovalRequestAction;
  // Inline in the parent's flow, without the ⚠️ (the parent shows a chip
  // via onPendingChange); otherwise pinned to the parent's right edge
  isInline?: boolean;
  name: string;
  onError: (message: string) => void;
  onPendingChange?: (isPending: boolean) => void;
  onSuccess?: () => void;
  subject?: string;
  // Costan works out the target type from the action
  targetId: string;
}

/**
 * A button that asks tancing's main admin to delete or restore something,
 * with a required reason, or cancels the pending request for it.
 */
export const ApprovalRequestButton = ({
  action,
  isInline = false,
  name,
  onError,
  onPendingChange,
  onSuccess,
  subject,
  targetId,
}: ApprovalRequestButtonProps) => {
  const { fetchDelete, fetchGet, fetchPost, isLoading } = useFetch();

  const [isOpen, setIsOpen] = useState(false);
  const [pendingRequest, setPendingRequest] = useState<ApprovalRequest | null>(
    null,
  );
  const [reason, setReason] = useState('');
  // Fixed when the modal opens, so cancelling doesn't swap views mid-close
  const [isPendingView, setIsPendingView] = useState(false);

  const isPendingChecked = useRef<boolean>(false);

  const { Icon, label, verb } = ACTION_CONFIG[action];
  const hasPending = !!pendingRequest;
  const subjectText = subject ? ` ${subject}` : '';

  const updatePendingRequest = useCallback(
    (request: ApprovalRequest | null) => {
      setPendingRequest(request);
      onPendingChange?.(!!request);
    },
    [onPendingChange, setPendingRequest],
  );

  // A failed check is treated as no pending request; submitting still checks
  const getPendingRequest = useCallback(async () => {
    const params = new URLSearchParams({ target_id: targetId, action });

    const result = await fetchGet<ApprovalRequest | null>(
      `${API_URLS.APPROVAL_REQUESTS}?${params}`,
    );

    return result.ok ? result.data : null;
  }, [action, fetchGet, targetId]);

  const openRequest = useCallback(async () => {
    const latestPendingRequest = await getPendingRequest();

    updatePendingRequest(latestPendingRequest);
    setIsPendingView(!!latestPendingRequest);
    setReason('');
    setIsOpen(true);
  }, [
    getPendingRequest,
    setIsOpen,
    setIsPendingView,
    setReason,
    updatePendingRequest,
  ]);

  const submitRequest = useCallback(async () => {
    const result = await fetchPost<ApprovalRequest, Partial<ApprovalRequest>>(
      API_URLS.APPROVAL_REQUESTS,
      { action, target_id: targetId, reason: reason.trim() },
    );

    if (!result.ok) {
      return onError(`Failed to submit the ${verb} request. ${result.error}`);
    }

    updatePendingRequest(result.data);
    onSuccess?.();
  }, [
    action,
    fetchPost,
    onError,
    onSuccess,
    reason,
    targetId,
    updatePendingRequest,
    verb,
  ]);

  const cancelRequest = useCallback(async () => {
    if (!pendingRequest) return;

    const result = await fetchDelete<ApprovalRequest>(
      `${API_URLS.APPROVAL_REQUESTS}/${pendingRequest.request_id}`,
    );

    if (!result.ok) {
      return onError(`Failed to cancel the request. ${result.error}`);
    }

    updatePendingRequest(null);
  }, [fetchDelete, onError, pendingRequest, updatePendingRequest]);

  useEffect(() => {
    if (isPendingChecked.current) return;

    isPendingChecked.current = true;

    getPendingRequest().then(updatePendingRequest);
  }, [getPendingRequest, updatePendingRequest]);

  const renderModalBody = () => {
    if (isPendingView) {
      return (
        <div className={styles.modal}>
          <p>
            There&apos;s already a pending {verb} request for{subjectText}:
          </p>
          <p className={styles.name}>{name}</p>
        </div>
      );
    }

    return (
      <div className={styles.modal}>
        <p>
          Requesting approval to {verb}
          {subjectText}:
        </p>
        <p className={styles.name}>{name}</p>
        <textarea
          placeholder={`Reason for ${verb} *`}
          rows={4}
          maxLength={REASON_MAX_LENGTH}
          value={reason}
          onChange={e => setReason(e.target.value)}
        />
        <p className={styles.count}>
          {reason.length}/{REASON_MAX_LENGTH}
        </p>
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
    <div
      className={`${styles.approvalRequest} ${isInline ? '' : styles.pinned}`}>
      {hasPending && !isInline && (
        <span
          role="img"
          aria-label={`Pending ${verb} request`}
          title={`Pending ${verb} request`}>
          ⚠️
        </span>
      )}
      <button
        className={`iconButton ${styles[verb]}`}
        onClick={openRequest}
        disabled={isLoading}
        aria-label={label}
        title={label}>
        <Icon />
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
