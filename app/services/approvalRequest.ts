import { ApprovalRequestDocument, ApprovalRequestModel } from '@mmchurchph/models';
import {
  ApprovalRequest,
  ApprovalRequestAction,
  ApprovalRequestStatus,
} from '@mmchurchph/types';

export const createApprovalRequest = async (
  payload: Pick<
    ApprovalRequest,
    'action' | 'target_type' | 'target_id' | 'admin_id' | 'admin_name' | 'reason' | 'changes'
  >,
): Promise<ApprovalRequestDocument> => {
  return await ApprovalRequestModel.create({
    ...payload,
    request_id: crypto.randomUUID(),
    status: ApprovalRequestStatus.Pending,
  });
};

export const deletePendingApprovalRequest = async (
  requestId: string,
): Promise<ApprovalRequestDocument | null> => {
  return await ApprovalRequestModel.findOneAndDelete({
    request_id: requestId,
    status: ApprovalRequestStatus.Pending,
  });
};

export const getPendingApprovalRequest = async (
  targetId: string,
  action: ApprovalRequestAction,
): Promise<ApprovalRequestDocument | null> => {
  return await ApprovalRequestModel.findOne({
    target_id: targetId,
    action,
    status: ApprovalRequestStatus.Pending,
  });
};
