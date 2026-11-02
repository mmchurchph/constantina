'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

import {
  ApprovalRequestAction,
  ApprovalRequestTargetType,
} from '@mmchurchph/types';
import type { Member } from '@mmchurchph/types';

import { ApprovalRequestButton } from '@/components/ApprovalRequestButton';
import { DateSelect } from '@/components/DateSelect';
import { Loading } from '@/components/Loading';
import { MemberRecordConfirmation } from '@/components/MemberRecordConfirmation';
import { ConfirmModal } from '@/components/Modal';
import { OfficiantSelect } from '@/components/OfficiantSelect';
import { API_URLS } from '@/constants/api';
import { RecordType } from '@/constants/records';
import { useData, useFetch } from '@/hooks';

import {
  formatMemberName,
  formatOfficiantNameById,
  parseInputValue,
  preventNonDigitKeys,
  withAdminCheck,
} from '@/lib/helpers';

import { ModalError } from '@/types/modal';
import { ConfirmationDocument } from '@/types/records';

import styles from '../EditConfirmation.module.scss';

const EditConfirmation = () => {
  const params = useParams();
  const router = useRouter();

  const recordId = params.id as string;

  const { fetchGet, fetchPatch, isLoading } = useFetch();
  const { admin, officiants } = useData();

  const [member, setMember] = useState<Member | null>(null);
  const isRecordVerified = useRef<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [recordOfficiantId, setRecordOfficiantId] = useState('');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [error, setError] = useState<ModalError | null>(null);
  const [initialValues, setInitialValues] = useState('');

  const [formValues, setFormValues] = useState<Partial<ConfirmationDocument>>({
    record_date: new Date(),
    godparents: [],
  });

  const currentDate = formValues.record_date
    ? new Date(formValues.record_date)
    : new Date();
  const recordDate = {
    month: currentDate.getMonth() + 1,
    day: currentDate.getDate(),
    year: currentDate.getFullYear(),
  };

  const isValid = !!formValues.officiant_id && !!formValues.record_date;
  const hasChanges = JSON.stringify(formValues) !== initialValues;

  const updateFormValues = useCallback(
    (type: string, e: React.ChangeEvent<HTMLInputElement>) => {
      setFormValues(prev => ({ ...prev, [type]: parseInputValue(e) }));
    },
    [],
  );

  const updateGodparents = (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const updatedGodparents = [...formValues.godparents!];
    updatedGodparents[index] = e.target.value;
    setFormValues(prev => ({ ...prev, godparents: updatedGodparents }));
  };

  const setRecordDateCallback = useCallback((type: string, value: number) => {
    setFormValues(prev => {
      const current = prev.record_date
        ? new Date(prev.record_date)
        : new Date();
      const parts = {
        year: current.getFullYear(),
        month: current.getMonth() + 1,
        day: current.getDate(),
        [type]: value,
      };
      return {
        ...prev,
        record_date: new Date(parts.year, parts.month - 1, parts.day),
      };
    });
  }, []);

  const setOfficiant = useCallback((officiant_id: string) => {
    setFormValues(prev => ({ ...prev, officiant_id }));
  }, []);

  const saveEditedRecord = useCallback(async () => {
    setIsSubmitting(true);

    const record = await fetchPatch<ConfirmationDocument>(
      `${API_URLS.RECORDS}/confirmation/${recordId}`,
      {
        admin,
        payload: {
          ...formValues,
          godparents: formValues.godparents?.filter(g => g.trim() !== ''),
        },
      },
    );

    if (record) {
      router.push(`/members/${record.member_id}`);
    } else {
      setError({
        message: 'Failed to update confirmation record. Please try again later.',
        redirectTo: '/',
      });
      setIsSubmitting(false);
    }
  }, [admin, fetchPatch, recordId, router, setError, formValues]);

  const handleDeleteRequested = useCallback(() => {
    if (member) router.push(`/members/${member.member_id}`);
  }, [member, router]);

  const handleDeleteError = useCallback((message: string) => {
    setError({
      message,
      redirectTo: member ? `/members/${member.member_id}` : '/',
    });
  }, [member, setError]);

  const closeError = useCallback(() => {
    if (error) router.push(error.redirectTo);

    setError(null);
  }, [error, router, setError]);

  useEffect(() => {
    if (isRecordVerified.current) return;

    isRecordVerified.current = true;

    const verifyRecord = async () => {
      const recordData = await fetchGet<ConfirmationDocument>(
        `${API_URLS.RECORDS}/confirmation/${recordId}`,
      );

      if (!recordData) return router.push('/');

      const memberData = await fetchGet<Member>(
        `${API_URLS.MEMBERS}/${recordData.member_id}`,
      );
      if (!memberData) return router.push('/');
      if (memberData.deleted_at) return router.push(`/members/${memberData.member_id}`);
      setMember(memberData);
      setRecordOfficiantId(recordData.officiant_id);

      const existingGodparents = recordData.godparents || [];
      const paddedGodparents = [
        ...existingGodparents,
        ...Array(Math.max(0, 4 - existingGodparents.length)).fill(''),
      ];

      const loadedValues = {
        record_book: recordData.record_book,
        record_book_page: recordData.record_book_page,
        record_book_line: recordData.record_book_line,
        officiant_id: recordData.officiant_id,
        record_date: new Date(recordData.record_date),
        godparents: paddedGodparents,
      };

      setFormValues(loadedValues);
      setInitialValues(JSON.stringify(loadedValues));
    };

    verifyRecord();
  }, [fetchGet, recordId, router]);

  if (!member || isLoading || isSubmitting) return <Loading />;

  return (
    <div className={styles.editConfirmation}>
      <h1>Edit Confirmation Record</h1>
      <div className={styles.content}>
        <div className={styles.form}>
          <div className={styles.formGroup}>
            <label>Record Date *</label>
            <DateSelect date={recordDate} setDate={setRecordDateCallback} />
          </div>
          <div className={styles.formGroup}>
            <label>Record Book</label>
            <input
              type="number"
              min={1}
              onKeyDown={preventNonDigitKeys}
              value={formValues.record_book?.toString() || ''}
              onChange={e => updateFormValues('record_book', e)}
            />
          </div>
          <div className={styles.formGroup}>
            <label>Record Book Page</label>
            <input
              type="number"
              min={1}
              onKeyDown={preventNonDigitKeys}
              value={formValues.record_book_page?.toString() || ''}
              onChange={e => updateFormValues('record_book_page', e)}
            />
          </div>
          <div className={styles.formGroup}>
            <label>Record Book Line</label>
            <input
              type="number"
              min={1}
              onKeyDown={preventNonDigitKeys}
              value={formValues.record_book_line?.toString() || ''}
              onChange={e => updateFormValues('record_book_line', e)}
            />
          </div>
          <div className={styles.formGroup}>
            <label>Officiant *</label>
            <OfficiantSelect
              includeId={recordOfficiantId}
              officiants={officiants || []}
              selected={formValues.officiant_id || ''}
              setOfficiant={setOfficiant}
            />
          </div>
          {formValues.godparents!.map((_g, index) => (
            <div className={styles.formGroup} key={index}>
              <label>{index === 0 ? 'Godparents' : ''}</label>
              <input
                type="text"
                placeholder="Enter Full Name"
                value={_g}
                onChange={e => updateGodparents(index, e)}
              />
            </div>
          ))}
        </div>
        <div className={styles.actions}>
          <Link href={`/members/${member.member_id}`}>Cancel</Link>
          <button onClick={() => setIsConfirmOpen(true)} disabled={!isValid || !hasChanges}>
            Update
          </button>
          <ApprovalRequestButton
            action={ApprovalRequestAction.RecordDelete}
            name={formatMemberName(member)}
            onError={handleDeleteError}
            onSuccess={handleDeleteRequested}
            subject="the confirmation record of"
            targetId={recordId}
            targetType={ApprovalRequestTargetType.Record}
          />
        </div>
      </div>
      <ConfirmModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={saveEditedRecord}>
        <MemberRecordConfirmation
          type={RecordType.Confirmation}
          data={formValues}
          memberName={formatMemberName(member)}
          officiantName={formatOfficiantNameById(
            officiants,
            formValues.officiant_id!,
          )}
        />
      </ConfirmModal>
      <ConfirmModal isOpen={!!error} isError onClose={closeError}>
        <p>{error?.message}</p>
      </ConfirmModal>
    </div>
  );
};

export default withAdminCheck(EditConfirmation);
