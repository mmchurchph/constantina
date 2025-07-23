'use client';

import { useCallback, useState } from 'react';

import { DateSelect } from '@/components/DateSelect';
import { SexSelect } from '@/components/SexSelect';
import { SuffixSelect } from '@/components/SuffixSelect';

import { API_URLS } from '@/constants/api';
import { MemberSex, MemberSuffix } from '@/enums/member';
import { useApi } from '@/hooks';
import { MemberData, MemberDocument } from '@/types/member';

const CreateRecord = () => {
  const today = new Date();

  const { isLoading, fetchGet, fetchPost } = useApi();

  const [birthday, setBirthday] = useState({
    month: today.getMonth() + 1,
    day: today.getDate(),
    year: today.getFullYear(),
  });

  const [isRegistryChecked, setIsRegistryChecked] = useState<boolean>(false);
  const [formValues, setFormValues] = useState<Partial<MemberDocument>>({});
  const [registryNumber, setRegistryNumber] = useState<string | null>(null);

  const [data, setData] = useState<MemberData>({
    member: null,
    baptism: null,
    confirmation: null,
  });

  const updateRegistryNumber = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setRegistryNumber(e.target.value);
      setFormValues(prev => ({
        ...prev,
        registryNumber: e.target.value,
      }));
    },
    []
  );

  const checkRegistry = useCallback(async () => {
    const memberData = await fetchGet(
      API_URLS.MEMBERS,
      registryNumber!,
      'type=registry'
    );

    setData(memberData);
    setIsRegistryChecked(true);
  }, [fetchGet, registryNumber]);

  const updateFormValues = useCallback(
    (type: string, e: React.ChangeEvent<HTMLInputElement>) => {
      const updatedValue = e.target.value;

      setFormValues(prev => ({
        ...prev,
        ...(updatedValue !== '' && { [type]: e.target.value }),
      }));
    },
    []
  );

  const setBirthDate = useCallback(
    async (type: string, value: number) => {
      await setBirthday(prev => ({ ...prev, [type]: value }));

      const dateString = `${birthday.year}-${birthday.month}-${birthday.day}`;
      const updatedBirthDate = new Date(dateString);

      setFormValues(prev => ({ ...prev, birthDate: updatedBirthDate }));
    },
    [birthday]
  );

  const setSex = useCallback((sex: MemberSex) => {
    setFormValues(prev => ({ ...prev, sex }));
  }, []);

  const setSuffix = useCallback((suffix: MemberSuffix) => {
    setFormValues(prev => ({
      ...prev,
      ...(suffix !== MemberSuffix.NONE && { suffix }),
    }));
  }, []);

  const isValid = useCallback(() => {
    const { firstName, lastName, birthDate, birthPlace, sex } = formValues;
    return !!firstName && !!lastName && !!birthDate && !!birthPlace && !!sex;
  }, [formValues]);

  const registerMember = useCallback(async () => {
    await fetchPost(API_URLS.MEMBERS, { payload: formValues });
  }, [fetchPost, formValues]);

  return (
    <>
      {!isRegistryChecked && (
        <div>
          <h1>Enter Registry Number:</h1>
          <input type="text" onChange={updateRegistryNumber} />
          <button
            onClick={checkRegistry}
            disabled={!registryNumber || registryNumber === '' || isLoading}>
            Submit
          </button>
        </div>
      )}
      {isRegistryChecked && !data.member && (
        <div>
          <h1>Register Member</h1>
          <div>
            <input
              type="text"
              placeholder="First Name"
              onChange={e => {
                updateFormValues('firstName', e);
              }}
            />
            <input
              type="text"
              placeholder="Middle Name"
              onChange={e => {
                updateFormValues('middleName', e);
              }}
            />
            <input
              type="text"
              placeholder="Last Name"
              onChange={e => {
                updateFormValues('lastName', e);
              }}
            />
            <SuffixSelect
              suffix={formValues.suffix || MemberSuffix.NONE}
              setSuffix={setSuffix}
            />
          </div>
          <div>
            <DateSelect date={birthday} setDate={setBirthDate} />
            <input
              type="text"
              placeholder="Birth Place"
              onChange={e => {
                updateFormValues('birthPlace', e);
              }}
            />
            <SexSelect sex={formValues.sex || MemberSex.F} setSex={setSex} />
          </div>
          <div>
            <input
              type="text"
              placeholder="Parent 1 Name"
              onChange={e => {
                updateFormValues('parent1', e);
              }}
            />
            <input
              type="text"
              placeholder="Parent 2 Name"
              onChange={e => {
                updateFormValues('parent2', e);
              }}
            />
          </div>
          <button onClick={registerMember} disabled={!isValid() || isLoading}>
            Submit
          </button>
        </div>
      )}
      {isRegistryChecked && data.member && (
        <div>
          <h1>
            {data.member.lastName}, {data.member.firstName}{' '}
            {data.member.middleName}
          </h1>
        </div>
      )}
    </>
  );
};

export default CreateRecord;
