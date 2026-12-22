import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenWrapper } from '../../../components/ScreenWrapper';
import { SwipeContainer } from '../../../components/SwipeContainer';
import {
  exploreGenres,
  exploreTribesList,
  tribeActivities,
  tribes,
  Tribe,
  TribeActivity,
} from '../../../data/ravex';
import { compactNumber } from '../../../utils/format';
import { track } from '$analytics';
import { MainStackParamList } from '../../../navigation/types';

type ScreenMode = 'inbox' | 'activity' | 'discover';
type InboxFilter = 'all' | 'attention' | 'quiet';
type SheetName = 'create' | 'context' | null;
type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

type TribeUpdate = {
  preview: string;
  time: string;
  membersOnline?: number;
  mention?: boolean;
};

const TRIBE_UPDATES: Record<string, TribeUpdate> = {
  'berlin-techno-heads': {
    preview: 'Kai L. posted a new setlist',
    time: '2m',
    membersOnline: 118,
  },
  'festival-camping': {
    preview: 'Dev M. joined and introduced themselves',
    time: '1h',
    membersOnline: 42,
  },
  'bass-music-uk': {
    preview: 'Rosa S. shared a ticket drop',
    time: '3h',
    membersOnline: 83,
  },
  'ambient-drone': {
    preview: 'Sofia P. mentioned you in a listening room',
    time: 'Yesterday',
    mention: true,
  },
  'techno-pioneers': {
    preview: 'No new activity',
    time: 'Mon',
  },
};

const MODES: { key: ScreenMode; label: string }[] = [
  { key: 'inbox', label: 'Inbox' },
  { key: 'activity', label: 'Activity' },
  { key: 'discover', label: 'Discover' },
];

const FILTERS: { key: InboxFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'attention', label: 'For you' },
  { key: 'quiet', label: 'Quiet' },
];

const colorAlpha = (hex: string, alpha: number) => {
  const value = hex.replace('#', '');
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const getUpdate = (tribe: Tribe): TribeUpdate =>
  TRIBE_UPDATES[tribe.id] ?? {
    preview: 'New conversations are waiting',
    time: 'Recently',
  };

const Avatar = ({ tribe, size = 48 }: { tribe: Tribe; size?: number }) => {
  const color = tribe.color ?? '#948ea1';
  const update = getUpdate(tribe);

  return (
    <View
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: colorAlpha(color, 0.16),
        },
      ]}
    >
      <MaterialCommunityIcons
        name={(tribe.icon ?? 'account-group') as IconName}
        size={size * 0.43}
        color={color}
      />
      {!!update.membersOnline && <View style={styles.presenceDot} />}
    </View>
  );
};

const SectionHeader = ({
  title,
  action,
  onPress,
}: {
  title: string;
  action?: string;
  onPress?: () => void;
}) => (
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {action ? (
      <TouchableOpacity onPress={onPress} hitSlop={8}>
        <Text style={styles.sectionAction}>{action}</Text>
      </TouchableOpacity>
    ) : null}
  </View>
);

const TribeRow = ({
  tribe,
  unread,
  muted,
  pinned,
  onPress,
  onLongPress,
}: {
  tribe: Tribe;
  unread: number;
  muted: boolean;
  pinned: boolean;
  onPress: () => void;
  onLongPress: () => void;
}) => {
  const update = getUpdate(tribe);
  const hasAttention = update.mention || unread > 0;

  return (
    <TouchableOpacity
      accessibilityHint="Opens this tribe. Touch and hold for notification and pin actions."
      activeOpacity={0.72}
      delayLongPress={350}
      onLongPress={onLongPress}
      onPress={onPress}
      style={[
        styles.tribeRow,
        !hasAttention && styles.tribeRowQuiet,
        muted && styles.tribeRowMuted,
      ]}
    >
      <Avatar tribe={tribe} />
      <View style={styles.tribeInfo}>
        <View style={styles.tribeTitleLine}>
          <Text
            numberOfLines={1}
            style={[styles.tribeName, hasAttention && styles.tribeNameUnread]}
          >
            {tribe.name}
          </Text>
          {pinned ? (
            <MaterialCommunityIcons name="pin" size={13} color="#cdbdff" />
          ) : null}
          {update.mention ? (
            <Text style={styles.mentionLabel}>MENTION</Text>
          ) : null}
        </View>
        <Text
          numberOfLines={1}
          style={[
            styles.tribePreview,
            hasAttention && styles.tribePreviewUnread,
          ]}
        >
          {update.preview}
        </Text>
        <Text numberOfLines={1} style={styles.tribeSubline}>
          {update.membersOnline
            ? `${update.membersOnline} active now`
            : `${compactNumber(tribe.members)} members`}
          {muted ? '  ·  muted' : ''}
        </Text>
      </View>
      <View style={styles.rowMeta}>
        <Text style={[styles.rowTime, hasAttention && styles.rowTimeUnread]}>
          {update.time}
        </Text>
        {unread > 0 ? (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadText}>
              {unread > 99 ? '99+' : unread}
            </Text>
          </View>
        ) : null}
        {muted ? (
          <MaterialCommunityIcons
            name="bell-off-outline"
            size={15}
            color="rgba(255,255,255,0.35)"
          />
        ) : null}
      </View>
    </TouchableOpacity>
  );
};

const ActivityRow = ({
  activity,
  onPress,
}: {
  activity: TribeActivity;
  onPress: () => void;
}) => (
  <TouchableOpacity
    activeOpacity={0.75}
    onPress={onPress}
    style={styles.activityRow}
  >
    <View
      style={[styles.activityAvatar, { backgroundColor: activity.avatarBg }]}
    >
      <Text style={[styles.activityInitials, { color: activity.avatarText }]}>
        {activity.initials}
      </Text>
    </View>
    <View style={styles.activityInfo}>
      <Text style={styles.activityCopy}>
        <Text style={styles.activityName}>{activity.name}</Text>{' '}
        {activity.action}
      </Text>
      <View style={styles.activityMeta}>
        <View
          style={[
            styles.activityTribe,
            { backgroundColor: colorAlpha(activity.tribeColor, 0.14) },
          ]}
        >
          <Text
            style={[styles.activityTribeText, { color: activity.tribeColor }]}
          >
            {activity.tribeName}
          </Text>
        </View>
        <Text style={styles.activityTime}>{activity.timeAgo}</Text>
      </View>
    </View>
    <MaterialCommunityIcons
      name="chevron-right"
      size={19}
      color="rgba(255,255,255,0.24)"
    />
  </TouchableOpacity>
);

export const TribesListScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp<MainStackParamList>>();
  const [mode, setMode] = useState<ScreenMode>('inbox');
  const [filter, setFilter] = useState<InboxFilter>('all');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [sheet, setSheet] = useState<SheetName>(null);
  const [selectedTribe, setSelectedTribe] = useState<Tribe | null>(null);
  const [joinedIds, setJoinedIds] = useState<Record<string, boolean>>({});
  const [readIds, setReadIds] = useState<Record<string, boolean>>({});
  const [mutedIds, setMutedIds] = useState<Record<string, boolean>>({});
  const [pinnedIds, setPinnedIds] = useState<Record<string, boolean>>(() =>
    tribes.reduce<Record<string, boolean>>((result, tribe) => {
      if (tribe.pinned) result[tribe.id] = true;
      return result;
    }, {}),
  );
  const [activeGenre, setActiveGenre] = useState('All');

  const joinedTribes = useMemo(
    () => tribes.filter(tribe => tribe.joined || joinedIds[tribe.id]),
    [joinedIds],
  );
  const getUnread = (tribe: Tribe) =>
    readIds[tribe.id] ? 0 : (tribe.newPosts ?? 0);
  const unreadTotal = joinedTribes.reduce(
    (total, tribe) => total + getUnread(tribe),
    0,
  );
  const attentionTotal = joinedTribes.filter(
    tribe => getUpdate(tribe).mention || getUnread(tribe) > 0,
  ).length;

  const inboxTribes = (() => {
    const sorted = [...joinedTribes].sort((a, b) => {
      const aScore =
        (getUpdate(a).mention ? 1000 : 0) +
        (pinnedIds[a.id] ? 100 : 0) +
        getUnread(a);
      const bScore =
        (getUpdate(b).mention ? 1000 : 0) +
        (pinnedIds[b.id] ? 100 : 0) +
        getUnread(b);
      return bScore - aScore;
    });
    if (filter === 'attention')
      return sorted.filter(
        tribe => getUpdate(tribe).mention || getUnread(tribe) > 0,
      );
    if (filter === 'quiet')
      return sorted.filter(
        tribe => getUnread(tribe) === 0 && !getUpdate(tribe).mention,
      );
    return sorted;
  })();

  const searchResults = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return joinedTribes;
    return [...joinedTribes, ...exploreTribesList].filter(
      tribe =>
        tribe.name.toLowerCase().includes(normalized) ||
        tribe.genre.toLowerCase().includes(normalized),
    );
  }, [joinedTribes, query]);

  const goToTribe = (tribe: Tribe) => {
    setSearchOpen(false);
    navigation.navigate('TribeDetails', { tribeId: tribe.id });
  };
  const openContext = (tribe: Tribe) => {
    setSelectedTribe(tribe);
    setSheet('context');
  };
  const toggleRead = (tribe: Tribe) => {
    track('Tribe Action', {
      tribe_id: tribe.id,
      action: readIds[tribe.id] ? 'mark_unread' : 'mark_read',
    });
    setReadIds(previous => ({ ...previous, [tribe.id]: !previous[tribe.id] }));
    setSheet(null);
  };
  const toggleMuted = (tribe: Tribe) => {
    track('Tribe Action', {
      tribe_id: tribe.id,
      action: mutedIds[tribe.id] ? 'unmute' : 'mute',
    });
    setMutedIds(previous => ({ ...previous, [tribe.id]: !previous[tribe.id] }));
    setSheet(null);
  };
  const togglePinned = (tribe: Tribe) => {
    track('Tribe Action', {
      tribe_id: tribe.id,
      action: pinnedIds[tribe.id] ? 'unpin' : 'pin',
    });
    setPinnedIds(previous => ({
      ...previous,
      [tribe.id]: !previous[tribe.id],
    }));
    setSheet(null);
  };
  const joinTribe = (tribeId: string) => {
    track(joinedIds[tribeId] ? 'Tribe Left' : 'Tribe Joined', {
      tribe_id: tribeId,
    });
    setJoinedIds(previous => ({ ...previous, [tribeId]: !previous[tribeId] }));
  };

  const renderInbox = () => (
    <>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {FILTERS.map(item => {
          const count =
            item.key === 'all'
              ? joinedTribes.length
              : item.key === 'attention'
                ? attentionTotal
                : joinedTribes.filter(
                    tribe =>
                      getUnread(tribe) === 0 && !getUpdate(tribe).mention,
                  ).length;
          return (
            <TouchableOpacity
              key={item.key}
              onPress={() => setFilter(item.key)}
              style={[
                styles.filterChip,
                filter === item.key && styles.filterChipActive,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === item.key && styles.filterTextActive,
                ]}
              >
                {item.label}
              </Text>
              <Text
                style={[
                  styles.filterCount,
                  filter === item.key && styles.filterCountActive,
                ]}
              >
                {count}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
      <SectionHeader
        title={
          filter === 'attention'
            ? 'NEEDS YOUR ATTENTION'
            : filter === 'quiet'
              ? 'QUIET TRIBES'
              : 'YOUR TRIBES'
        }
        action="Manage"
      />
      {inboxTribes.length ? (
        inboxTribes.map(tribe => (
          <TribeRow
            key={tribe.id}
            tribe={tribe}
            unread={getUnread(tribe)}
            muted={!!mutedIds[tribe.id]}
            pinned={!!pinnedIds[tribe.id]}
            onPress={() => goToTribe(tribe)}
            onLongPress={() => openContext(tribe)}
          />
        ))
      ) : (
        <View style={styles.emptyState}>
          <MaterialCommunityIcons
            name="check-decagram-outline"
            size={32}
            color="#cdbdff"
          />
          <Text style={styles.emptyTitle}>Nothing needs you right now</Text>
          <Text style={styles.emptyBody}>
            Try your full inbox or explore another corner of the scene.
          </Text>
          <TouchableOpacity onPress={() => setFilter('all')}>
            <Text style={styles.emptyAction}>Show all tribes</Text>
          </TouchableOpacity>
        </View>
      )}
    </>
  );

  const renderActivity = () => (
    <>
      <View style={styles.activityIntro}>
        <MaterialCommunityIcons name="pulse" size={19} color="#cdbdff" />
        <Text style={styles.activityIntroText}>
          A quiet feed of the moments moving your communities.
        </Text>
      </View>
      <SectionHeader title="LATEST FROM YOUR TRIBES" />
      {tribeActivities.map(activity => {
        const tribe =
          tribes.find(item => item.name === activity.tribeName) ?? tribes[0];
        return (
          <ActivityRow
            key={activity.id}
            activity={activity}
            onPress={() => goToTribe(tribe)}
          />
        );
      })}
    </>
  );

  const renderDiscover = () => {
    const discoverTribes =
      activeGenre === 'All'
        ? exploreTribesList
        : exploreTribesList.filter(tribe => tribe.genre === activeGenre);
    return (
      <>
        <View style={styles.discoveryLead}>
          <Text style={styles.discoveryEyebrow}>DISCOVER WITH CONTEXT</Text>
          <Text style={styles.discoveryTitle}>Find your next room.</Text>
          <Text style={styles.discoveryBody}>
            Recommendations are based on the scenes and cities you already
            follow.
          </Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.genreRow}
        >
          {exploreGenres.map(genre => (
            <TouchableOpacity
              key={genre}
              onPress={() => setActiveGenre(genre)}
              style={[
                styles.genreChip,
                activeGenre === genre && styles.genreChipActive,
              ]}
            >
              <Text
                style={[
                  styles.genreText,
                  activeGenre === genre && styles.genreTextActive,
                ]}
              >
                {genre}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <SectionHeader
          title={
            activeGenre === 'All'
              ? 'TRENDING IN YOUR ORBIT'
              : `${activeGenre.toUpperCase()} TRIBES`
          }
        />
        {discoverTribes.map((tribe, index) => {
          const isJoined = tribe.joined || !!joinedIds[tribe.id];
          const reason =
            index === 0
              ? 'Popular with people in Berlin Techno Heads'
              : index === 1
                ? 'Busy after this weekend’s ticket drop'
                : `Matches your ${tribe.genre.toLowerCase()} listening history`;
          return (
            <View key={tribe.id} style={styles.discoverRow}>
              <Avatar tribe={tribe} size={46} />
              <View style={styles.discoverInfo}>
                <Text numberOfLines={1} style={styles.discoverName}>
                  {tribe.name}
                </Text>
                <Text numberOfLines={1} style={styles.discoverReason}>
                  {reason}
                </Text>
                <Text style={styles.discoverMeta}>
                  {compactNumber(tribe.members)} members · {tribe.activeScore}%
                  active
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => joinTribe(tribe.id)}
                style={[
                  styles.discoveryJoin,
                  isJoined && styles.discoveryJoined,
                ]}
              >
                <Text
                  style={[
                    styles.discoveryJoinText,
                    isJoined && styles.discoveryJoinedText,
                  ]}
                >
                  {isJoined ? 'Joined' : 'Join'}
                </Text>
              </TouchableOpacity>
            </View>
          );
        })}
      </>
    );
  };

  const contextMuted = selectedTribe ? !!mutedIds[selectedTribe.id] : false;
  const contextPinned = selectedTribe ? !!pinnedIds[selectedTribe.id] : false;
  const contextRead = selectedTribe ? !!readIds[selectedTribe.id] : false;

  return (
    <SwipeContainer>
      <ScreenWrapper style={styles.container} withSafeArea={false}>
        <View style={[styles.header, { paddingTop: (insets.top || 16) + 10 }]}>
          <View>
            <Text style={styles.eyebrow}>YOUR COMMUNITY INBOX</Text>
            <Text style={styles.headerTitle}>Tribes</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              accessibilityLabel="Search tribes"
              onPress={() => setSearchOpen(true)}
              style={styles.headerButton}
            >
              <MaterialCommunityIcons
                name="magnify"
                size={22}
                color="#f5f4f7"
              />
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityLabel="Create"
              onPress={() => setSheet('create')}
              style={styles.createButton}
            >
              <MaterialCommunityIcons name="plus" size={21} color="#17101f" />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.modeTabs}>
          {MODES.map(item => (
            <TouchableOpacity
              key={item.key}
              onPress={() => setMode(item.key)}
              style={[
                styles.modeTab,
                mode === item.key && styles.modeTabActive,
              ]}
            >
              <Text
                style={[
                  styles.modeTabText,
                  mode === item.key && styles.modeTabTextActive,
                ]}
              >
                {item.label}
              </Text>
              {item.key === 'inbox' && unreadTotal > 0 ? (
                <View style={styles.modeBadge}>
                  <Text style={styles.modeBadgeText}>{attentionTotal}</Text>
                </View>
              ) : null}
            </TouchableOpacity>
          ))}
        </View>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: insets.bottom + 106 },
          ]}
        >
          {mode === 'inbox' ? renderInbox() : null}
          {mode === 'activity' ? renderActivity() : null}
          {mode === 'discover' ? renderDiscover() : null}
        </ScrollView>
        <Modal
          animationType="slide"
          transparent
          visible={searchOpen}
          onRequestClose={() => setSearchOpen(false)}
        >
          <View style={styles.searchModal}>
            <View
              style={[
                styles.searchPanel,
                { paddingTop: (insets.top || 16) + 10 },
              ]}
            >
              <View style={styles.searchTopRow}>
                <TouchableOpacity
                  onPress={() => {
                    setSearchOpen(false);
                    setQuery('');
                  }}
                  style={styles.backButton}
                >
                  <MaterialCommunityIcons
                    name="arrow-left"
                    size={22}
                    color="#f5f4f7"
                  />
                </TouchableOpacity>
                <View style={styles.searchInputWrap}>
                  <MaterialCommunityIcons
                    name="magnify"
                    size={19}
                    color="rgba(255,255,255,0.45)"
                  />
                  <TextInput
                    autoFocus
                    autoCapitalize="none"
                    onChangeText={setQuery}
                    placeholder="Search tribes, scenes, people"
                    placeholderTextColor="rgba(255,255,255,0.38)"
                    style={styles.searchInput}
                    value={query}
                  />
                </View>
              </View>
              {!query ? (
                <View>
                  <SectionHeader title="JUMP BACK IN" />
                  {joinedTribes.slice(0, 3).map(tribe => (
                    <TouchableOpacity
                      key={tribe.id}
                      onPress={() => goToTribe(tribe)}
                      style={styles.searchSuggestion}
                    >
                      <Avatar tribe={tribe} size={40} />
                      <View style={styles.searchSuggestionInfo}>
                        <Text style={styles.searchSuggestionName}>
                          {tribe.name}
                        </Text>
                        <Text style={styles.searchSuggestionMeta}>
                          {getUpdate(tribe).preview}
                        </Text>
                      </View>
                      <MaterialCommunityIcons
                        name="arrow-top-left"
                        size={17}
                        color="rgba(255,255,255,0.35)"
                      />
                    </TouchableOpacity>
                  ))}
                </View>
              ) : (
                <View>
                  <SectionHeader title={`${searchResults.length} RESULTS`} />
                  {searchResults.map(tribe => (
                    <TouchableOpacity
                      key={tribe.id}
                      onPress={() => goToTribe(tribe)}
                      style={styles.searchSuggestion}
                    >
                      <Avatar tribe={tribe} size={40} />
                      <View style={styles.searchSuggestionInfo}>
                        <Text style={styles.searchSuggestionName}>
                          {tribe.name}
                        </Text>
                        <Text style={styles.searchSuggestionMeta}>
                          {tribe.genre} · {compactNumber(tribe.members)} members
                        </Text>
                      </View>
                      <MaterialCommunityIcons
                        name="chevron-right"
                        size={19}
                        color="rgba(255,255,255,0.35)"
                      />
                    </TouchableOpacity>
                  ))}
                  {!searchResults.length ? (
                    <View style={styles.searchEmpty}>
                      <Text style={styles.emptyTitle}>No tribes found</Text>
                      <Text style={styles.emptyBody}>
                        Try a scene, city, or community name.
                      </Text>
                    </View>
                  ) : null}
                </View>
              )}
            </View>
          </View>
        </Modal>
        <Modal
          animationType="fade"
          transparent
          visible={sheet !== null}
          onRequestClose={() => setSheet(null)}
        >
          <Pressable
            style={styles.sheetBackdrop}
            onPress={() => setSheet(null)}
          >
            <Pressable
              style={[
                styles.sheet,
                { paddingBottom: Math.max(insets.bottom, 18) + 8 },
              ]}
              onPress={event => event.stopPropagation()}
            >
              <View style={styles.sheetHandle} />
              {sheet === 'create' ? (
                <>
                  <Text style={styles.sheetTitle}>
                    What are you bringing together?
                  </Text>
                  <Text style={styles.sheetSubtitle}>
                    Start with the intent; you can shape the details next.
                  </Text>
                  <TouchableOpacity
                    style={styles.sheetAction}
                    onPress={() => setSheet(null)}
                  >
                    <View
                      style={[styles.sheetActionIcon, styles.tribeActionIcon]}
                    >
                      <MaterialCommunityIcons
                        name="account-group-outline"
                        size={21}
                        color="#cdbdff"
                      />
                    </View>
                    <View style={styles.sheetActionCopy}>
                      <Text style={styles.sheetActionTitle}>Start a tribe</Text>
                      <Text style={styles.sheetActionBody}>
                        Build a lasting community around a scene or sound.
                      </Text>
                    </View>
                    <MaterialCommunityIcons
                      name="chevron-right"
                      size={20}
                      color="rgba(255,255,255,0.34)"
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.sheetAction}
                    onPress={() => setSheet(null)}
                  >
                    <View
                      style={[styles.sheetActionIcon, styles.crewActionIcon]}
                    >
                      <MaterialCommunityIcons
                        name="calendar-plus"
                        size={21}
                        color="#78e6f5"
                      />
                    </View>
                    <View style={styles.sheetActionCopy}>
                      <Text style={styles.sheetActionTitle}>Plan a crew</Text>
                      <Text style={styles.sheetActionBody}>
                        Gather people around a specific event or night.
                      </Text>
                    </View>
                    <MaterialCommunityIcons
                      name="chevron-right"
                      size={20}
                      color="rgba(255,255,255,0.34)"
                    />
                  </TouchableOpacity>
                </>
              ) : selectedTribe ? (
                <>
                  <View style={styles.contextHeading}>
                    <Avatar tribe={selectedTribe} size={42} />
                    <View>
                      <Text style={styles.sheetTitle}>
                        {selectedTribe.name}
                      </Text>
                      <Text style={styles.sheetSubtitle}>
                        Quick actions for this tribe
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={styles.contextAction}
                    onPress={() => toggleRead(selectedTribe)}
                  >
                    <MaterialCommunityIcons
                      name={contextRead ? 'email-mark-as-unread' : 'check-all'}
                      size={20}
                      color="#f5f4f7"
                    />
                    <Text style={styles.contextActionText}>
                      {contextRead ? 'Mark as unread' : 'Mark as read'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.contextAction}
                    onPress={() => togglePinned(selectedTribe)}
                  >
                    <MaterialCommunityIcons
                      name={contextPinned ? 'pin-off-outline' : 'pin-outline'}
                      size={20}
                      color="#f5f4f7"
                    />
                    <Text style={styles.contextActionText}>
                      {contextPinned ? 'Unpin tribe' : 'Pin tribe'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.contextAction}
                    onPress={() => toggleMuted(selectedTribe)}
                  >
                    <MaterialCommunityIcons
                      name={contextMuted ? 'bell-outline' : 'bell-off-outline'}
                      size={20}
                      color="#f5f4f7"
                    />
                    <Text style={styles.contextActionText}>
                      {contextMuted
                        ? 'Unmute notifications'
                        : 'Mute notifications'}
                    </Text>
                  </TouchableOpacity>
                </>
              ) : null}
            </Pressable>
          </Pressable>
        </Modal>
      </ScreenWrapper>
    </SwipeContainer>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0910' },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 14,
    paddingHorizontal: 20,
  },
  eyebrow: {
    color: 'rgba(205,189,255,0.64)',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 3,
  },
  headerTitle: {
    color: '#f8f7fb',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  headerActions: { flexDirection: 'row', gap: 10 },
  headerButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderColor: 'rgba(255,255,255,0.09)',
    borderRadius: 20,
    borderWidth: 1,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  createButton: {
    alignItems: 'center',
    backgroundColor: '#cdbdff',
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  modeTabs: {
    borderBottomColor: 'rgba(255,255,255,0.08)',
    borderBottomWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: 16,
  },
  modeTab: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    paddingBottom: 12,
    paddingTop: 4,
  },
  modeTabActive: { borderBottomColor: '#cdbdff', borderBottomWidth: 2 },
  modeTabText: {
    color: 'rgba(255,255,255,0.42)',
    fontSize: 13,
    fontWeight: '700',
  },
  modeTabTextActive: { color: '#f8f7fb' },
  modeBadge: {
    alignItems: 'center',
    backgroundColor: '#cdbdff',
    borderRadius: 9,
    height: 18,
    justifyContent: 'center',
    minWidth: 18,
    paddingHorizontal: 4,
  },
  modeBadgeText: { color: '#17101f', fontSize: 10, fontWeight: '900' },
  content: { paddingBottom: 110 },
  catchUpCard: {
    alignItems: 'center',
    backgroundColor: '#171224',
    borderColor: 'rgba(205,189,255,0.2)',
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 18,
    padding: 14,
  },
  catchUpIcon: {
    alignItems: 'center',
    backgroundColor: '#cdbdff',
    borderRadius: 15,
    height: 30,
    justifyContent: 'center',
    marginRight: 11,
    width: 30,
  },
  catchUpCopy: { flex: 1, minWidth: 0 },
  catchUpTitle: { color: '#f8f7fb', fontSize: 13, fontWeight: '800' },
  catchUpBody: { color: 'rgba(255,255,255,0.5)', fontSize: 11, marginTop: 3 },
  catchUpButton: {
    backgroundColor: 'rgba(205,189,255,0.16)',
    borderRadius: 14,
    marginLeft: 8,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  catchUpButtonText: { color: '#dfd6ff', fontSize: 11, fontWeight: '800' },
  filterRow: { gap: 8, paddingHorizontal: 16, paddingTop: 16 },
  filterChip: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.045)',
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  filterChipActive: {
    backgroundColor: 'rgba(205,189,255,0.14)',
    borderColor: 'rgba(205,189,255,0.45)',
  },
  filterText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 11,
    fontWeight: '700',
  },
  filterTextActive: { color: '#f0ebff' },
  filterCount: {
    color: 'rgba(255,255,255,0.35)',
    fontSize: 10,
    fontWeight: '800',
  },
  filterCountActive: { color: '#cdbdff' },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  sectionTitle: {
    color: 'rgba(255,255,255,0.44)',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  sectionAction: { color: '#cdbdff', fontSize: 11, fontWeight: '800' },
  tribeRow: {
    alignItems: 'center',
    flexDirection: 'row',
    minHeight: 78,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  tribeRowQuiet: { opacity: 0.58 },
  tribeRowMuted: { opacity: 0.48 },
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    position: 'relative',
  },
  presenceDot: {
    backgroundColor: '#52e69c',
    borderColor: '#0a0910',
    borderRadius: 6,
    borderWidth: 2,
    bottom: 0,
    height: 12,
    position: 'absolute',
    right: 0,
    width: 12,
  },
  tribeInfo: { flex: 1, minWidth: 0 },
  tribeTitleLine: { alignItems: 'center', flexDirection: 'row', gap: 6 },
  tribeName: {
    color: '#e7e5eb',
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '700',
  },
  tribeNameUnread: { color: '#fff', fontWeight: '900' },
  mentionLabel: {
    backgroundColor: 'rgba(255,125,185,0.14)',
    borderRadius: 6,
    color: '#ffafd3',
    fontSize: 8,
    fontWeight: '900',
    overflow: 'hidden',
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  tribePreview: { color: 'rgba(255,255,255,0.43)', fontSize: 12, marginTop: 3 },
  tribePreviewUnread: { color: 'rgba(255,255,255,0.7)' },
  tribeSubline: { color: 'rgba(255,255,255,0.28)', fontSize: 10, marginTop: 4 },
  rowMeta: {
    alignItems: 'flex-end',
    alignSelf: 'stretch',
    justifyContent: 'space-between',
    marginLeft: 8,
    paddingVertical: 3,
  },
  rowTime: { color: 'rgba(255,255,255,0.3)', fontSize: 10, fontWeight: '700' },
  rowTimeUnread: { color: '#cdbdff' },
  unreadBadge: {
    alignItems: 'center',
    backgroundColor: '#cdbdff',
    borderRadius: 10,
    justifyContent: 'center',
    minWidth: 20,
    paddingHorizontal: 5,
    paddingVertical: 3,
  },
  unreadText: { color: '#17101f', fontSize: 10, fontWeight: '900' },
  emptyState: { alignItems: 'center', paddingHorizontal: 45, paddingTop: 38 },
  emptyTitle: {
    color: '#f5f4f7',
    fontSize: 15,
    fontWeight: '800',
    marginTop: 10,
    textAlign: 'center',
  },
  emptyBody: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
    textAlign: 'center',
  },
  emptyAction: {
    color: '#cdbdff',
    fontSize: 12,
    fontWeight: '800',
    marginTop: 14,
  },
  orbitRow: {
    alignItems: 'center',
    backgroundColor: 'rgba(120,230,245,0.055)',
    borderColor: 'rgba(120,230,245,0.18)',
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 12,
    padding: 12,
  },
  orbitIcon: {
    alignItems: 'center',
    backgroundColor: 'rgba(120,230,245,0.12)',
    borderRadius: 16,
    height: 36,
    justifyContent: 'center',
    marginRight: 10,
    width: 36,
  },
  orbitInfo: { flex: 1, minWidth: 0 },
  orbitName: { color: '#f5f4f7', fontSize: 13, fontWeight: '800' },
  orbitReason: { color: 'rgba(120,230,245,0.78)', fontSize: 10, marginTop: 3 },
  joinButton: {
    backgroundColor: '#78e6f5',
    borderRadius: 15,
    marginLeft: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  joinButtonText: { color: '#0a2529', fontSize: 10, fontWeight: '900' },
  activityIntro: {
    alignItems: 'center',
    backgroundColor: 'rgba(205,189,255,0.07)',
    borderBottomColor: 'rgba(205,189,255,0.1)',
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 9,
    marginTop: 12,
    paddingHorizontal: 20,
    paddingVertical: 13,
  },
  activityIntroText: {
    color: 'rgba(255,255,255,0.55)',
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
  },
  activityRow: {
    alignItems: 'center',
    borderBottomColor: 'rgba(255,255,255,0.055)',
    borderBottomWidth: 1,
    flexDirection: 'row',
    marginLeft: 20,
    minHeight: 77,
    paddingRight: 16,
    paddingVertical: 12,
  },
  activityAvatar: {
    alignItems: 'center',
    borderRadius: 19,
    height: 38,
    justifyContent: 'center',
    marginRight: 11,
    width: 38,
  },
  activityInitials: { fontSize: 11, fontWeight: '900' },
  activityInfo: { flex: 1, minWidth: 0 },
  activityCopy: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    lineHeight: 17,
  },
  activityName: { color: '#f7f6fa', fontWeight: '900' },
  activityMeta: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 7,
    marginTop: 6,
  },
  activityTribe: { borderRadius: 8, paddingHorizontal: 6, paddingVertical: 3 },
  activityTribeText: { fontSize: 9, fontWeight: '800' },
  activityTime: { color: 'rgba(255,255,255,0.3)', fontSize: 10 },
  discoveryLead: { paddingHorizontal: 20, paddingTop: 24 },
  discoveryEyebrow: {
    color: '#78e6f5',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  discoveryTitle: {
    color: '#f8f7fb',
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginTop: 6,
  },
  discoveryBody: {
    color: 'rgba(255,255,255,0.53)',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 7,
    maxWidth: 310,
  },
  genreRow: { gap: 8, paddingHorizontal: 16, paddingTop: 18 },
  genreChip: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderColor: 'rgba(255,255,255,0.09)',
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  genreChipActive: { backgroundColor: '#cdbdff', borderColor: '#cdbdff' },
  genreText: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 11,
    fontWeight: '700',
  },
  genreTextActive: { color: '#17101f', fontWeight: '900' },
  discoverRow: {
    alignItems: 'center',
    borderBottomColor: 'rgba(255,255,255,0.055)',
    borderBottomWidth: 1,
    flexDirection: 'row',
    marginLeft: 16,
    minHeight: 82,
    paddingRight: 16,
    paddingVertical: 12,
  },
  discoverInfo: { flex: 1, minWidth: 0 },
  discoverName: { color: '#f5f4f7', fontSize: 14, fontWeight: '800' },
  discoverReason: { color: '#78e6f5', fontSize: 10, marginTop: 3 },
  discoverMeta: { color: 'rgba(255,255,255,0.32)', fontSize: 10, marginTop: 4 },
  discoveryJoin: {
    backgroundColor: 'rgba(205,189,255,0.14)',
    borderColor: 'rgba(205,189,255,0.42)',
    borderRadius: 15,
    borderWidth: 1,
    marginLeft: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  discoveryJoined: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: 'rgba(255,255,255,0.12)',
  },
  discoveryJoinText: { color: '#dcd3ff', fontSize: 10, fontWeight: '900' },
  discoveryJoinedText: { color: 'rgba(255,255,255,0.44)' },
  searchModal: { backgroundColor: '#0a0910', flex: 1 },
  searchPanel: { flex: 1 },
  searchTopRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
  },
  backButton: {
    alignItems: 'center',
    height: 40,
    justifyContent: 'center',
    width: 32,
  },
  searchInputWrap: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.075)',
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 13,
    borderWidth: 1,
    flex: 1,
    flexDirection: 'row',
    height: 44,
    paddingHorizontal: 12,
  },
  searchInput: {
    color: '#f8f7fb',
    flex: 1,
    fontSize: 13,
    height: '100%',
    marginLeft: 8,
    padding: 0,
  },
  searchSuggestion: {
    alignItems: 'center',
    flexDirection: 'row',
    minHeight: 64,
    paddingHorizontal: 20,
  },
  searchSuggestionInfo: { flex: 1, marginRight: 12, minWidth: 0 },
  searchSuggestionName: { color: '#f7f6fa', fontSize: 13, fontWeight: '800' },
  searchSuggestionMeta: {
    color: 'rgba(255,255,255,0.43)',
    fontSize: 11,
    marginTop: 3,
  },
  searchEmpty: { paddingHorizontal: 40, paddingTop: 45 },
  sheetBackdrop: {
    backgroundColor: 'rgba(0,0,0,0.62)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#1a1722',
    borderColor: 'rgba(255,255,255,0.1)',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  sheetHandle: {
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.24)',
    borderRadius: 2,
    height: 4,
    marginBottom: 20,
    width: 36,
  },
  sheetTitle: { color: '#f8f7fb', fontSize: 17, fontWeight: '800' },
  sheetSubtitle: {
    color: 'rgba(255,255,255,0.48)',
    fontSize: 12,
    lineHeight: 17,
    marginTop: 5,
  },
  sheetAction: {
    alignItems: 'center',
    borderBottomColor: 'rgba(255,255,255,0.07)',
    borderBottomWidth: 1,
    flexDirection: 'row',
    minHeight: 75,
    paddingVertical: 11,
  },
  sheetActionIcon: {
    alignItems: 'center',
    borderRadius: 15,
    height: 42,
    justifyContent: 'center',
    marginRight: 12,
    width: 42,
  },
  tribeActionIcon: { backgroundColor: 'rgba(205,189,255,0.15)' },
  crewActionIcon: { backgroundColor: 'rgba(120,230,245,0.13)' },
  sheetActionCopy: { flex: 1 },
  sheetActionTitle: { color: '#f7f6fa', fontSize: 14, fontWeight: '800' },
  sheetActionBody: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 11,
    lineHeight: 16,
    marginTop: 3,
  },
  contextHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 15,
  },
  contextAction: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 13,
    minHeight: 48,
  },
  contextActionText: { color: '#f7f6fa', fontSize: 14, fontWeight: '700' },
});
