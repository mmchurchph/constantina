'use client';

import { redirect, useParams } from 'next/navigation';
import { useCallback, useState } from 'react';

import { DateSelect } from '@/components/DateSelect';
import { MemberFormConfirmation } from '@/components/MemberFormConfirmation';
import { SexSelect } from '@/components/SexSelect';
import { SuffixSelect } from '@/components/SuffixSelect';

import { API_URLS } from '@/constants/api';
import { MemberSex, MemberSuffix } from '@/enums/member';
import { useData, useFetch } from '@/hooks';
import { withAdminCheck } from '@/lib/helpers';
import { MemberDocument } from '@/types/member';

import styles from './CreateMember.module.scss';

const CreateMember = () => {
  const params = useParams();
  const registryNumber = params.id as string;

  const { isLoading, fetchPost } = useFetch();
  const { admin, member, updateStateMember, updateStateModal } = useData();

  const today = new Date();

  const [birthday, setBirthday] = useState({
    month: today.getMonth() + 1,
    day: today.getDate(),
    year: today.getFullYear(),
  });

  const [formValues, setFormValues] = useState<Partial<MemberDocument>>({
    suffix: MemberSuffix.NONE,
    birthDate: new Date(birthday.year, birthday.month - 1, birthday.day),
    sex: MemberSex.F,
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

  const setBirthDate = useCallback(
    async (type: string, value: number) => {
      await setBirthday(prev => ({ ...prev, [type]: value }));

      const updatedBirthDate = new Date(
        birthday.year,
        birthday.month - 1,
        birthday.day
      );

      setFormValues(prev => ({ ...prev, birthDate: updatedBirthDate }));
    },
    [birthday]
  );

  const setSex = useCallback((sex: MemberSex) => {
    setFormValues(prev => ({ ...prev, sex }));
  }, []);

  const setSuffix = useCallback((suffix: MemberSuffix) => {
    setFormValues(prev => ({ ...prev, suffix }));
  }, []);

  const isValid = useCallback(() => {
    const { firstName, lastName, birthDate, sex } = formValues;
    return !!firstName && !!lastName && !!birthDate && !!sex;
  }, [formValues]);

  const getFormData = useCallback(() => {
    return {
      ...formValues,
      registryNumber: registryNumber ?? undefined,
      suffix:
        formValues.suffix !== MemberSuffix.NONE ? formValues.suffix : undefined,
    };
  }, [formValues, registryNumber]);

  const registerMember = useCallback(async () => {
    if (!admin) return;

    const updatedFormValues = getFormData();

    const member = await fetchPost<MemberDocument>(API_URLS.MEMBERS, {
      admin,
      payload: updatedFormValues,
    });

    updateStateMember(member);
  }, [admin, fetchPost, getFormData, updateStateMember]);

  const confirmMemberRegistration = useCallback(async () => {
    if (!admin) return;

    const updatedFormValues = getFormData();

    console.log('form values', updatedFormValues);

    updateStateModal({
      isOpen: true,
      content: <MemberFormConfirmation data={updatedFormValues} />,
      onConfirm: registerMember,
    });
  }, [admin, getFormData, registerMember, updateStateModal]);

  if (!registryNumber || !/^\d{4}-\d{5}$/.test(registryNumber)) {
    return redirect('/create');
  }

  if (member) return redirect(`/members/${member.memberId}`);

  return (
    <div className={styles.createMember}>
      <h1>Register Member</h1>
      <div className={styles.form}>
        <div className={styles.formGroup}>
          <label>First Name *</label>
          <input
            type="text"
            placeholder="First Name"
            onChange={e => {
              updateFormValues('firstName', e);
            }}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Middle Name</label>
          <input
            type="text"
            placeholder="Middle Name"
            onChange={e => {
              updateFormValues('middleName', e);
            }}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Last Name *</label>
          <input
            type="text"
            placeholder="Last Name"
            onChange={e => {
              updateFormValues('lastName', e);
            }}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Suffix</label>
          <SuffixSelect suffix={formValues.suffix!} setSuffix={setSuffix} />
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
            onChange={e => {
              updateFormValues('birthPlace', e);
            }}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Sex *</label>
          <SexSelect sex={formValues.sex!} setSex={setSex} />
        </div>
        <div className={styles.formGroup}>
          <label>Parent</label>
          <input
            type="text"
            placeholder="Enter Full Name"
            onChange={e => {
              updateFormValues('parent1', e);
            }}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Parent</label>
          <input
            type="text"
            placeholder="Enter Full Name"
            onChange={e => {
              updateFormValues('parent2', e);
            }}
          />
        </div>
      </div>
      <button
        onClick={() => confirmMemberRegistration()}
        disabled={!isValid() || isLoading}>
        Submit
      </button>
    </div>
  );
};

export default withAdminCheck(CreateMember);
