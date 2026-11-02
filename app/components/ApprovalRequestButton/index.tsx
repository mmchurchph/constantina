'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import {
  ApprovalRequestAction,
  type ApprovalRequest,
  type ApprovalRequestTargetType,
} from '@mmchurchph/types';

import { RestoreIcon, TrashIcon } from '@/components/Icons';
import { ConfirmModal } from '@/components/Modal';
import { API_URLS } from '@/constants/api';
import { useData, useFetch } from '@/hooks';

import styles from './ApprovalRequestButton.module.scss';

type RequestableAction = Exclude<
  ApprovalRequestAction,
  typeof ApprovalRequestAction.MemberUpdate
>;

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

interface ApprovalRequestButtonProps {
  action: RequestableAction;
  // Inline in the parent's flow, without the ⚠️ (the parent shows a chip
  // via onPendingChange); otherwise pinned to the parent's right edge
  isInline?: boolean;
  name: string;
  onError: (message: string) => void;
  onPendingChange?: (isPending: boolean) => void;
  onSuccess?: () => void;
  subject?: string;
  targetId: string;
  targetType: ApprovalRequestTargetType;
}

export const ApprovalRequestButton = ({
  action,
  isInline = false,
  name,
  onError,
  onPendingChange,
  onSuccess,
  subject,
  targetId,
  targetType,
}: ApprovalRequestButtonProps) => {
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

  const getPendingRequest = useCallback(async () => {
    const params = new URLSearchParams({ target_id: targetId, action });

    return await fetchGet<ApprovalRequest>(
      `${API_URLS.APPROVAL_REQUESTS}?${params}`,
    );
  }, [action, fetchGet, targetId]);

  const openRequest = useCallback(async () => {
    if (!admin) return onError('Admin access is required.');

    const latestPendingRequest = await getPendingRequest();

    updatePendingRequest(latestPendingRequest);
    setIsPendingView(!!latestPendingRequest);
    setReason('');
    setIsOpen(true);
  }, [admin, getPendingRequest, onError, setIsOpen, setIsPendingView, setReason, updatePendingRequest]);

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

    if (!approvalRequest) {
      return onError(`Failed to submit the ${verb} request. Please try again later.`);
    }

    updatePendingRequest(approvalRequest);
    onSuccess?.();
  }, [action, admin, fetchPost, onError, onSuccess, reason, targetId, targetType, updatePendingRequest, verb]);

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

    updatePendingRequest(null);
  }, [admin, fetchDelete, onError, pendingRequest, updatePendingRequest]);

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
