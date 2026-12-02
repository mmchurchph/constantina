import { pickPersonName } from '@mmchurchph/core';
import { MemberChanges, RecordChanges } from '@mmchurchph/services';

// Payloads come straight from request bodies, so each helper copies only the
// fields a service may write. Fields left undefined are not touched.

type Payload = Record<string, unknown> | null | undefined;

/** Picks the member fields an admin can create or edit. */
export const pickMemberFields = (payload: Payload): MemberChanges =>
  ({
    ...pickPersonName(payload),
    registry_number: payload?.registry_number,
    birth_date: payload?.birth_date,
    birth_place: payload?.birth_place,
    sex: payload?.sex,
    parents: payload?.parents,
  }) as MemberChanges;

/** Picks the record fields an admin can create or edit. */
export const pickRecordFields = (payload: Payload): RecordChanges =>
  ({
    officiant_id: payload?.officiant_id,
    record_date: payload?.record_date,
    record_book: payload?.record_book,
    record_book_page: payload?.record_book_page,
    record_book_line: payload?.record_book_line,
    godparents: payload?.godparents,
  }) as RecordChanges;
