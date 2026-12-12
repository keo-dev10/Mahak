'use client';

import { Checkbox } from '@keo/ui';
import { useState } from 'react';

const TOPICS = ['اخبار', 'آموزش', 'رویدادها'];

export default function CheckboxDemo() {
  const [chosen, setChosen] = useState<string[]>(['آموزش']);
  const all = chosen.length === TOPICS.length;

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-semibold">موضوع‌های خبرنامه</legend>
      <Checkbox
        label="همه"
        checked={all}
        indeterminate={chosen.length > 0 && !all}
        onChange={(event) => setChosen(event.target.checked ? TOPICS : [])}
      />
      {TOPICS.map((topic) => (
        <Checkbox
          key={topic}
          label={topic}
          description={topic === 'آموزش' ? 'هفته‌ای یک ایمیل' : undefined}
          checked={chosen.includes(topic)}
          onChange={(event) =>
            setChosen((current) => (event.target.checked ? [...current, topic] : current.filter((item) => item !== topic)))
          }
        />
      ))}
    </fieldset>
  );
}
