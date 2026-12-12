'use client';

import { Avatar, AvatarGroup } from '@keo/ui';

const TEAM = ['سارا احمدی', 'علی رضایی', 'مریم کریمی', 'نیما صادقی', 'پریسا نوری', 'کیان موسوی'];

export default function AvatarsDemo() {
  return (
    <>
      <Avatar name="سارا احمدی" size="lg" />
      <AvatarGroup max={4} aria-label="اعضای تیم">
        {TEAM.map((name) => (
          <Avatar key={name} name={name} />
        ))}
      </AvatarGroup>
    </>
  );
}
