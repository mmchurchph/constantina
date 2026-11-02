import type { BaptismDocument, ConfirmationDocument } from '@mmchurchph/models';
import type { Member } from '@mmchurchph/types';

import { RecordType } from '@/constants/records';

export type { BaptismDocument, ConfirmationDocument } from '@mmchurchph/models';

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pages: number;
}

export interface RecordProps {
  isPendingDelete?: boolean;
  isReadOnly?: boolean;
  type: RecordType;
  member: Member;
  minister: string;
  record: BaptismDocument | ConfirmationDocument | null;
  officiant: string | null;
}
