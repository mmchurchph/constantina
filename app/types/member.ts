import { Member } from '@mmchurchph/types';

export interface MemberSearchItem extends Member {
  has_baptism: boolean;
  has_confirmation: boolean;
}

export interface MemberSearchResult {
  members: MemberSearchItem[];
  hasMore: boolean;
}
