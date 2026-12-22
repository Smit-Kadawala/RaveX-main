import React from 'react';
import { SettingsRow, SettingsSection } from '../components/SettingsPrimitives';
import { SETTINGS_COPY } from '../settingsCatalog';
import type { SettingsPage } from '../settingsTypes';

const SECTIONS: { title: string; pages: SettingsPage[] }[] = [
  { title: 'RAVE X EXPERIENCE', pages: ['notifications', 'preferences'] },
  { title: 'PRIVACY & CONNECT', pages: ['privacy', 'location'] },
  { title: 'SUPPORT', pages: ['help', 'safety', 'about'] },
  { title: 'ACCOUNT', pages: ['account', 'logout'] },
];

export const SettingsHome = ({
  open,
}: {
  open: (page: SettingsPage) => void;
}) => (
  <>
    {SECTIONS.map(({ title, pages }) => (
      <SettingsSection key={title} title={title}>
        {pages.map(page => (
          <SettingsRow
            key={page}
            onPress={() => open(page)}
            title={SETTINGS_COPY[page]}
          />
        ))}
      </SettingsSection>
    ))}
  </>
);
