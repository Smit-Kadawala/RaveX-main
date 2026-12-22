import React from 'react';
import { SettingsRow, SettingsSection } from '../components/SettingsPrimitives';
import { openLegalDocument } from '../../../../utils/legalDocuments';
import type { SettingsPage } from '../settingsTypes';

export function SafetySupport({
  open,
}: {
  open: (page: SettingsPage) => void;
}) {
  return (
    <>
      <SettingsSection title="SAFETY">
        <SettingsRow
          title="Report a Safety Concern"
          subtitle="Send a report directly to RaveX"
          onPress={() => open('reportSafety')}
        />
        <SettingsRow
          title="Child Safety Standards"
          subtitle="Our rules and how to report concerns"
          onPress={() => open('childSafety')}
        />
      </SettingsSection>
      <SettingsSection title="SUPPORT">
        <SettingsRow
          title="Contact Support"
          subtitle="Write to the RaveX team on ravex.live"
          onPress={() => void openLegalDocument('contact')}
        />
      </SettingsSection>
    </>
  );
}
