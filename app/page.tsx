'use client';

import { ChangeEvent, useState } from 'react';
import styles from '@/styles/page.module.scss';

const Home = () => {
  const [code, setCode] = useState<string>('');

  const updateCode = (evt: ChangeEvent<HTMLInputElement>) => {
    setCode(evt.target.value);
  };

  const authenticate = () => {
    // @todo: Fetch admin based on given code
  };

  return (
    <div className={styles.launchpad}>
      <h1>Hello World!</h1>
      <p>Please enter your Admin code:</p>
      <input
        type="text"
        placeholder="Enter code"
        value={code}
        onChange={updateCode}
      />
      <button onClick={authenticate}>Submit</button>
    </div>
  );
};

export default Home;
