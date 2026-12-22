import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { OnboardingStackParamList } from './types';
import { ProfileSetupScreen } from '../screens/onboarding/ProfileSetup';
import { FrequenciesScreen } from '../screens/onboarding/Frequencies';
import { EventModeScreen } from '../screens/onboarding/EventMode';
import { EnergyDialScreen } from '../screens/onboarding/EnergyDial';
import { MustHavesScreen } from '../screens/onboarding/MustHaves';
import { CrewRoleScreen } from '../screens/onboarding/CrewRole';

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

export const OnboardingStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
      initialRouteName="Frequencies"
    >
      <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
      <Stack.Screen name="Frequencies" component={FrequenciesScreen} />
      <Stack.Screen name="EventMode" component={EventModeScreen} />
      <Stack.Screen name="EnergyDial" component={EnergyDialScreen} />
      <Stack.Screen name="MustHaves" component={MustHavesScreen} />
      <Stack.Screen name="CrewRole" component={CrewRoleScreen} />
    </Stack.Navigator>
  );
};
