'use client';

import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

import {
  calendarDate,
  Confirmation,
  formatPersonName,
  getCalendarDateParts,
  Member,
  MemberRecordType,
} from '@mmchurchph/core';

import { DateSelect } from '@/components/DateSelect';
import { Loading } from '@/components/Loading';
import { MemberRecordConfirmation } from '@/components/MemberRecordConfirmation';
import { ConfirmModal } from '@/components/Modal';
import { OfficiantSelect } from '@/components/OfficiantSelect';
import { API_URLS } from '@/constants/api';
import { useFetch, useData } from '@/hooks';

import {
  formatOfficiantNameById,
  getTodayParts,
  parseInputValue,
  preventNonDigitKeys,
  withAdminCheck,
} from '@/lib/helpers';

import { ModalError } from '@/types/modal';

import styles from './CreateConfirmation.module.scss';

/** Creates a confirmation record for the member in the URL. */
const CreateConfirmation = () => {
  const router = useRouter();
  const params = useParams();

  const id = params.id as string;

  const { isLoading, fetchGet, fetchPost } = useFetch();
  const { officiants } = useData();

  const activeOfficiants = officiants.filter(o => o.is_active);

  const [member, setMember] = useState<Member | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [error, setError] = useState<ModalError | null>(null);

  const [recordDate, setRecordDate] = useState(getTodayParts);

  const [formValues, setFormValues] = useState<Partial<Confirmation>>({
    ...(activeOfficiants[0] && {
      officiant_id: activeOfficiants[0].officiant_id,
    }),
    record_date: calendarDate(
      recordDate.year,
      recordDate.month,
      recordDate.day,
    ),
    godparents: Array(4).fill(''),
  });

  useEffect(() => {
    if (member) return;
    fetchGet<Member>(`${API_URLS.MEMBERS}/${id}`).then(result => {
      if (!result.ok) return router.push('/create');
      if (result.data.deleted_at) return router.push(`/members/${id}`);
      setMember(result.data);
    });
  }, [fetchGet, member, id, router]);

  const updateFormValues = useCallback(
    (type: string, e: React.ChangeEvent<HTMLInputElement>) => {
      setFormValues(prev => ({ ...prev, [type]: parseInputValue(e) }));
    },
    [],
  );

  const updateGodparents = useCallback(
    (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setFormValues(prev => {
        const updatedGodparents = [...prev.godparents!];
        updatedGodparents[index] = value;
        return { ...prev, godparents: updatedGodparents };
      });
    },
    [],
  );

  const setConfirmationDate = useCallback((type: string, value: number) => {
    setRecordDate(prev => {
      const updated = { ...prev, [type]: value };
      setFormValues(f => ({
        ...f,
        record_date: calendarDate(updated.year, updated.month, updated.day),
      }));
      return updated;
    });
  }, []);

  const setOfficiantId = useCallback((officiant_id: string) => {
    setFormValues(prev => ({ ...prev, officiant_id }));
  }, []);

  const isValid = useCallback(() => {
    const { officiant_id, record_date } = formValues;
    return !!officiant_id && !!record_date;
  }, [formValues]);

  const getFormData = useCallback(() => {
    return {
      ...formValues,
      member_id: member!.member_id,
      godparents: formValues.godparents?.filter(g => g.trim() !== ''),
    };
  }, [formValues, member]);

  const createConfirmation = useCallback(async () => {
    setIsSubmitting(true);

    const result = await fetchPost<Confirmation>(
      `${API_URLS.RECORDS}/confirmation`,
      getFormData(),
    );

    if (result.ok) {
      router.push(`/members/${member!.member_id}`);
    } else {
      setError({
        message: `Failed to create Confirmation record. ${result.error}`,
        redirectTo: '/create',
      });
      setIsSubmitting(false);
    }
  }, [fetchPost, getFormData, member, router, setError, setIsSubmitting]);

  const confirmConfirmationCreation = useCallback(() => {
    setIsConfirmOpen(true);
  }, [setIsConfirmOpen]);

  const closeError = useCallback(() => {
    if (error) router.push(error.redirectTo);

    setError(null);
  }, [error, router, setError]);

  if (!member || isLoading || isSubmitting) return <Loading />;

  if (activeOfficiants.length === 0)
    return <div>Error: No Officiants Found.</div>;

  return (
    <div className={styles.createConfirmation}>
      <h1>Add Confirmation</h1>
      <p>For Member: {formatPersonName(member)}</p>
      <div className={styles.form}>
        <div className={styles.formGroup}>
          <label>Officiant *</label>
          <OfficiantSelect
            officiants={activeOfficiants}
            selected={
              formValues.officiant_id || activeOfficiants[0].officiant_id
            }
            setOfficiant={setOfficiantId}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Confirmation Date *</label>
          <DateSelect
            date={recordDate}
            setDate={setConfirmationDate}
            startYear={getCalendarDateParts(member.birth_date)?.year}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Record Book No.</label>
          <input
            type="number"
            min={1}
            onKeyDown={preventNonDigitKeys}
            onChange={e => updateFormValues('record_book', e)}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Record Book Page</label>
          <input
            type="number"
            min={1}
            onKeyDown={preventNonDigitKeys}
            onChange={e => updateFormValues('record_book_page', e)}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Record Book Line</label>
          <input
            type="number"
            min={1}
            onKeyDown={preventNonDigitKeys}
            onChange={e => updateFormValues('record_book_line', e)}
          />
        </div>
        {formValues.godparents!.map((_g, index) => (
          <div className={styles.formGroup} key={index}>
            <label>{index === 0 ? 'Godparents' : ''}</label>
            <input
              type="text"
              placeholder="Enter Full Name"
              onChange={e => updateGodparents(index, e)}
            />
          </div>
        ))}
      </div>
      <div className={styles.actions}>
        <Link href={`/members/${member.member_id}`}>Cancel</Link>
        <button
          onClick={confirmConfirmationCreation}
          disabled={!isValid() || isLoading || isSubmitting}>
          Submit
        </button>
      </div>
      <ConfirmModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={createConfirmation}>
        <MemberRecordConfirmation
          type={MemberRecordType.Confirmation}
          data={getFormData()}
          memberName={formatPersonName(member)}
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

export default withAdminCheck(CreateConfirmation);
