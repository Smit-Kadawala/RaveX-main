import React from 'react';
import { StyleSheet } from 'react-native';
import { useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import { ScreenWrapper } from '../../../components/ScreenWrapper';
import type { MainStackParamList } from '../../../navigation/types';
import { ProfileView } from '../Profile/ProfileView';

export const UserProfileScreen = () => {
  const route = useRoute<RouteProp<MainStackParamList, 'UserProfile'>>();
  const { handle, userId } = route.params;
  return (
    <ScreenWrapper style={styles.screen}>
      <ProfileView
        fallbackUserId={userId}
        handleOrId={handle || userId || ''}
        showBack
      />
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  screen: { backgroundColor: '#07080B' },
});
