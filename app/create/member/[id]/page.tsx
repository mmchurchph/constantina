'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

import type { Member } from '@mmchurchph/types';

import { DateSelect } from '@/components/DateSelect';
import { Loading } from '@/components/Loading';
import { MemberFormConfirmation } from '@/components/MemberFormConfirmation';
import { ConfirmModal } from '@/components/Modal';
import { SexSelect } from '@/components/SexSelect';
import { SuffixSelect } from '@/components/SuffixSelect';
import { API_URLS } from '@/constants/api';
import { MemberSex, MemberSuffix } from '@/constants/member';
import { REGISTRY_NUMBER_PATTERN } from '@/constants/registry';
import { useData, useFetch } from '@/hooks';
import { withAdminCheck } from '@/lib/helpers';
import { ModalError } from '@/types/modal';

import styles from './CreateMember.module.scss';

const CreateMember = () => {
  const params = useParams();
  const router = useRouter();

  const { isLoading, fetchPost } = useFetch();
  const { admin } = useData();

  const registryNumber = params.id as string;
  const today = new Date();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [error, setError] = useState<ModalError | null>(null);

  const [birthday, setBirthday] = useState({
    month: today.getMonth() + 1,
    day: today.getDate(),
    year: today.getFullYear(),
  });

  const [formValues, setFormValues] = useState<Partial<Member>>({
    birth_date: new Date(birthday.year, birthday.month - 1, birthday.day),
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
    [],
  );

  const setBirthDate = useCallback((type: string, value: number) => {
    setBirthday(prev => {
      const updated = { ...prev, [type]: value };
      setFormValues(f => ({
        ...f,
        birth_date: new Date(updated.year, updated.month - 1, updated.day),
      }));
      return updated;
    });
  }, []);

  const setSex = useCallback((sex: MemberSex) => {
    setFormValues(prev => ({ ...prev, sex }));
  }, []);

  const setSuffix = useCallback((suffix: MemberSuffix) => {
    setFormValues(prev => ({ ...prev, suffix }));
  }, []);

  const isValid = useCallback(() => {
    const { first_name, last_name, birth_date, sex } = formValues;
    return !!first_name && !!last_name && !!birth_date && !!sex;
  }, [formValues]);

  const getFormData = useCallback(() => {
    return {
      ...formValues,
      registry_number: registryNumber ?? undefined,
      suffix:
        formValues.suffix !== MemberSuffix.NONE ? formValues.suffix : undefined,
    };
  }, [formValues, registryNumber]);

  const registerMember = useCallback(async () => {
    if (!admin) {
      return setError({ message: 'Admin access is required.', redirectTo: '/' });
    }

    setIsSubmitting(true);

    const updatedFormValues = getFormData();

    const member = await fetchPost<Member>(API_URLS.MEMBERS, {
      admin,
      payload: updatedFormValues,
    });

    if (member) {
      router.push(`/members/${member.member_id}`);
    } else {
      setError({
        message: 'Failed to register member. Please try again later.',
        redirectTo: '/create',
      });

      setIsSubmitting(false);
    }
  }, [admin, fetchPost, getFormData, router, setError, setIsSubmitting]);

  const confirmMemberRegistration = useCallback(() => {
    if (!admin) {
      return setError({ message: 'Admin access is required.', redirectTo: '/' });
    }

    setIsConfirmOpen(true);
  }, [admin, setError, setIsConfirmOpen]);

  const closeError = useCallback(() => {
    if (error) router.push(error.redirectTo);

    setError(null);
  }, [error, router, setError]);

  useEffect(() => {
    if (!registryNumber || !REGISTRY_NUMBER_PATTERN.test(registryNumber)) {
      router.push('/create');
    }
  }, [registryNumber, router]);

  if (isLoading || isSubmitting) return <Loading />;

  if (!registryNumber || !REGISTRY_NUMBER_PATTERN.test(registryNumber)) {
    return <Loading />;
  }

  return (
    <div className={styles.createMember}>
      <h1>Register Member</h1>
      <div className={styles.form}>
        <div className={styles.formGroup}>
          <label>First Name *</label>
          <input
            type="text"
            placeholder="First Name"
            autoFocus
            onChange={e => updateFormValues('first_name', e)}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Middle Name</label>
          <input
            type="text"
            placeholder="Middle Name"
            onChange={e => updateFormValues('middle_name', e)}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Last Name *</label>
          <input
            type="text"
            placeholder="Last Name"
            onChange={e => updateFormValues('last_name', e)}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Suffix</label>
          <SuffixSelect
            suffix={formValues.suffix as MemberSuffix}
            setSuffix={setSuffix}
          />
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
        <Link href="/create">Cancel</Link>
        <button
          onClick={confirmMemberRegistration}
          disabled={!isValid() || isLoading || isSubmitting}>
          Submit
        </button>
      </div>
      <ConfirmModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={registerMember}>
        <MemberFormConfirmation data={getFormData()} />
      </ConfirmModal>
      <ConfirmModal isOpen={!!error} isError onClose={closeError}>
        <p>{error?.message}</p>
      </ConfirmModal>
    </div>
  );
};

export default withAdminCheck(CreateMember);
