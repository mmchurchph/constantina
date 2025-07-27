import { AdminDocument } from '@/types/admin';
import { MemberDocument } from '@/types/member';
import { OfficiantDocument } from '@/types/officiant';

export type AppAction =
  | { type: 'SET_ADMIN'; payload: AdminDocument | null }
  | { type: 'SET_MEMBER'; payload: MemberDocument | null }
  | { type: 'SET_OFFICIANTS'; payload: OfficiantDocument[] }
  | { type: 'SET_REGISTRY_NUMBER'; payload: string | null };

export interface AppState {
  admin: AdminDocument | null;
  member: MemberDocument | null;
  officiants: OfficiantDocument[];
  registryNumber: string | null;
}

export interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}
