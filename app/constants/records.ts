export const RecordType = {
  Baptism: 'Baptism',
  Confirmation: 'Confirmation',
} as const;

export type RecordType = (typeof RecordType)[keyof typeof RecordType];
