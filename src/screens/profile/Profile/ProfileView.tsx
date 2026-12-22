import React, { useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  Share,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { RaveXAlert } from '$components/RaveXAlert';
import { ApiError } from '$api/client';
import { canPostAnnouncements } from '$api/auth';
import { useAuth } from '../../../state/AuthContext';
import type { GridItem, GridTab, ProfileHeader } from '$api/profile';
import {
  useProfile,
  useProfileGrid,
  useToggleFollow,
} from '$api/profile/hooks';
import { useCreateConversation } from '$api/chat/hooks';
import { socialApi } from '$api/social';
import { useAppStore } from '../../../store/useAppStore';
import { compactNumber } from '../../../utils/format';
import type { MainStackParamList } from '../../../navigation/types';
import { usePullToRefresh } from '../../../hooks/usePullToRefresh';

const defaultCover = require('../../../assets/profile/sunburn-goa-hero.png');

const tabs: { id: GridTab; label: string; icon: string; empty: string }[] = [
  {
    id: 'posts',
    label: 'Posts',
    icon: 'grid',
    empty: 'Posts will appear here',
  },
  {
    id: 'saved',
    label: 'Saved',
    icon: 'bookmark-outline',
    empty: 'Saved posts will appear here',
  },
];

type Props = {
  /** A handle, user id or "me". */
  handleOrId: string;
  /** Lets a private profile still offer Follow when it cannot be loaded. */
  fallbackUserId?: string;
  /** Pushed screens show a back button instead of the app wordmark. */
  showBack?: boolean;
};

export const ProfileView = ({
  handleOrId,
  fallbackUserId,
  showBack,
}: Props) => {
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const { width } = useWindowDimensions();
  const [activeTab, setActiveTab] = useState<GridTab>('posts');
  const [avatarVisible, setAvatarVisible] = useState(false);
  const [optionsVisible, setOptionsVisible] = useState(false);
  const [aboutVisible, setAboutVisible] = useState(false);
  const [linkVisible, setLinkVisible] = useState(false);
  const [qrVisible, setQrVisible] = useState(false);
  const profileQuery = useProfile(handleOrId);
  const profile = profileQuery.data;
  const grid = useProfileGrid(profile?.id ?? '', activeTab, Boolean(profile));
  const pull = usePullToRefresh(() =>
    Promise.all([profileQuery.refetch(), grid.refetch()]),
  );
  const toggleFollow = useToggleFollow();
  const createConversation = useCreateConversation();
  const showGrowl = useAppStore(state => state.showGrowl);
  const { user } = useAuth();

  const visibleTabs = tabs.filter(
    tab => tab.id !== 'saved' || profile?.is_own_profile,
  );
  const items = grid.data?.pages.flatMap(page => page.items) ?? [];
  const tileSize = (width - 8) / 3;

  const loadMoreNearBottom = ({
    nativeEvent,
  }: NativeSyntheticEvent<NativeScrollEvent>) => {
    const distance =
      nativeEvent.contentSize.height -
      nativeEvent.layoutMeasurement.height -
      nativeEvent.contentOffset.y;
    if (distance < 400 && grid.hasNextPage && !grid.isFetchingNextPage)
      grid.fetchNextPage();
  };

  const follow = (userId: string, following: boolean) =>
    toggleFollow.mutate(
      { userId, following },
      {
        onError: error =>
          RaveXAlert.alert('Something went wrong', error.message),
      },
    );

  const message = (target: ProfileHeader) =>
    createConversation.mutate(
      { kind: 'direct', member_ids: [target.id] },
      {
        onSuccess: conversation =>
          navigation.navigate('Chat', { conversationId: conversation.id }),
        onError: error =>
          RaveXAlert.alert('Couldn’t start chat', error.message),
      },
    );

  const profileUrl = profile ? `https://ravex.live/@${profile.handle}` : '';
  const shareProfile = async () => {
    if (!profile) return;
    setOptionsVisible(false);
    try {
      await Share.share({
        message: `Find ${profile.display_name || `@${profile.handle}`} on RaveX: ${profileUrl}`,
        url: profileUrl,
      });
    } catch {
      showGrowl('Could not share this profile.', 'error');
    }
  };

  const blockProfile = () => {
    if (!profile) return;
    setOptionsVisible(false);
    RaveXAlert.alert(
      `Block @${profile.handle}?`,
      'They will not be able to find or message you. You can unblock them later.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Block',
          style: 'destructive',
          onPress: async () => {
            try {
              await socialApi.toggleBlock(profile.id, false);
              showGrowl(`@${profile.handle} has been blocked.`, 'success');
              navigation.goBack();
            } catch (error) {
              RaveXAlert.alert(
                'Couldn’t block account',
                error instanceof Error ? error.message : 'Try again later.',
              );
            }
          },
        },
      ],
    );
  };

  const topbar = (
    <View style={styles.topbar}>
      {showBack ? (
        <TouchableOpacity
          accessibilityLabel="Back"
          onPress={() => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            } else {
              navigation.popTo('Tabs', { screen: 'FeedTab' });
            }
          }}
          style={styles.headerAction}
        >
          <Icon color="#FCF6FF" name="chevron-left" size={30} />
        </TouchableOpacity>
      ) : (
        <Text style={styles.wordmark}>
          Rave<Text style={styles.wordmarkAccent}>X</Text>
        </Text>
      )}
      {showBack && !profile?.is_own_profile ? (
        <Text style={[styles.wordmark, styles.centeredWordmark]}>
          Rave<Text style={styles.wordmarkAccent}>X</Text>
        </Text>
      ) : null}
      {!showBack || profile?.is_own_profile ? (
        <View style={styles.topActions}>
          {!showBack ? (
            <CreateMenuButton
              onCreatePost={() => navigation.navigate('UploadSignal')}
              onCreateAnnouncement={
                canPostAnnouncements(user)
                  ? () => navigation.navigate('CreateAnnouncement')
                  : undefined
              }
            />
          ) : null}
          {profile?.is_own_profile ? (
            <HeaderAction
              icon="cog-outline"
              label="Settings"
              onPress={() => navigation.navigate('Settings')}
            />
          ) : null}
        </View>
      ) : profile && !profile.is_own_profile ? (
        <TouchableOpacity
          accessibilityLabel="More profile options"
          accessibilityRole="button"
          onPress={() => setOptionsVisible(true)}
          style={styles.headerAction}
        >
          <Icon color="#FCF6FF" name="dots-vertical" size={26} />
        </TouchableOpacity>
      ) : (
        <View style={styles.headerAction} />
      )}
    </View>
  );

  if (!profile) {
    const isPrivate =
      profileQuery.error instanceof ApiError &&
      profileQuery.error.status === 403;
    if (profileQuery.isPending) {
      return <ProfileSkeleton topbar={topbar} />;
    }

    return (
      <View style={styles.screen}>
        {topbar}
        <View style={styles.state}>
          <>
            <Icon
              color="#323747"
              name={isPrivate ? 'lock-outline' : 'account-alert-outline'}
              size={48}
            />
            <Text style={styles.stateTitle}>
              {isPrivate ? 'This profile is private' : 'Couldn’t load profile'}
            </Text>
            <Text style={styles.stateCopy}>
              {isPrivate
                ? 'Follow this account to see their profile.'
                : 'Check your connection and try again.'}
            </Text>
            {isPrivate && fallbackUserId ? (
              <TouchableOpacity
                disabled={toggleFollow.isPending}
                onPress={() =>
                  toggleFollow.mutate(
                    { userId: fallbackUserId, following: false },
                    {
                      onSuccess: () => profileQuery.refetch(),
                      onError: error =>
                        RaveXAlert.alert('Couldn’t follow', error.message),
                    },
                  )
                }
                style={[styles.primaryButton, styles.stateButton]}
              >
                <Text style={styles.primaryButtonText}>Follow</Text>
              </TouchableOpacity>
            ) : !isPrivate ? (
              <TouchableOpacity
                onPress={() => profileQuery.refetch()}
                style={[styles.outlineButton, styles.stateButton]}
              >
                <Text style={styles.outlineButtonText}>Retry</Text>
              </TouchableOpacity>
            ) : null}
          </>
        </View>
      </View>
    );
  }

  const currentTab = visibleTabs.find(tab => tab.id === activeTab);

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      onScroll={loadMoreNearBottom}
      refreshControl={
        <RefreshControl
          onRefresh={pull.onRefresh}
          refreshing={pull.refreshing}
          tintColor="#873FFF"
        />
      }
      scrollEventThrottle={200}
      showsVerticalScrollIndicator={false}
      style={styles.screen}
    >
      <View style={styles.heroContainer}>
        <Image
          source={profile.cover.url ? { uri: profile.cover.url } : defaultCover}
          style={styles.heroImage}
        />
        <LinearGradient
          colors={['rgba(7,8,11,0.2)', '#07080B']}
          style={styles.heroGradient}
        />
      </View>

      {topbar}

      <View style={styles.identity}>
        <Pressable
          accessibilityLabel="View profile picture"
          accessibilityRole="button"
          disabled={!profile.avatar.url}
          onPress={() => setAvatarVisible(true)}
          style={styles.avatarWrap}
        >
          <LinearGradient
            colors={['#4B3974', '#7146EF', '#873FFF']}
            style={styles.avatarBorder}
          >
            {profile.avatar.url ? (
              <Image
                source={{
                  uri: profile.avatar.thumbnail_url || profile.avatar.url,
                }}
                style={styles.avatar}
              />
            ) : (
              <View style={[styles.avatar, styles.avatarFallback]}>
                <Icon color="#CDBDFF" name="account" size={44} />
              </View>
            )}
          </LinearGradient>
        </Pressable>

        <View style={styles.identityCopy}>
          <View style={styles.nameRow}>
            <View style={styles.nameCopy}>
              <View style={styles.nameLine}>
                <Text numberOfLines={1} style={styles.name}>
                  {profile.display_name || profile.handle}
                </Text>
                {profile.verified ? (
                  <Icon
                    color="#3CD7FF"
                    name="check-decagram"
                    size={18}
                    style={styles.verified}
                  />
                ) : null}
              </View>
              <Text style={styles.handle}>@{profile.handle}</Text>
            </View>
            {profile.is_own_profile ? (
              <View style={styles.profileActions}>
                <TouchableOpacity
                  accessibilityLabel="Share profile"
                  accessibilityRole="button"
                  onPress={() => navigation.navigate('ShareProfile')}
                  style={[styles.outlineButton, styles.profileActionButton]}
                >
                  <Icon
                    color="#FCF6FF"
                    name="share-variant-outline"
                    size={15}
                  />
                  <Text style={styles.profileActionText}>Share</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => navigation.navigate('EditProfile')}
                  style={[styles.outlineButton, styles.profileActionButton]}
                >
                  <Text style={styles.profileActionText}>Edit Profile</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>

          {profile.interests.length ? (
            <Text style={styles.bioTags}>{profile.interests.join(' • ')}</Text>
          ) : null}
          {profile.bio ? (
            <View style={styles.bioTextRow}>
              <Text style={styles.bio}>{profile.bio}</Text>
              <Icon
                color="#873FFF"
                name="waveform"
                size={16}
                style={styles.bioIcon}
              />
            </View>
          ) : null}
          {profile.location ? (
            <View style={styles.locationRow}>
              <Icon color="#73788B" name="map-marker-outline" size={14} />
              <Text style={styles.location}>{profile.location}</Text>
            </View>
          ) : null}

          {!profile.is_own_profile ? (
            <View style={styles.actionsRow}>
              <TouchableOpacity
                disabled={toggleFollow.isPending}
                onPress={() => follow(profile.id, profile.is_following)}
                style={
                  profile.is_following
                    ? [styles.outlineButton, styles.actionButton]
                    : [styles.primaryButton, styles.actionButton]
                }
              >
                <Text
                  style={
                    profile.is_following
                      ? styles.outlineButtonText
                      : styles.primaryButtonText
                  }
                >
                  {profile.is_following ? 'Following' : 'Follow'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                disabled={createConversation.isPending}
                onPress={() => message(profile)}
                style={[styles.outlineButton, styles.actionButton]}
              >
                <Text style={styles.outlineButtonText}>Message</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.statsCard}>
        <Stat label="Posts" value={profile.counts.posts} />
        <Stat
          label="Followers"
          onPress={() =>
            navigation.navigate('ProfileConnections', {
              userId: profile.id,
              type: 'followers',
            })
          }
          value={profile.counts.followers}
        />
        <Stat
          label="Following"
          last
          onPress={() =>
            navigation.navigate('ProfileConnections', {
              userId: profile.id,
              type: 'following',
            })
          }
          value={profile.counts.following}
        />
      </View>

      {profile.is_own_profile ? (
        <TouchableOpacity
          onPress={() => navigation.navigate('Passport')}
          style={styles.passportCard}
        >
          <View style={styles.passportIconWrap}>
            <Icon color="#FCF6FF" name="web" size={24} />
            <Text style={styles.passportIconText}>RAVEX</Text>
          </View>
          <View style={styles.passportCopy}>
            <Text style={styles.passportTitle}>RaveX Passport</Text>
            <Text style={styles.passportSubtitle}>
              {plural(profile.passport.events, 'Event')} •{' '}
              {plural(profile.passport.cities, 'City', 'Cities')} •{' '}
              {plural(profile.passport.countries, 'Country', 'Countries')}
            </Text>
          </View>
          <Icon color="#BFC2E4" name="chevron-right" size={24} />
        </TouchableOpacity>
      ) : null}

      <View style={styles.tabsRow}>
        {visibleTabs.map(tab => {
          const active = tab.id === activeTab;
          return (
            <TouchableOpacity
              key={tab.id}
              onPress={() => setActiveTab(tab.id)}
              style={styles.tab}
            >
              <Icon
                color={active ? '#FCF6FF' : '#BFC2E4'}
                name={tab.icon}
                size={20}
              />
              <Text style={active ? styles.activeTabText : styles.tabText}>
                {tab.label}
              </Text>
              {active ? <View style={styles.activeTabIndicator} /> : null}
            </TouchableOpacity>
          );
        })}
      </View>

      {items.length ? (
        <View style={styles.grid}>
          {items.map(item => (
            <GridTile
              item={item}
              key={item.id}
              onPress={() => {
                if (!profile) return;
                navigation.navigate('ProfilePosts', {
                  userId: profile.id,
                  initialPostId: item.id,
                  tab: activeTab,
                });
              }}
              size={tileSize}
            />
          ))}
        </View>
      ) : grid.isPending ? (
        <GridSkeleton />
      ) : (
        <View style={styles.emptyGrid}>
          <Icon
            color="#323747"
            name={grid.isError ? 'wifi-off' : (currentTab?.icon ?? 'grid')}
            size={48}
          />
          <Text style={styles.stateTitle}>
            {grid.isError ? 'Couldn’t load posts' : 'Nothing to see here'}
          </Text>
          <Text style={styles.stateCopy}>
            {grid.isError
              ? 'Pull down to try again.'
              : profile.is_own_profile
                ? currentTab?.empty
                : 'Nothing shared yet'}
          </Text>
        </View>
      )}
      {grid.isFetchingNextPage ? <GridSkeleton /> : null}
      <Modal
        animationType="fade"
        onRequestClose={() => setOptionsVisible(false)}
        statusBarTranslucent
        transparent
        visible={optionsVisible && Boolean(profile && !profile.is_own_profile)}
      >
        <View style={styles.optionsBackdrop}>
          <Pressable
            accessibilityLabel="Close profile options"
            onPress={() => setOptionsVisible(false)}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.optionsMenu}>
            <ProfileMenuItem
              icon="account-circle-outline"
              label="About this account"
              onPress={() => {
                setOptionsVisible(false);
                setAboutVisible(true);
              }}
            />
            <ProfileMenuItem
              icon="account-group-outline"
              label="See shared activity"
              onPress={() => {
                setOptionsVisible(false);
                setActiveTab('posts');
                showGrowl(`Viewing @${profile.handle}’s posts.`, 'info');
              }}
            />
            <ProfileMenuItem
              icon="link-variant"
              label="Copy profile URL"
              onPress={() => {
                setOptionsVisible(false);
                setLinkVisible(true);
              }}
            />
            <ProfileMenuItem
              icon="share-variant-outline"
              label="Share this profile"
              onPress={shareProfile}
            />
            <ProfileMenuItem
              icon="qrcode-scan"
              label="QR code"
              onPress={() => {
                setOptionsVisible(false);
                setQrVisible(true);
              }}
            />
            <ProfileMenuItem
              danger
              icon="cancel"
              label="Block"
              onPress={blockProfile}
            />
            <ProfileMenuItem
              danger
              icon="message-alert-outline"
              label="Report"
              onPress={() => {
                setOptionsVisible(false);
                navigation.navigate('SafetyReport', {
                  relatedType: 'user',
                  relatedId: profile.id,
                  source: 'profile',
                });
              }}
            />
          </View>
        </View>
      </Modal>
      <Modal
        animationType="fade"
        onRequestClose={() => setAboutVisible(false)}
        transparent
        visible={aboutVisible}
      >
        <ProfileInfoModal
          onClose={() => setAboutVisible(false)}
          title="About this account"
        >
          <Icon color="#CDBDFF" name="account-circle-outline" size={28} />
          <Text style={styles.infoLabel}>Username</Text>
          <Text style={styles.infoValue}>@{profile.handle}</Text>
          <Text style={styles.infoLabel}>Joined RaveX</Text>
          <Text style={styles.infoValue}>
            {new Date(profile.created_at).toLocaleDateString('en-US', {
              month: 'long',
              year: 'numeric',
            })}
          </Text>
          {profile.verified ? (
            <Text style={styles.infoVerified}>Verified account</Text>
          ) : null}
        </ProfileInfoModal>
      </Modal>
      <Modal
        animationType="fade"
        onRequestClose={() => setLinkVisible(false)}
        transparent
        visible={linkVisible}
      >
        <ProfileInfoModal
          onClose={() => setLinkVisible(false)}
          title="Profile URL"
        >
          <Icon color="#CDBDFF" name="link-variant" size={28} />
          <Text selectable style={styles.profileUrl}>
            {profileUrl}
          </Text>
          <Text style={styles.infoHint}>
            Press and hold the link to copy it.
          </Text>
        </ProfileInfoModal>
      </Modal>
      <Modal
        animationType="fade"
        onRequestClose={() => setQrVisible(false)}
        transparent
        visible={qrVisible}
      >
        <ProfileInfoModal onClose={() => setQrVisible(false)} title="QR code">
          <View style={styles.qrPlaceholder}>
            <Icon color="#CDBDFF" name="qrcode-scan" size={72} />
          </View>
          <Text style={styles.infoValue}>@{profile.handle}</Text>
          <Text style={styles.infoHint}>
            QR codes for profiles are coming soon.
          </Text>
        </ProfileInfoModal>
      </Modal>
      <Modal
        animationType="fade"
        onRequestClose={() => setAvatarVisible(false)}
        statusBarTranslucent
        transparent
        visible={avatarVisible && Boolean(profile.avatar.url)}
      >
        <View style={styles.avatarModal}>
          <Pressable
            accessibilityLabel="Close profile picture"
            accessibilityRole="button"
            onPress={() => setAvatarVisible(false)}
            style={StyleSheet.absoluteFill}
          />
          <Image
            resizeMode="contain"
            source={{ uri: profile.avatar.url }}
            style={styles.avatarFullImage}
          />
          <Pressable
            accessibilityLabel="Close profile picture"
            accessibilityRole="button"
            onPress={() => setAvatarVisible(false)}
            style={styles.avatarModalClose}
          >
            <Icon color="#FCF6FF" name="close" size={28} />
          </Pressable>
        </View>
      </Modal>
    </ScrollView>
  );
};

function ProfileSkeleton({ topbar }: { topbar: React.ReactNode }) {
  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      style={styles.screen}
    >
      <View style={styles.skeletonHero} />
      {topbar}
      <View style={styles.skeletonIdentity}>
        <View style={styles.skeletonAvatar} />
        <View style={styles.skeletonNameRow}>
          <View style={styles.skeletonIdentityCopy}>
            <View style={styles.skeletonName} />
            <View style={styles.skeletonHandle} />
          </View>
          <View style={styles.skeletonActions}>
            <View style={styles.skeletonAction} />
            <View style={[styles.skeletonAction, styles.skeletonEditAction]} />
          </View>
        </View>
        <View style={styles.skeletonBio} />
        <View style={styles.skeletonBioShort} />
      </View>
      <View style={styles.skeletonStats}>
        {[0, 1, 2].map(item => (
          <View
            key={item}
            style={[
              styles.skeletonStat,
              item < 2 && styles.skeletonStatDivider,
            ]}
          >
            <View style={styles.skeletonStatValue} />
            <View style={styles.skeletonStatLabel} />
          </View>
        ))}
      </View>
      <View style={styles.skeletonPassport}>
        <View style={styles.skeletonPassportIcon} />
        <View style={styles.skeletonPassportCopy}>
          <View style={styles.skeletonPassportTitle} />
          <View style={styles.skeletonPassportSubtitle} />
        </View>
        <View style={styles.skeletonChevron} />
      </View>
      <View style={styles.skeletonTabs}>
        {[0, 1].map(item => (
          <View key={item} style={styles.skeletonTab}>
            <View style={styles.skeletonTabIcon} />
            <View style={styles.skeletonTabLabel} />
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function GridSkeleton() {
  return (
    <View style={styles.grid} accessibilityLabel="Loading profile posts">
      {Array.from({ length: 6 }, (_, index) => (
        <View key={index} style={[styles.gridItem, styles.skeletonTile]} />
      ))}
    </View>
  );
}

const plural = (count: number, one: string, many = `${one}s`) =>
  `${compactNumber(count)} ${count === 1 ? one : many}`;

const GridTile = React.memo(function GridTile({
  item,
  size,
  onPress,
}: {
  item: GridItem;
  size: number;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityLabel="Open post"
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.gridItem, { width: size, height: size }]}
    >
      {item.thumbnail_url ? (
        <Image source={{ uri: item.thumbnail_url }} style={styles.gridImage} />
      ) : (
        <View style={[styles.gridImage, styles.gridText]}>
          <Icon color="#5F5A72" name="text" size={28} />
        </View>
      )}
      {item.kind === 'carousel' || item.kind === 'reel' ? (
        <Icon
          color="#fff"
          name={
            item.kind === 'carousel'
              ? 'layers-outline'
              : 'play-box-multiple-outline'
          }
          size={16}
          style={styles.gridIcon}
        />
      ) : null}
    </Pressable>
  );
});

const HeaderAction = ({
  icon,
  label,
  onPress,
}: {
  icon: string;
  label: string;
  onPress: () => void;
}) => (
  <TouchableOpacity
    accessibilityLabel={label}
    onPress={onPress}
    style={styles.headerAction}
  >
    <Icon color="#FCF6FF" name={icon} size={26} />
  </TouchableOpacity>
);

const ProfileMenuItem = ({
  icon,
  label,
  onPress,
  danger = false,
}: {
  icon: string;
  label: string;
  onPress: () => void;
  danger?: boolean;
}) => (
  <Pressable
    accessibilityRole="button"
    onPress={onPress}
    style={styles.optionsItem}
  >
    <Icon color={danger ? '#FF5877' : '#FCF6FF'} name={icon} size={22} />
    <Text style={[styles.optionsLabel, danger && styles.optionsDanger]}>
      {label}
    </Text>
  </Pressable>
);

const ProfileInfoModal = ({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) => (
  <View style={styles.infoBackdrop}>
    <Pressable
      accessibilityLabel="Close"
      onPress={onClose}
      style={StyleSheet.absoluteFill}
    />
    <View style={styles.infoCard}>
      <View style={styles.infoHeader}>
        <Text style={styles.infoTitle}>{title}</Text>
        <Pressable accessibilityLabel="Close" onPress={onClose} hitSlop={10}>
          <Icon color="#BFC2E4" name="close" size={22} />
        </Pressable>
      </View>
      <View style={styles.infoBody}>{children}</View>
    </View>
  </View>
);

const CreateMenuButton = ({
  onCreatePost,
  onCreateAnnouncement,
}: {
  onCreatePost: () => void;
  /** Omitted for users who are not allowed to post announcements. */
  onCreateAnnouncement?: () => void;
}) => {
  const [visible, setVisible] = useState(false);

  return (
    <>
      <TouchableOpacity
        accessibilityLabel="Create post or reel"
        accessibilityRole="button"
        onPress={() => setVisible(true)}
        style={styles.createHeaderButton}
      >
        <Icon color="#FCF6FF" name="plus" size={28} />
      </TouchableOpacity>
      <Modal
        animationType="slide"
        onRequestClose={() => setVisible(false)}
        transparent
        visible={visible}
      >
        <View style={styles.createModalBackdrop}>
          <Pressable
            accessibilityLabel="Close create menu"
            onPress={() => setVisible(false)}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.createSheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Create</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setVisible(false);
                onCreatePost();
              }}
              style={styles.createRow}
            >
              <Icon color="#CDBDFF" name="image-plus" size={24} />
              <View style={styles.createCopy}>
                <Text style={styles.createTitle}>Create Post</Text>
                <Text style={styles.createSubtitle}>
                  Share a moment with your crew
                </Text>
              </View>
              <Icon color="#73788B" name="chevron-right" size={22} />
            </Pressable>
            {onCreateAnnouncement ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setVisible(false);
                  onCreateAnnouncement();
                }}
                style={styles.createRow}
              >
                <Icon color="#FF40B1" name="bullhorn-outline" size={24} />
                <View style={styles.createCopy}>
                  <Text style={styles.createTitle}>Announcement</Text>
                  <Text style={styles.createSubtitle}>
                    Add an event to Explore
                  </Text>
                </View>
                <Icon color="#73788B" name="chevron-right" size={22} />
              </Pressable>
            ) : null}
            <View style={[styles.createRow, styles.unavailableRow]}>
              <Icon color="#73788B" name="movie-open-outline" size={24} />
              <View style={styles.createCopy}>
                <Text style={[styles.createTitle, styles.disabledText]}>
                  Create Reel
                </Text>
                <Text style={styles.createSubtitle}>Not available yet</Text>
              </View>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => setVisible(false)}
              style={styles.cancelButton}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
};

const Stat = ({
  value,
  label,
  last,
  onPress,
}: {
  value: number;
  label: string;
  last?: boolean;
  onPress?: () => void;
}) => (
  <TouchableOpacity
    disabled={!onPress}
    onPress={onPress}
    style={[styles.stat, last && styles.statLast]}
  >
    <Text style={styles.statValue}>{compactNumber(value)}</Text>
    <Text numberOfLines={1} style={styles.statLabel}>
      {label}
    </Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  screen: { backgroundColor: '#07080B', flex: 1 },
  content: { paddingBottom: 100 },
  heroContainer: {
    height: 200,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  heroImage: { height: '100%', opacity: 0.6, width: '100%' },
  heroGradient: {
    bottom: 0,
    height: 100,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  topbar: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 26,
    minHeight: 34,
    paddingHorizontal: 20,
    paddingTop: 14,
    zIndex: 10,
  },
  wordmark: {
    color: '#FCF6FF',
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: -1.4,
  },
  centeredWordmark: {
    left: 0,
    position: 'absolute',
    right: 0,
    textAlign: 'center',
  },
  wordmarkAccent: { color: '#873FFF' },
  topActions: { alignItems: 'center', flexDirection: 'row', gap: 16 },
  createHeaderButton: {
    alignItems: 'center',
    backgroundColor: '#7146EF',
    borderColor: '#CDBDFF',
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  headerAction: { alignItems: 'center', justifyContent: 'center' },
  optionsBackdrop: {
    backgroundColor: 'rgba(0,0,0,0.18)',
    flex: 1,
  },
  optionsMenu: {
    backgroundColor: 'rgba(25,25,36,0.98)',
    borderColor: '#454459',
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 8,
    position: 'absolute',
    right: 14,
    top: 92,
    width: 278,
  },
  optionsItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 14,
    minHeight: 48,
  },
  optionsLabel: { color: '#FCF6FF', fontSize: 15, flex: 1 },
  optionsDanger: { color: '#FF5877' },
  infoBackdrop: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.68)',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  infoCard: {
    backgroundColor: '#171722',
    borderColor: '#454459',
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    padding: 20,
    width: '100%',
  },
  infoHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoTitle: { color: '#FCF6FF', fontSize: 18, fontWeight: '700' },
  infoBody: { alignItems: 'center', paddingTop: 22 },
  infoLabel: {
    alignSelf: 'stretch',
    color: '#9293A2',
    fontSize: 12,
    marginTop: 18,
  },
  infoValue: {
    color: '#FCF6FF',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 5,
  },
  infoVerified: { color: '#3CD7FF', fontSize: 13, marginTop: 16 },
  infoHint: {
    color: '#9293A2',
    fontSize: 13,
    marginTop: 12,
    textAlign: 'center',
  },
  profileUrl: {
    color: '#CDBDFF',
    fontSize: 15,
    marginTop: 18,
    textAlign: 'center',
  },
  qrPlaceholder: {
    alignItems: 'center',
    backgroundColor: '#252331',
    borderColor: '#454459',
    borderRadius: 16,
    borderWidth: 1,
    height: 132,
    justifyContent: 'center',
    width: 132,
  },
  identity: { marginBottom: 20, paddingHorizontal: 20, zIndex: 10 },
  avatarWrap: { height: 90, marginBottom: 12, width: 90 },
  avatarModal: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.96)',
    flex: 1,
    justifyContent: 'center',
  },
  avatarFullImage: { height: '82%', width: '100%' },
  avatarModalClose: {
    alignItems: 'center',
    height: 48,
    justifyContent: 'center',
    position: 'absolute',
    right: 18,
    top: 42,
    width: 48,
    zIndex: 1,
  },
  avatarBorder: {
    alignItems: 'center',
    borderRadius: 45,
    height: 90,
    justifyContent: 'center',
    padding: 3,
    width: 90,
  },
  avatar: {
    borderColor: '#07080B',
    borderRadius: 45,
    borderWidth: 2,
    height: '100%',
    width: '100%',
  },
  avatarFallback: {
    alignItems: 'center',
    backgroundColor: '#1C1B24',
    justifyContent: 'center',
  },
  identityCopy: { width: '100%' },
  nameRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  nameCopy: { flex: 1, marginRight: 12 },
  profileActions: { alignItems: 'center', flexDirection: 'row', gap: 6 },
  profileActionButton: {
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  profileActionText: { color: '#FCF6FF', fontSize: 12, fontWeight: '600' },
  nameLine: { alignItems: 'center', flexDirection: 'row' },
  name: {
    color: '#FCF6FF',
    flexShrink: 1,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  verified: { marginLeft: 6 },
  handle: { color: '#BFC2E4', fontSize: 14, marginTop: 2 },
  outlineButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(16,18,23,0.6)',
    borderColor: '#323747',
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  outlineButtonText: { color: '#FCF6FF', fontSize: 13, fontWeight: '600' },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#7146EF',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  primaryButtonText: { color: '#FCF6FF', fontSize: 13, fontWeight: '800' },
  actionsRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  actionButton: { flex: 1 },
  bioTags: { color: '#BFC2E4', fontSize: 14, marginBottom: 4 },
  bioTextRow: { alignItems: 'center', flexDirection: 'row' },
  bio: { color: '#E1E0EE', flexShrink: 1, fontSize: 14 },
  bioIcon: { marginLeft: 6, marginTop: 1 },
  locationRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
    marginTop: 6,
  },
  location: { color: '#73788B', fontSize: 13 },
  statsCard: {
    backgroundColor: '#101217',
    borderColor: '#202535',
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 16,
    marginHorizontal: 16,
    paddingVertical: 16,
  },
  stat: {
    alignItems: 'center',
    borderRightColor: '#323747',
    borderRightWidth: StyleSheet.hairlineWidth,
    flex: 1,
  },
  statLast: { borderRightWidth: 0 },
  statValue: { color: '#FCF6FF', fontSize: 18, fontWeight: '800' },
  statLabel: { color: '#BFC2E4', fontSize: 12, marginTop: 4 },
  passportCard: {
    alignItems: 'center',
    backgroundColor: '#101217',
    borderColor: '#202535',
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 20,
    marginHorizontal: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  createModalBackdrop: {
    backgroundColor: 'rgba(0,0,0,0.58)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  createSheet: {
    backgroundColor: '#11121A',
    borderColor: '#323747',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    paddingBottom: 30,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  sheetHandle: {
    alignSelf: 'center',
    backgroundColor: '#44404F',
    borderRadius: 2,
    height: 4,
    marginBottom: 18,
    width: 38,
  },
  sheetTitle: {
    color: '#FCF6FF',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
  },
  createRow: {
    alignItems: 'center',
    borderBottomColor: 'rgba(255,255,255,0.08)',
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 14,
    minHeight: 68,
  },
  unavailableRow: { opacity: 0.62 },
  createCopy: { flex: 1 },
  createTitle: { color: '#FCF6FF', fontSize: 15, fontWeight: '600' },
  createSubtitle: { color: '#9293A2', fontSize: 12, marginTop: 4 },
  disabledText: { color: '#C0C0C8' },
  cancelButton: {
    alignItems: 'center',
    backgroundColor: '#1B1B25',
    borderRadius: 12,
    justifyContent: 'center',
    marginTop: 16,
    minHeight: 48,
  },
  cancelText: { color: '#D7D2E0', fontSize: 14, fontWeight: '600' },
  passportIconWrap: {
    alignItems: 'center',
    backgroundColor: '#7146EF',
    borderRadius: 12,
    marginRight: 14,
    padding: 8,
  },
  passportIconText: {
    color: '#FCF6FF',
    fontSize: 6,
    fontWeight: '900',
    marginTop: 2,
  },
  passportCopy: { flex: 1 },
  passportTitle: { color: '#FCF6FF', fontSize: 16, fontWeight: '700' },
  passportSubtitle: { color: '#BFC2E4', fontSize: 13, marginTop: 4 },
  tabsRow: {
    borderBottomColor: '#202535',
    borderBottomWidth: 1,
    flexDirection: 'row',
    marginBottom: 4,
  },
  tab: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    paddingVertical: 12,
  },
  activeTabText: { color: '#FCF6FF', fontSize: 14, fontWeight: '700' },
  tabText: { color: '#BFC2E4', fontSize: 14, fontWeight: '600' },
  activeTabIndicator: {
    backgroundColor: '#873FFF',
    bottom: -1,
    height: 2,
    left: 20,
    position: 'absolute',
    right: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 2,
    paddingHorizontal: 2,
  },
  gridItem: { borderRadius: 8, overflow: 'hidden' },
  gridImage: { height: '100%', width: '100%' },
  gridText: {
    alignItems: 'center',
    backgroundColor: '#101217',
    justifyContent: 'center',
  },
  gridIcon: { position: 'absolute', right: 8, top: 8 },
  emptyGrid: { alignItems: 'center', padding: 40 },
  state: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 80,
    paddingHorizontal: 32,
  },
  stateTitle: {
    color: '#BFC2E4',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
  stateCopy: {
    color: '#73788B',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  stateButton: { marginTop: 20, paddingHorizontal: 28 },
  skeletonHero: {
    backgroundColor: '#141720',
    height: 200,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  skeletonIdentity: {
    marginBottom: 20,
    paddingHorizontal: 20,
    zIndex: 10,
  },
  skeletonAvatar: {
    backgroundColor: '#202535',
    borderColor: '#323747',
    borderRadius: 48,
    borderWidth: 3,
    height: 90,
    marginBottom: 12,
    width: 90,
  },
  skeletonNameRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  skeletonIdentityCopy: { flex: 1, gap: 9 },
  skeletonActions: { flexDirection: 'row', gap: 6 },
  skeletonAction: {
    backgroundColor: '#1b202c',
    borderColor: '#323747',
    borderRadius: 20,
    borderWidth: 1,
    height: 34,
    width: 66,
  },
  skeletonEditAction: { width: 80 },
  skeletonName: {
    backgroundColor: '#242938',
    borderRadius: 5,
    height: 18,
    width: '66%',
  },
  skeletonHandle: {
    backgroundColor: '#1b202c',
    borderRadius: 4,
    height: 12,
    width: '42%',
  },
  skeletonBio: {
    backgroundColor: '#1b202c',
    borderRadius: 4,
    height: 12,
    marginTop: 4,
    width: '78%',
  },
  skeletonBioShort: {
    backgroundColor: '#1b202c',
    borderRadius: 4,
    height: 12,
    marginTop: 8,
    width: '52%',
  },
  skeletonStats: {
    backgroundColor: '#101217',
    borderColor: '#202535',
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 20,
    paddingVertical: 16,
  },
  skeletonStat: {
    alignItems: 'center',
    flex: 1,
    gap: 7,
  },
  skeletonStatDivider: {
    borderRightColor: '#323747',
    borderRightWidth: StyleSheet.hairlineWidth,
  },
  skeletonStatValue: {
    backgroundColor: '#242938',
    borderRadius: 4,
    height: 17,
    width: 34,
  },
  skeletonStatLabel: {
    backgroundColor: '#1b202c',
    borderRadius: 4,
    height: 10,
    width: 42,
  },
  skeletonPassport: {
    alignItems: 'center',
    backgroundColor: '#101217',
    borderColor: '#202535',
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 18,
    padding: 14,
  },
  skeletonPassportIcon: {
    backgroundColor: '#7146EF',
    borderRadius: 12,
    height: 50,
    marginRight: 14,
    width: 42,
  },
  skeletonPassportCopy: { flex: 1, gap: 8 },
  skeletonPassportTitle: {
    backgroundColor: '#242938',
    borderRadius: 4,
    height: 15,
    width: '64%',
  },
  skeletonPassportSubtitle: {
    backgroundColor: '#1b202c',
    borderRadius: 4,
    height: 12,
    width: '88%',
  },
  skeletonChevron: {
    backgroundColor: '#242938',
    borderRadius: 3,
    height: 14,
    marginLeft: 8,
    width: 8,
  },
  skeletonTabs: {
    borderBottomColor: '#202535',
    borderBottomWidth: 1,
    flexDirection: 'row',
    marginBottom: 4,
  },
  skeletonTab: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    paddingVertical: 12,
  },
  skeletonTabIcon: {
    backgroundColor: '#242938',
    borderRadius: 3,
    height: 18,
    width: 18,
  },
  skeletonTabLabel: {
    backgroundColor: '#1b202c',
    borderRadius: 4,
    height: 14,
    width: 46,
  },
  skeletonTile: {
    backgroundColor: '#141720',
    aspectRatio: 1,
    opacity: 0.8,
    width: '32%',
  },
});
