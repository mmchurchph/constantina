'use client';

import { useRouter, useParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

import type { Member } from '@mmchurchph/types';

import { DateSelect } from '@/components/DateSelect';
import { Loading } from '@/components/Loading';
import { MemberRecordConfirmation } from '@/components/MemberRecordConfirmation';
import { OfficiantSelect } from '@/components/OfficiantSelect';

import { API_URLS } from '@/constants/api';
import { RecordType } from '@/enums/records';
import { useFetch, useData, useModal } from '@/hooks';
import { ConfirmationDocument } from '@/types/records';

import {
  formatMemberName,
  formatOfficiantNameById,
  withAdminCheck,
} from '@/lib/helpers';

import styles from './CreateConfirmation.module.scss';

const CreateConfirmation = () => {
  const router = useRouter();
  const params = useParams();

  const id = params.id as string;

  const { isLoading, fetchGet, fetchPost } = useFetch();
  const { admin, officiants } = useData();
  const { setModal } = useModal();

  const [member, setMember] = useState<Member | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [recordId, setRecordId] = useState<string | null>(null);

  const today = new Date();

  const [recordDate, setRecordDate] = useState({
    month: today.getMonth() + 1,
    day: today.getDate(),
    year: today.getFullYear(),
  });

  const [formValues, setFormValues] = useState<Partial<ConfirmationDocument>>({
    ...(officiants[0] && { officiantId: officiants[0].officiant_id }),
    recordDate: new Date(recordDate.year, recordDate.month - 1, recordDate.day),
    godparents: Array(4).fill(''),
  });

  useEffect(() => {
    if (member) return;
    fetchGet<Member>(`${API_URLS.MEMBERS}/${id}`).then(data => {
      if (!data) return router.push('/create');
      setMember(data);
    });
  }, [fetchGet, member, id, router]);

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

  const updateGodparents = (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const updatedGodparents = [...formValues.godparents!];
    updatedGodparents[index] = e.target.value.trim();
    setFormValues(prev => ({ ...prev, godparents: updatedGodparents }));
  };

  const setConfirmationDate = useCallback(
    async (type: string, value: number) => {
      await setRecordDate(prev => ({ ...prev, [type]: value }));

      const updatedRecordDate = new Date(
        recordDate.year,
        recordDate.month - 1,
        recordDate.day,
      );

      setFormValues(prev => ({ ...prev, recordDate: updatedRecordDate }));
    },
    [recordDate],
  );

  const setOfficiantId = useCallback((officiantId: string) => {
    setFormValues(prev => ({ ...prev, officiantId }));
  }, []);

  const isValid = useCallback(() => {
    const { officiantId, recordDate } = formValues;
    return !!officiantId && !!recordDate;
  }, [formValues]);

  const getFormData = useCallback(() => {
    return { ...formValues, memberId: member!.member_id };
  }, [formValues, member]);

  const createConfirmation = useCallback(async () => {
    if (!admin) {
      return setModal({
        isOpen: true,
        isError: true,
        content: <p>Admin access is required.</p>,
        onConfirm: () => router.push('/'),
      });
    }

    setIsSubmitting(true);

    const confirmation = await fetchPost<ConfirmationDocument>(
      `${API_URLS.RECORDS}/confirmation`,
      { admin, payload: getFormData() },
    );

    if (confirmation) {
      setRecordId(confirmation.recordId);
    } else {
      setModal({
        isOpen: true,
        isError: true,
        content: (
          <p>Failed to create Confirmation record. Please try again later.</p>
        ),
        onConfirm: () => router.push('/create'),
      });
    }
  }, [admin, fetchPost, getFormData, router, setModal]);

  const confirmConfirmationCreation = useCallback(async () => {
    if (!admin) {
      return setModal({
        isOpen: true,
        isError: true,
        content: <p>Admin access is required.</p>,
        onConfirm: () => router.push('/'),
      });
    }

    setModal({
      isOpen: true,
      isError: false,
      content: (
        <MemberRecordConfirmation
          type={RecordType.Confirmation}
          data={getFormData()}
          memberName={formatMemberName(member!)}
          officiantName={formatOfficiantNameById(
            officiants,
            formValues.officiantId!,
          )}
        />
      ),
      onConfirm: createConfirmation,
    });
  }, [
    admin,
    createConfirmation,
    getFormData,
    formValues.officiantId,
    member,
    officiants,
    router,
    setModal,
  ]);

  useEffect(() => {
    if (recordId && member) router.push(`/members/${member.member_id}`);
  }, [recordId, member, router]);

  if (!member || recordId || isLoading || isSubmitting) return <Loading />;

  if (officiants.length === 0) return <div>Error: No Officiants Found.</div>;

  return (
    <div className={styles.createConfirmation}>
      <h1>Add Confirmation</h1>
      <p>For Member: {formatMemberName(member)}</p>
      <div className={styles.form}>
        <div className={styles.formGroup}>
          <label>Officiant *</label>
          <OfficiantSelect
            officiants={officiants}
            selected={formValues.officiantId || officiants[0].officiant_id}
            setOfficiant={setOfficiantId}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Confirmation Date *</label>
          <DateSelect
            date={recordDate}
            setDate={setConfirmationDate}
            startYear={new Date(member.birth_date).getFullYear()}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Record Book No.</label>
          <input
            type="number"
            onChange={e => updateFormValues('recordBook', e)}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Record Book Page</label>
          <input
            type="number"
            onChange={e => updateFormValues('recordBookPage', e)}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Record Book Line</label>
          <input
            type="number"
            onChange={e => updateFormValues('recordBookLine', e)}
          />
        </div>
        {formValues.godparents!.map((_g, index) => (
          <div className={styles.formGroup} key={index}>
            <label>Godparent</label>
            <input
              type="text"
              placeholder="Enter Full Name"
              onChange={e => updateGodparents(index, e)}
            />
          </div>
        ))}
      </div>
      <button
        onClick={confirmConfirmationCreation}
        disabled={!isValid() || isLoading || isSubmitting}>
        Submit
      </button>
    </div>
  );
};

export default withAdminCheck(CreateConfirmation);
