'use client';

import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

import { DateSelect } from '@/components/DateSelect';
import { Loading } from '@/components/Loading';
import { MemberRecordConfirmation } from '@/components/MemberRecordConfirmation';
import { OfficiantSelect } from '@/components/OfficiantSelect';

import { API_URLS } from '@/constants/api';
import { RecordType } from '@/enums/records';
import { formatMemberName, formatOfficiantNameById } from '@/lib/helpers';
import { useData, useFetch } from '@/hooks';
import { withAdminCheck } from '@/lib/helpers';
import { ConfirmationDocument } from '@/types/records';

import styles from '../EditConfirmation.module.scss';

const EditConfirmation = () => {
  const params = useParams();
  const router = useRouter();

  const recordId = params.id as string;
  const today = new Date();

  const { fetchGet, fetchPatch, isLoading } = useFetch();
  const { admin, member, officiants, updateStateModal } = useData();

  const [isRecordVerified, setIsRecordVerified] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [recordDate, setRecordDate] = useState({
    month: today.getMonth() + 1,
    day: today.getDate(),
    year: today.getFullYear(),
  });

  const [formValues, setFormValues] = useState<Partial<ConfirmationDocument>>({
    recordDate: new Date(recordDate.year, recordDate.month - 1, recordDate.day),
    godparents: [],
  });

  const updateFormValues = useCallback(
    (type: string, e: React.ChangeEvent<HTMLInputElement>) => {
      const updatedValue = e.target.value;
      const isNumber = e.target.type === 'number';
      const parsedValue =
        updatedValue !== ''
          ? isNumber
            ? parseInt(updatedValue)
            : updatedValue
          : undefined;

      setFormValues(prev => ({
        ...prev,
        [type]: parsedValue,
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

  const setRecordDateCallback = useCallback((type: string, value: number) => {
    setRecordDate(prev => {
      const updatedRecordDate = { ...prev, [type]: value };
      const updatedDate = new Date(
        updatedRecordDate.year,
        updatedRecordDate.month - 1,
        updatedRecordDate.day,
      );

      setFormValues(prevForm => ({ ...prevForm, recordDate: updatedDate }));

      return updatedRecordDate;
    });
  }, []);

  const setOfficiant = useCallback((officiantId: string) => {
    setFormValues(prev => ({ ...prev, officiantId }));
  }, []);

  const isValid = useCallback(() => {
    const { officiantId, recordDate } = formValues;
    return !!officiantId && !!recordDate;
  }, [formValues]);

  const saveEditedRecord = useCallback(async () => {
    if (!admin) {
      return updateStateModal({
        isOpen: true,
        isError: true,
        content: <p>Admin access is required.</p>,
        onConfirm: () => router.push('/'),
      });
    }

    setIsSubmitting(true);

    const record = await fetchPatch<ConfirmationDocument>(
      `${API_URLS.RECORDS}/confirmation/${recordId}`,
      formValues,
    );

    if (record) {
      router.push(`/members/${record.memberId}`);
    } else {
      updateStateModal({
        isOpen: true,
        isError: true,
        content: (
          <div>
            Failed to update confirmation record. Please try again later.
          </div>
        ),
        onConfirm: () => router.push('/'),
      });
      setIsSubmitting(false);
    }
  }, [admin, fetchPatch, recordId, router, updateStateModal, formValues]);

  const confirmRecordEdit = useCallback(async () => {
    if (!admin) {
      return updateStateModal({
        isOpen: true,
        isError: true,
        content: <p>Admin access is required.</p>,
        onConfirm: () => router.push('/'),
      });
    }

    updateStateModal({
      isOpen: true,
      isError: false,
      content: (
        <MemberRecordConfirmation
          type={RecordType.Confirmation}
          data={formValues}
          memberName={member ? formatMemberName(member) : 'Unknown'}
          officiantName={formatOfficiantNameById(
            officiants,
            formValues.officiantId!,
          )}
        />
      ),
      onConfirm: saveEditedRecord,
    });
  }, [admin, saveEditedRecord, router, updateStateModal]);

  useEffect(() => {
    if (isRecordVerified) return;

    setIsRecordVerified(true);

    if (!member) return router.push('/');

    const verifyRecord = async () => {
      const recordData = await fetchGet<ConfirmationDocument>(
        `${API_URLS.RECORDS}/confirmation/${recordId}`,
      );

      if (!recordData) return router.push('/');

      const date = new Date(recordData.recordDate);

      setRecordDate({
        month: date.getMonth() + 1,
        day: date.getDate(),
        year: date.getFullYear(),
      });

      setFormValues(prev => ({
        ...prev,
        recordBook: recordData.recordBook,
        recordBookPage: recordData.recordBookPage,
        recordBookLine: recordData.recordBookLine,
        officiantId: recordData.officiantId,
        recordDate: date,
        godparents: recordData.godparents || [],
      }));
    };

    verifyRecord();
  }, [fetchGet, isRecordVerified, recordId, router, member]);

  if (!isRecordVerified || isLoading || isSubmitting) return <Loading />;

  return (
    <div className={styles.editConfirmation}>
      <h1>Edit Confirmation Record</h1>
      <div className={styles.form}>
        <div className={styles.formGroup}>
          <label>Record Date *</label>
          <DateSelect date={recordDate} setDate={setRecordDateCallback} />
        </div>
        <div className={styles.formGroup}>
          <label>Record Book</label>
          <input
            type="number"
            placeholder="Record Book"
            value={formValues.recordBook?.toString() || ''}
            onChange={e => {
              updateFormValues('recordBook', e);
            }}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Record Book Page</label>
          <input
            type="number"
            placeholder="Record Book Page"
            value={formValues.recordBookPage?.toString() || ''}
            onChange={e => {
              updateFormValues('recordBookPage', e);
            }}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Record Book Line</label>
          <input
            type="number"
            placeholder="Record Book Line"
            value={formValues.recordBookLine?.toString() || ''}
            onChange={e => {
              updateFormValues('recordBookLine', e);
            }}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Officiant *</label>
          <OfficiantSelect
            officiants={officiants || []}
            selected={formValues.officiantId || ''}
            setOfficiant={setOfficiant}
          />
        </div>
        {formValues.godparents!.map((_g, index) => (
          <div className={styles.formGroup} key={index}>
            <label>Godparent</label>
            <input
              type="text"
              placeholder="Enter Full Name"
              value={_g}
              onChange={e => {
                updateGodparents(index, e);
              }}
            />
          </div>
        ))}
      </div>
      <button onClick={confirmRecordEdit} disabled={!isValid()}>
        Update
      </button>
    </div>
  );
};

export default withAdminCheck(EditConfirmation);
