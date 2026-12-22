import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MainStackParamList } from './types';

import { BottomTabs } from './BottomTabs';

// Feed
import { GridScreen } from '../screens/feed/Grid';
import { PostDetailsScreen } from '../screens/feed/PostDetails';

// Events
import { EventDetailsScreen } from '../screens/discover/EventDetails';
import { CreateAnnouncementScreen } from '../screens/discover/CreateAnnouncement';
import { AnnouncementDetailsScreen } from '../screens/discover/AnnouncementDetails';
import { NoEventsNearbyScreen } from '../screens/discover/NoEventsNearby';

import { ChooseLocationScreen } from '../screens/discover/ChooseLocation';
import { ExploreEventsScreen } from '../screens/discover/ExploreEvents';
import { ExploreFiltersScreen } from '../screens/discover/ExploreFilters';
import { ExploreSearchScreen } from '../screens/discover/ExploreSearch';

// Live
import { LiveEventScreen } from '../screens/live/LiveEvent';
import { LiveStreamScreen } from '../screens/live/LiveStream';
import { LiveStreamEndedScreen } from '../screens/live/LiveStreamEnded';

// Tribes
import { TribeDetailsScreen } from '../screens/tribes/TribeDetails';
import { TribeJoinedScreen } from '../screens/tribes/TribeJoined';
import { DiscussionScreen } from '../screens/tribes/Discussion';

// Passport
import { PassportEmptyScreen } from '../screens/passport/PassportEmpty';
import { PassportScreen } from '../screens/passport/Passport';
import { PassportEventDetailsScreen } from '../screens/passport/PassportEventDetails';
import { StampDetailsScreen } from '../screens/passport/StampDetails';
import { FirstRaveAchievementScreen } from '../screens/passport/FirstRaveAchievement';

// Messaging
import { ChatScreen } from '../screens/messaging/Chat';
import { ConversationDetailsScreen } from '../screens/messaging/ConversationDetails';
import { MessageRequestsScreen } from '../screens/messaging/MessageRequests';
import { NewMessageScreen } from '../screens/messaging/NewMessage';
import { ChatSearchScreen } from '../screens/messaging/ChatSearch';

// App
import { NotificationsScreen } from '../screens/app/Notifications';
import { NetworkErrorScreen } from '../screens/app/NetworkError';
import { MaintenanceScreen } from '../screens/app/Maintenance';
import { ShareSignalScreen } from '../screens/app/ShareSignal';
import { UploadSignalScreen } from '../screens/app/UploadSignal';
import { SignalOptionsScreen } from '../screens/app/SignalOptions';
import { ProfileConnectionsScreen } from '../screens/profile/ProfileConnections';
import { ExploreFriendsScreen } from '../screens/profile/ExploreFriends';
import { UserProfileScreen } from '../screens/profile/UserProfile';
import { ProfilePostsScreen } from '../screens/profile/ProfilePosts';
import { SettingsScreen } from '../screens/profile/Settings';
import { EditProfileScreen } from '../screens/profile/EditProfile';
import { EditNameScreen } from '../screens/profile/EditFields/EditName';
import { EditUsernameScreen } from '../screens/profile/EditFields/EditUsername';
import { EditBioScreen } from '../screens/profile/EditFields/EditBio';
import { EditInterestsScreen } from '../screens/profile/EditFields/EditInterests';
import { ProfilePhotoFlowScreen } from '../screens/profile/PhotoFlow/ProfilePhotoFlow';
import { CoverPhotoFlowScreen } from '../screens/profile/PhotoFlow/CoverPhotoFlow';
import { ShareProfileScreen } from '../screens/profile/ShareProfile';
import { ReportSafetyConcernRoute } from '../screens/profile/Settings/screens/ReportSafetyConcern';

// Additional Passport Screens
import { AllStampsScreen } from '../screens/passport/AllStamps';
import { PastEventsListScreen } from '../screens/passport/PastEvents';
import { SharePassportScreen } from '../screens/passport/SharePassport';

import { LocationPermissionScreen } from '../screens/app/LocationPermission';
import { NotificationPermissionScreen } from '../screens/app/NotificationPermission';

const Stack = createNativeStackNavigator<MainStackParamList>();

export const MainStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={BottomTabs} />

      {/* Fallback Onboarding */}
      <Stack.Screen
        name="LocationPermission"
        component={LocationPermissionScreen}
      />
      <Stack.Screen
        name="NotificationPermission"
        component={NotificationPermissionScreen}
      />

      {/* Feed & App */}
      <Stack.Screen name="Grid" component={GridScreen} />
      <Stack.Screen name="PostDetails" component={PostDetailsScreen} />
      <Stack.Screen name="ProfilePosts" component={ProfilePostsScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />

      {/* Events */}
      <Stack.Screen name="EventDetails" component={EventDetailsScreen} />
      <Stack.Screen
        name="AnnouncementDetails"
        component={AnnouncementDetailsScreen}
      />
      <Stack.Screen
        name="CreateAnnouncement"
        component={CreateAnnouncementScreen}
      />
      <Stack.Screen name="NoEventsNearby" component={NoEventsNearbyScreen} />

      <Stack.Screen name="ExploreSearch" component={ExploreSearchScreen} />
      <Stack.Screen
        name="ExploreFilters"
        component={ExploreFiltersScreen}
        options={{ animation: 'slide_from_bottom' }}
      />
      <Stack.Screen name="ChooseLocation" component={ChooseLocationScreen} />
      <Stack.Screen name="ExploreEvents" component={ExploreEventsScreen} />

      {/* Live */}
      <Stack.Screen name="LiveEvent" component={LiveEventScreen} />
      <Stack.Screen name="LiveStream" component={LiveStreamScreen} />
      <Stack.Screen name="LiveStreamEnded" component={LiveStreamEndedScreen} />

      {/* Tribes */}
      <Stack.Screen name="TribeDetails" component={TribeDetailsScreen} />
      <Stack.Screen name="TribeJoined" component={TribeJoinedScreen} />
      <Stack.Screen name="Discussion" component={DiscussionScreen} />

      {/* Passport */}
      <Stack.Screen name="Passport" component={PassportScreen} />
      <Stack.Screen
        name="PassportEventDetails"
        component={PassportEventDetailsScreen}
      />
      <Stack.Screen name="StampDetails" component={StampDetailsScreen} />
      <Stack.Screen name="PassportEmpty" component={PassportEmptyScreen} />
      <Stack.Screen
        name="FirstRaveAchievement"
        component={FirstRaveAchievementScreen}
      />
      <Stack.Screen name="AllStamps" component={AllStampsScreen} />
      <Stack.Screen name="PastEventsList" component={PastEventsListScreen} />
      <Stack.Screen name="SharePassport" component={SharePassportScreen} />

      {/* Messaging */}
      <Stack.Screen name="Chat" component={ChatScreen} />
      <Stack.Screen
        name="ConversationDetails"
        component={ConversationDetailsScreen}
      />
      <Stack.Screen name="MessageRequests" component={MessageRequestsScreen} />
      <Stack.Screen name="NewMessage" component={NewMessageScreen} />
      <Stack.Screen name="ChatSearch" component={ChatSearchScreen} />

      {/* App */}
      <Stack.Screen name="NetworkError" component={NetworkErrorScreen} />
      <Stack.Screen name="Maintenance" component={MaintenanceScreen} />
      <Stack.Screen name="ShareSignal" component={ShareSignalScreen} />
      <Stack.Screen name="UploadSignal" component={UploadSignalScreen} />
      <Stack.Screen name="SignalOptions" component={SignalOptionsScreen} />

      {/* Profile */}
      <Stack.Screen
        name="ProfileConnections"
        component={ProfileConnectionsScreen}
      />
      <Stack.Screen name="ExploreFriends" component={ExploreFriendsScreen} />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        // One screen per settings page; a quick double tap opens it once.
        getId={({ params }) => params?.page ?? 'main'}
      />
      <Stack.Screen name="SafetyReport" component={ReportSafetyConcernRoute} />
      <Stack.Screen name="UserProfile" component={UserProfileScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="EditName" component={EditNameScreen} />
      <Stack.Screen name="EditUsername" component={EditUsernameScreen} />
      <Stack.Screen name="EditBio" component={EditBioScreen} />
      <Stack.Screen name="EditInterests" component={EditInterestsScreen} />
      <Stack.Screen
        name="ProfilePhotoFlow"
        component={ProfilePhotoFlowScreen}
      />
      <Stack.Screen name="CoverPhotoFlow" component={CoverPhotoFlowScreen} />
      <Stack.Screen name="ShareProfile" component={ShareProfileScreen} />
    </Stack.Navigator>
  );
};
