import { AdminDocument } from '@/types/admin';
import { ConfigDocument } from '@/types/config';
import { MemberDocument } from '@/types/member';
import { ModalState } from '@/types/modal';
import { OfficiantDocument } from '@/types/officiant';

export type AppAction =
  | { type: 'SET_ADMIN'; payload: AdminDocument | null }
  | { type: 'SET_CONFIGS'; payload: ConfigDocument[] | null }
  | { type: 'SET_MEMBER'; payload: MemberDocument | null }
  | { type: 'SET_MODAL'; payload: Partial<ModalState> }
  | { type: 'SET_OFFICIANTS'; payload: OfficiantDocument[] };

export interface AppState {
  admin: AdminDocument | null;
  configs: ConfigDocument[] | null;
  member: MemberDocument | null;
  modal: Partial<ModalState>;
  officiants: OfficiantDocument[];
}

export interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}
