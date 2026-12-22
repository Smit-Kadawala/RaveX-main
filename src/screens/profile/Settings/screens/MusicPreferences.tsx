import React from 'react';
import type { PreferenceOption } from '$api/auth';
import {
  SettingsDescription,
  SettingsError,
  SettingsRow,
  SettingsSection,
} from '../components/SettingsPrimitives';
import type { SettingsPage } from '../settingsTypes';
import { useTaste } from '../useTaste';

const summary = (options: PreferenceOption[] = [], empty: string) => {
  const names = options.filter(item => item.selected).map(item => item.name);
  const more = names.length > 2 ? ` +${names.length - 2}` : '';
  return names.slice(0, 2).join(', ') + more || empty;
};

export function MusicPreferences({
  open,
}: {
  open: (page: SettingsPage) => void;
}) {
  const { query, taste } = useTaste();
  if (query.isError && !taste)
    return (
      <SettingsError
        onRetry={() => void query.refetch()}
        text="Couldn’t load your music preferences."
      />
    );
  return (
    <>
      <SettingsDescription>
        Explore puts events with your genres and artists first in For You.
      </SettingsDescription>
      <SettingsSection title="MUSIC">
        <SettingsRow
          loading={query.isLoading}
          onPress={() => open('genres')}
          title="Music Genres"
          value={summary(taste?.genres, 'Choose genres')}
        />
        <SettingsRow
          loading={query.isLoading}
          onPress={() => open('artists')}
          title="Artists"
          value={summary(taste?.artists, 'Choose artists')}
        />
      </SettingsSection>
    </>
  );
}
