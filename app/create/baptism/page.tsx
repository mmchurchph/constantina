'use client';

import { redirect } from 'next/navigation';
import { useCallback, useState } from 'react';

import { DateSelect } from '@/components/DateSelect';
import { OfficiantSelect } from '@/components/OfficiantSelect';

import { API_URLS } from '@/constants/api';
import { useFetch, useData } from '@/hooks';
import { BaptismDocument } from '@/types/records';

import styles from './CreateBaptism.module.scss';

const CreateBaptism = () => {
  const { isLoading, fetchPost } = useFetch();
  const { admin, member, officiants, registryNumber } = useData();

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
    []
  );

  const updateGodparents = (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>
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
        recordDate.day
      );

      setFormValues(prev => ({ ...prev, recordDate: updatedRecordDate }));
    },
    [recordDate]
  );

  const setOfficiantId = useCallback((officiantId: string) => {
    setFormValues(prev => ({ ...prev, officiantId }));
  }, []);

  const isValid = useCallback(() => {
    const { officiantId, recordDate } = formValues;
    return !!officiantId && !!recordDate;
  }, [formValues]);

  const createBaptism = useCallback(async () => {
    if (!admin) return;

    const updatedFormValues = {
      ...formValues,
      memberId: member!.memberId,
    };

    const baptism = await fetchPost<BaptismDocument>(
      `${API_URLS.RECORDS}/baptism`,
      { admin, payload: updatedFormValues }
    );

    if (baptism) setRecordId(baptism.recordId);
  }, [admin, fetchPost, formValues, member]);

  if (!admin) return redirect('/');
  if (!registryNumber || !member) return redirect('/create');
  if (isLoading) return <div>Loading...</div>;
  if (officiants.length === 0) return <div>Error: No Officiants Found.</div>;
  if (recordId) redirect(`/members/${member.memberId}`);

  return (
    <div className={styles.createBaptism}>
      <h1>Add Baptism</h1>
      <p>
        For Member: {member.lastName}, {member.firstName} {member.middleName}{' '}
        {member.suffix}
      </p>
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
          <DateSelect date={recordDate} setDate={setBaptismDate} />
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
      <button onClick={createBaptism} disabled={!isValid() || isLoading}>
        Submit
      </button>
    </div>
  );
};

export default CreateBaptism;
