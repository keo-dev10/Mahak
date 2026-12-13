'use client';

import { Button } from '@keo/ui';

export default function ButtonAsLink() {
  return (
    <Button asChild variant="secondary">
      <a href="https://github.com/Keo-dev10/Mahak">مشاهده در GitHub</a>
    </Button>
  );
}
