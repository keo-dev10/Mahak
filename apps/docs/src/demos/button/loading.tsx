'use client';

import { Button } from '@keo/ui';
import { useState } from 'react';

export default function ButtonLoading() {
  const [loading, setLoading] = useState(false);

  const save = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1800);
  };

  return (
    <Button loading={loading} loadingLabel="در حال ذخیره" onClick={save}>
      ذخیره
    </Button>
  );
}
