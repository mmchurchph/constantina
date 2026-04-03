import { AdminDocument } from '@mmchurchph/models';
import { ConfigDocument } from '@/types/config';
import { MemberDocument } from '@/types/member';
import { OfficiantDocument } from '@/types/officiant';

export type AppAction =
  | { type: 'SET_ADMIN'; payload: AdminDocument | null }
  | { type: 'SET_CONFIGS'; payload: ConfigDocument[] }
  | { type: 'SET_MEMBER'; payload: MemberDocument | null }
  | { type: 'SET_OFFICIANTS'; payload: OfficiantDocument[] };

export interface AppState {
  admin: AdminDocument | null;
  configs: ConfigDocument[];
  member: MemberDocument | null;
  officiants: OfficiantDocument[];
}

export interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}
