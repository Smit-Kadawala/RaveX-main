import { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Landing: undefined;
  SelectFrequencies: undefined;
};

export type OnboardingStackParamList = {
  ProfileSetup: undefined;
  Frequencies: undefined;
  EventMode: undefined;
  EnergyDial: undefined;
  MustHaves: undefined;
  CrewRole: undefined;
};

export type BottomTabParamList = {
  FeedTab: undefined;
  DiscoverTab: undefined;
  TribesTab: undefined;
  ProfileTab: undefined;
};

export type MainStackParamList = {
  Tabs: NavigatorScreenParams<BottomTabParamList> | undefined;
  // Auth & Onboarding fallbacks if needed, but usually we use RootNavigator
  LocationPermission: undefined;
  NotificationPermission: undefined;
  // Events
  EventDetails: { eventId: string } | undefined;
  CreateAnnouncement: undefined;
  AnnouncementDetails: { announcementId: string };
  NoEventsNearby: undefined;
  ExploreSearch: undefined;
  ExploreFilters: undefined;
  // Which filters the chosen place goes to: the ones Explore shows, or the
  // ones being edited on the Filters screen.
  ChooseLocation: { target: 'applied' | 'draft' };
  ExploreEvents: {
    title: string;
    params: import('$api').ExploreEventParams;
  };
  // Live
  LiveEvent: undefined;
  LiveStream: { streamId: string } | undefined;
  LiveStreamEnded: undefined;
  // Tribes
  TribeDetails: { tribeId: string } | undefined;
  TribeJoined: undefined;
  Discussion: undefined;
  // Passport
  Passport: undefined;
  PassportEventDetails: { eventId: string };
  StampDetails: { stampId: string } | undefined;
  PassportEmpty: undefined;
  FirstRaveAchievement: undefined;
  AllStamps: undefined;
  PastEventsList: undefined;
  SharePassport: undefined;
  // Messaging
  Chat: { conversationId: string } | undefined;
  MessageRequests: undefined;
  // With a conversationId the screen adds members to that group.
  NewMessage:
    | {
        conversationId?: string;
        sharePost?: {
          postId: string;
          authorName: string;
          authorHandle?: string;
          caption?: string;
        };
      }
    | undefined;
  ConversationDetails: { conversationId: string } | undefined;
  ChatSearch: { conversationId: string } | undefined;
  // App
  NetworkError: undefined;
  Maintenance: undefined;
  ShareSignal: undefined;
  UploadSignal: undefined;
  SignalOptions: undefined;
  Notifications: undefined;
  Grid: undefined;
  PostDetails: { postId: string; returnToConversationId?: string };
  ProfilePosts: {
    userId: string;
    initialPostId: string;
    tab: import('$api/profile').GridTab;
  };
  ProfileConnections: {
    userId: string;
    type: 'followers' | 'following';
  };
  SafetyReport:
    | {
        relatedType?: 'user' | 'post' | 'reel' | 'message';
        relatedId?: string;
        source?: 'profile' | 'post' | 'reel' | 'message';
      }
    | undefined;
  ExploreFriends: undefined;
  // Another user's profile. The id lets a private profile still offer Follow.
  UserProfile: { handle: string; userId?: string };
  // Each settings page is its own screen, so Back and swiping back work.
  Settings:
    | {
        page?: import('../screens/profile/Settings/settingsTypes').SettingsPage;
      }
    | undefined;

  // Profile Editing
  EditProfile: undefined;
  EditName: undefined;
  EditUsername: undefined;
  EditBio: undefined;
  EditInterests: undefined;
  ProfilePhotoFlow: undefined;
  CoverPhotoFlow: undefined;
  ShareProfile: undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Onboarding: NavigatorScreenParams<OnboardingStackParamList>;
  Main: NavigatorScreenParams<MainStackParamList>;
};
