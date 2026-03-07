'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

import { DateSelect } from '@/components/DateSelect';
import { MemberRecordConfirmation } from '@/components/MemberRecordConfirmation';
import { OfficiantSelect } from '@/components/OfficiantSelect';

import { Loading } from '@/components/Loading';
import { API_URLS } from '@/constants/api';
import { RecordType } from '@/enums/records';
import { useFetch, useData } from '@/hooks';
import { BaptismDocument } from '@/types/records';

import {
  formatMemberName,
  formatOfficiantNameById,
  withAdminCheck,
} from '@/lib/helpers';

import styles from './CreateBaptism.module.scss';

const CreateBaptism = () => {
  const router = useRouter();

  const { isLoading, fetchPost } = useFetch();
  const { admin, member, officiants, updateStateModal } = useData();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [recordId, setRecordId] = useState<string | null>(null);

  const today = new Date();

  const [recordDate, setRecordDate] = useState({
    month: today.getMonth() + 1,
    day: today.getDate(),
    year: today.getFullYear(),
  });

  const [formValues, setFormValues] = useState<Partial<BaptismDocument>>({
    ...(officiants[0] && { officiantId: officiants[0].officiantId }),
    recordDate: new Date(recordDate.year, recordDate.month - 1, recordDate.day),
    godparents: Array(4).fill(''),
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

  const updateGodparents = (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const updatedGodparents = [...formValues.godparents!];
    updatedGodparents[index] = e.target.value.trim();
    setFormValues(prev => ({ ...prev, godparents: updatedGodparents }));
  };

  const setBaptismDate = useCallback(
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
    return {
      ...formValues,
      memberId: member!.memberId,
    };
  }, [formValues, member]);

  const createBaptism = useCallback(async () => {
    if (!admin) {
      return updateStateModal({
        isOpen: true,
        isError: true,
        content: <p>Admin access is required.</p>,
        onConfirm: () => router.push('/'),
      });
    }

    setIsSubmitting(true);

    const updatedFormValues = getFormData();

    const baptism = await fetchPost<BaptismDocument>(
      `${API_URLS.RECORDS}/baptism`,
      { admin, payload: updatedFormValues },
    );

    if (baptism) {
      setRecordId(baptism.recordId);
    } else {
      updateStateModal({
        isOpen: true,
        isError: true,
        content: (
          <p>Failed to create Baptism record. Please try again later.</p>
        ),
        onConfirm: () => router.push('/create'),
      });
    }
  }, [admin, fetchPost, getFormData, router, updateStateModal]);

  const confirmBaptismCreation = useCallback(async () => {
    if (!admin) {
      return updateStateModal({
        isOpen: true,
        isError: true,
        content: <p>Admin access is required.</p>,
        onConfirm: () => router.push('/'),
      });
    }

    const updatedFormValues = getFormData();

    updateStateModal({
      isOpen: true,
      isError: false,
      content: (
        <MemberRecordConfirmation
          type={RecordType.Baptism}
          data={updatedFormValues}
          memberName={formatMemberName(member!)}
          officiantName={formatOfficiantNameById(
            officiants,
            formValues.officiantId!,
          )}
        />
      ),
      onConfirm: createBaptism,
    });
  }, [
    admin,
    createBaptism,
    getFormData,
    formValues.officiantId,
    member,
    officiants,
    router,
    updateStateModal,
  ]);

  useEffect(() => {
    if (!member) return router.push('/create');
    if (recordId) router.push(`/members/${member.memberId}`);
  }, [recordId, member, router]);

  if (!member || recordId || isLoading || isSubmitting) {
    return <Loading />;
  }

  if (officiants.length === 0) return <div>Error: No Officiants Found.</div>;

  return (
    <div className={styles.createBaptism}>
      <h1>Add Baptism</h1>
      <p>For Member: {formatMemberName(member)}</p>
      <div className={styles.form}>
        <div className={styles.formGroup}>
          <label>Officiant *</label>
          <OfficiantSelect
            officiants={officiants}
            selected={formValues.officiantId || officiants[0].officiantId}
            setOfficiant={setOfficiantId}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Baptism Date *</label>
          <DateSelect
            date={recordDate}
            setDate={setBaptismDate}
            startYear={new Date(member.birthDate).getFullYear()}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Record Book No.</label>
          <input
            type="number"
            onChange={e => {
              updateFormValues('recordBook', e);
            }}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Record Book Page</label>
          <input
            type="number"
            onChange={e => {
              updateFormValues('recordBookPage', e);
            }}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Record Book Line</label>
          <input
            type="number"
            onChange={e => {
              updateFormValues('recordBookLine', e);
            }}
          />
        </div>
        {formValues.godparents!.map((_g, index) => (
          <div className={styles.formGroup} key={index}>
            <label>Godparent</label>
            <input
              type="text"
              placeholder="Enter Full Name"
              onChange={e => {
                updateGodparents(index, e);
              }}
            />
          </div>
        ))}
      </div>
      <button
        onClick={confirmBaptismCreation}
        disabled={!isValid() || isLoading || isSubmitting}>
        Submit
      </button>
    </div>
  );
};

export default withAdminCheck(CreateBaptism);
