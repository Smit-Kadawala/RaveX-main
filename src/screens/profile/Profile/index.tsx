import React from 'react';
import { StyleSheet } from 'react-native';
import { ME } from '$api/profile/hooks';
import { ScreenWrapper } from '../../../components/ScreenWrapper';
import { SwipeContainer } from '../../../components/SwipeContainer';
import { ProfileView } from './ProfileView';

export const ProfileScreen = () => (
  <SwipeContainer>
    <ScreenWrapper style={styles.screen}>
      <ProfileView handleOrId={ME} />
    </ScreenWrapper>
  </SwipeContainer>
);

const styles = StyleSheet.create({
  screen: { backgroundColor: '#07080B' },
});
