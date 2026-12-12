'use client';

import { Button } from '@keo/ui';

export default function ButtonAsLink() {
  return (
    <Button asChild variant="secondary">
      <a href="https://github.com/Keo/mahak">مشاهده در GitHub</a>
    </Button>
  );
}
