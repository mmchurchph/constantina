'use client';

import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

import { DateSelect } from '@/components/DateSelect';
import { Loading } from '@/components/Loading';
import { MemberFormConfirmation } from '@/components/MemberFormConfirmation';
import { SexSelect } from '@/components/SexSelect';
import { SuffixSelect } from '@/components/SuffixSelect';

import { API_URLS } from '@/constants/api';
import { MemberSex, MemberSuffix } from '@/enums/member';
import { useData, useFetch } from '@/hooks';
import { withAdminCheck } from '@/lib/helpers';
import { MemberDocument } from '@/types/member';

import styles from './EditMember.module.scss';

const EditMember = () => {
  const params = useParams();
  const router = useRouter();

  const memberId = params.id as string;
  const today = new Date();

  const { fetchGet, fetchPatch, isLoading } = useFetch();
  const { admin, member, updateStateMember, updateStateModal } = useData();

  const [isMemberVerified, setIsMemberVerified] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    [],
  );

  const setBirthDate = useCallback((type: string, value: number) => {
    setBirthday(prev => {
      const updatedBirthday = { ...prev, [type]: value };
      const updatedBirthDate = new Date(
        updatedBirthday.year,
        updatedBirthday.month - 1,
        updatedBirthday.day,
      );

      setFormValues(prevForm => ({ ...prevForm, birthDate: updatedBirthDate }));

      return updatedBirthday;
    });
  }, []);

  const setSex = useCallback((sex: MemberSex) => {
    setFormValues(prev => ({ ...prev, sex }));
  }, []);

  const setSuffix = useCallback((suffix: MemberSuffix) => {
    setFormValues(prev => ({
      ...prev,
      suffix: suffix === MemberSuffix.NONE ? undefined : suffix,
    }));
  }, []);

  const isValid = useCallback(() => {
    const { firstName, lastName, birthDate, sex } = formValues;
    return !!firstName && !!lastName && !!birthDate && !!sex;
  }, [formValues]);

  const saveEditedMember = useCallback(async () => {
    if (!admin) {
      return updateStateModal({
        isOpen: true,
        isError: true,
        content: <p>Admin access is required.</p>,
        onConfirm: () => router.push('/'),
      });
    }

    setIsSubmitting(true);

    const member = await fetchPatch<MemberDocument>(
      `${API_URLS.MEMBERS}/${memberId}`,
      formValues,
    );

    if (member) {
      updateStateMember(member);
      router.push(`/members/${member.memberId}`);
    } else {
      updateStateModal({
        isOpen: true,
        isError: true,
        content: <div>Failed to update member. Please try again later.</div>,
        onConfirm: () => router.push('/'),
      });
      setIsSubmitting(false);
    }
  }, [
    admin,
    fetchPatch,
    memberId,
    router,
    updateStateMember,
    updateStateModal,
    formValues,
  ]);

  const confirmMemberEdit = useCallback(async () => {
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
      content: <MemberFormConfirmation data={formValues} />,
      onConfirm: saveEditedMember,
    });
  }, [admin, formValues, saveEditedMember, router, updateStateModal]);

  useEffect(() => {
    if (isMemberVerified) return;

    setIsMemberVerified(true);

    const verifyMember = async () => {
      const memberData = await fetchGet<MemberDocument>(
        `${API_URLS.MEMBERS}/${memberId}`,
      );

      if (!memberData) return router.push('/');

      updateStateMember(memberData);

      const birthDate = new Date(memberData.birthDate);

      setBirthday({
        month: birthDate.getMonth() + 1,
        day: birthDate.getDate(),
        year: birthDate.getFullYear(),
      });

      setFormValues(prev => ({
        ...prev,
        registryNumber: memberData.registryNumber,
        firstName: memberData.firstName,
        middleName: memberData.middleName,
        lastName: memberData.lastName,
        suffix: memberData.suffix,
        birthDate: birthDate,
        birthPlace: memberData.birthPlace,
        sex: memberData.sex,
        parent1: memberData.parent1,
        parent2: memberData.parent2,
      }));
    };

    verifyMember();
  }, [fetchGet, isMemberVerified, member, memberId, router, updateStateMember]);

  if (!isMemberVerified || isLoading || isSubmitting) return <Loading />;

  return (
    <div className={styles.editMember}>
      <h1>Edit Member</h1>
      <div className={styles.form}>
        <div className={styles.formGroup}>
          <label>First Name *</label>
          <input
            type="text"
            placeholder="First Name"
            value={formValues.firstName || ''}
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
            value={formValues.middleName || ''}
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
            value={formValues.lastName || ''}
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
            value={formValues.birthPlace || ''}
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
            value={formValues.parent1 || ''}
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
            value={formValues.parent2 || ''}
            onChange={e => {
              updateFormValues('parent2', e);
            }}
          />
        </div>
      </div>
      <button onClick={confirmMemberEdit} disabled={!isValid()}>
        Update
      </button>
    </div>
  );
};

export default withAdminCheck(EditMember);
