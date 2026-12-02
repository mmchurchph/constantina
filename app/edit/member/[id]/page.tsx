'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

import {
  ApprovalRequestAction,
  calendarDate,
  formatPersonName,
  getCalendarDateParts,
  Member,
  MemberSex,
  NameSuffix,
} from '@mmchurchph/core';

import { ApprovalRequestButton } from '@/components/ApprovalRequestButton';
import { DateSelect } from '@/components/DateSelect';
import { Loading } from '@/components/Loading';
import { MemberFormConfirmation } from '@/components/MemberFormConfirmation';
import { ConfirmModal } from '@/components/Modal';
import { SexSelect } from '@/components/SexSelect';
import { SuffixSelect } from '@/components/SuffixSelect';
import { API_URLS } from '@/constants/api';
import { useFetch } from '@/hooks';
import { getTodayParts, withAdminCheck } from '@/lib/helpers';
import { ModalError } from '@/types/modal';

import styles from './EditMember.module.scss';

/**
 * Edits the member in the URL, and requests their deletion. Deleted members
 * are sent back to their member page.
 */
const EditMember = () => {
  const params = useParams();
  const router = useRouter();

  const memberId = params.id as string;

  const { fetchGet, fetchPatch } = useFetch();

  const [isMemberLoaded, setIsMemberLoaded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [error, setError] = useState<ModalError | null>(null);
  const [initialValues, setInitialValues] = useState('');
  const [memberName, setMemberName] = useState('');

  const [birthday, setBirthday] = useState(getTodayParts);

  const [formValues, setFormValues] = useState<Partial<Member>>({
    birth_date: calendarDate(birthday.year, birthday.month, birthday.day),
    sex: MemberSex.Female,
  });

  const updateFormValues = useCallback(
    (type: string, e: React.ChangeEvent<HTMLInputElement>) => {
      const updatedValue = e.target.value;

      setFormValues(prev => ({
        ...prev,
        [type]: updatedValue !== '' ? updatedValue : undefined,
      }));
    },
    [],
  );

  const setBirthDate = useCallback((type: string, value: number) => {
    setBirthday(prev => {
      const updatedBirthday = { ...prev, [type]: value };
      const updatedBirthDate = calendarDate(
        updatedBirthday.year,
        updatedBirthday.month,
        updatedBirthday.day,
      );

      setFormValues(prevForm => ({
        ...prevForm,
        birth_date: updatedBirthDate,
      }));

      return updatedBirthday;
    });
  }, []);

  const setSex = useCallback((sex: MemberSex) => {
    setFormValues(prev => ({ ...prev, sex }));
  }, []);

  const setSuffix = useCallback((suffix?: NameSuffix) => {
    setFormValues(prev => ({ ...prev, suffix }));
  }, []);

  const getFormData = useCallback(
    () => ({
      ...formValues,
      // null clears an optional field the member had; costan ignores undefined
      middle_name: formValues.middle_name ?? null,
      birth_place: formValues.birth_place ?? null,
      suffix: formValues.suffix ?? null,
    }),
    [formValues],
  );

  const isValid = useCallback(() => {
    const { first_name, last_name, birth_date, sex } = formValues;
    return !!first_name && !!last_name && !!birth_date && !!sex;
  }, [formValues]);

  const hasChanges = JSON.stringify(formValues) !== initialValues;

  const saveEditedMember = useCallback(async () => {
    setIsSubmitting(true);

    const payload = getFormData();
    const result = await fetchPatch<Member, typeof payload>(
      `${API_URLS.MEMBERS}/${memberId}`,
      payload,
    );

    if (result.ok) {
      router.push(`/members/${result.data.member_id}`);
    } else {
      setError({
        message: `Failed to update member. ${result.error}`,
        redirectTo: '/',
      });
      setIsSubmitting(false);
    }
  }, [fetchPatch, memberId, router, setError, setIsSubmitting, getFormData]);

  const confirmMemberEdit = useCallback(() => {
    setIsConfirmOpen(true);
  }, [setIsConfirmOpen]);

  const handleDeleteRequested = useCallback(() => {
    router.push(`/members/${memberId}`);
  }, [memberId, router]);

  const handleDeleteError = useCallback(
    (message: string) => {
      setError({ message, redirectTo: `/members/${memberId}` });
    },
    [memberId, setError],
  );

  const closeError = useCallback(() => {
    if (error) router.push(error.redirectTo);

    setError(null);
  }, [error, router, setError]);

  useEffect(() => {
    if (isMemberLoaded) return;

    const verifyMember = async () => {
      const memberResult = await fetchGet<Member>(
        `${API_URLS.MEMBERS}/${memberId}`,
      );

      if (!memberResult.ok) return router.push('/');

      const memberData = memberResult.data;
      if (memberData.deleted_at) return router.push(`/members/${memberId}`);

      setBirthday(
        getCalendarDateParts(memberData.birth_date) ?? getTodayParts(),
      );

      const loadedValues = {
        registry_number: memberData.registry_number,
        first_name: memberData.first_name,
        middle_name: memberData.middle_name,
        last_name: memberData.last_name,
        suffix: memberData.suffix,
        birth_date: new Date(memberData.birth_date),
        birth_place: memberData.birth_place,
        sex: memberData.sex,
        parents: memberData.parents,
      };

      setFormValues(loadedValues);
      setInitialValues(JSON.stringify(loadedValues));
      setMemberName(formatPersonName(memberData));

      setIsMemberLoaded(true);
    };

    verifyMember();
  }, [fetchGet, isMemberLoaded, memberId, router]);

  if (!isMemberLoaded || isSubmitting) return <Loading />;

  return (
    <div className={styles.editMember}>
      <h1>Edit Member</h1>
      <div className={styles.content}>
        <div className={styles.form}>
          <div className={styles.formGroup}>
            <label>First Name *</label>
            <input
              type="text"
              placeholder="First Name"
              autoFocus
              value={formValues.first_name || ''}
              onChange={e => updateFormValues('first_name', e)}
            />
          </div>
          <div className={styles.formGroup}>
            <label>Middle Name</label>
            <input
              type="text"
              placeholder="Middle Name"
              value={formValues.middle_name || ''}
              onChange={e => updateFormValues('middle_name', e)}
            />
          </div>
          <div className={styles.formGroup}>
            <label>Last Name *</label>
            <input
              type="text"
              placeholder="Last Name"
              value={formValues.last_name || ''}
              onChange={e => updateFormValues('last_name', e)}
            />
          </div>
          <div className={styles.formGroup}>
            <label>Suffix</label>
            <SuffixSelect suffix={formValues.suffix} setSuffix={setSuffix} />
          </div>
          <div className={styles.formGroup}>
            <label>Birthday *</label>
            <DateSelect date={birthday} setDate={setBirthDate} />
          </div>
          <div className={styles.formGroup}>
            <label>Birth Place</label>
            <input
              type="text"
              placeholder="Birth Place"
              value={formValues.birth_place || ''}
              onChange={e => updateFormValues('birth_place', e)}
            />
          </div>
          <div className={styles.formGroup}>
            <label>Sex *</label>
            <SexSelect sex={formValues.sex as MemberSex} setSex={setSex} />
          </div>
          <div className={styles.formGroup}>
            <label>Parent</label>
            <input
              type="text"
              placeholder="Enter Full Name"
              value={formValues.parents?.[0] || ''}
              onChange={e => {
                const value = e.target.value;
                setFormValues(prev => ({
                  ...prev,
                  parents: [value, prev.parents?.[1] ?? ''],
                }));
              }}
            />
          </div>
          <div className={styles.formGroup}>
            <label>Parent</label>
            <input
              type="text"
              placeholder="Enter Full Name"
              value={formValues.parents?.[1] || ''}
              onChange={e => {
                const value = e.target.value;
                setFormValues(prev => ({
                  ...prev,
                  parents: [prev.parents?.[0] ?? '', value],
                }));
              }}
            />
          </div>
        </div>
        <div className={styles.actions}>
          <Link href={`/members/${memberId}`}>Cancel</Link>
          <button
            onClick={confirmMemberEdit}
            disabled={!isValid() || !hasChanges}>
            Update
          </button>
          <ApprovalRequestButton
            action={ApprovalRequestAction.MemberDelete}
            name={memberName}
            onError={handleDeleteError}
            onSuccess={handleDeleteRequested}
            targetId={memberId}
          />
        </div>
      </div>
      <ConfirmModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={saveEditedMember}>
        <MemberFormConfirmation data={formValues} />
      </ConfirmModal>
      <ConfirmModal isOpen={!!error} isError onClose={closeError}>
        <p>{error?.message}</p>
      </ConfirmModal>
    </div>
  );
};

export default withAdminCheck(EditMember);
