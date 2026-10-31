export const MemberSex = {
  F: 'Female',
  M: 'Male',
} as const;

export type MemberSex = (typeof MemberSex)[keyof typeof MemberSex];

export const MemberSuffix = {
  NONE: 'None',
  JR: 'Jr.',
  SR: 'Sr.',
  SECOND: 'II',
  THIRD: 'III',
  FOURTH: 'IV',
  FIFTH: 'V',
} as const;

export type MemberSuffix = (typeof MemberSuffix)[keyof typeof MemberSuffix];
