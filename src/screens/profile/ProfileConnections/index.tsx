import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import type { Connection, ConnectionType } from '$api/social';
import { useConnections, useToggleFollow } from '$api/profile/hooks';
import { useSessionStore } from '$zustand/session';
import { GlassCard } from '../../../components/GlassCard';
import { RaveXAlert } from '$components/RaveXAlert';
import type { MainStackParamList } from '../../../navigation/types';
import { usePullToRefresh } from '../../../hooks/usePullToRefresh';

export const ProfileConnectionsScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const route = useRoute<RouteProp<MainStackParamList, 'ProfileConnections'>>();
  const myUserId = useSessionStore(state => state.session?.userId ?? '');
  const userId = route.params.userId;
  const [activeTab, setActiveTab] = useState<ConnectionType>(route.params.type);

  // React Navigation can reuse this screen when another profile stat is
  // opened. Keep the selected tab aligned with the latest requested type.
  useEffect(() => {
    setActiveTab(route.params.type);
  }, [route.params.type]);

  const connections = useConnections(userId, activeTab);
  const pull = usePullToRefresh(() => connections.refetch());
  const toggleFollow = useToggleFollow();
  const items = connections.data?.pages.flatMap(page => page.items) ?? [];

  const toggle = (person: Connection) => {
    const run = () =>
      toggleFollow.mutate(
        { userId: person.id, following: person.is_following },
        {
          onError: error =>
            RaveXAlert.alert('Something went wrong', error.message),
        },
      );
    if (person.is_following)
      RaveXAlert.alert(`Unfollow @${person.handle}?`, undefined, [
        { style: 'cancel', text: 'Cancel' },
        { onPress: run, style: 'destructive', text: 'Unfollow' },
      ]);
    else run();
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity
          accessibilityLabel="Back"
          onPress={() => navigation.goBack()}
          style={styles.iconButton}
        >
          <MaterialCommunityIcons color="#cac3d8" name="arrow-left" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>RAVEX</Text>
        <View style={styles.iconButton} />
      </View>

      <FlatList
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 40 },
        ]}
        data={items}
        keyExtractor={item => item.id}
        onEndReached={() => {
          if (connections.hasNextPage && !connections.isFetchingNextPage)
            connections.fetchNextPage();
        }}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl
            onRefresh={pull.onRefresh}
            refreshing={pull.refreshing}
            tintColor="#cdbdff"
          />
        }
        ListHeaderComponent={
          <GlassCard style={styles.tabsContainer}>
            <View style={styles.tabsWrapper}>
              {(['following', 'followers'] as ConnectionType[]).map(tab => (
                <TouchableOpacity
                  key={tab}
                  onPress={() => setActiveTab(tab)}
                  style={[
                    styles.tabButton,
                    activeTab === tab && styles.tabButtonActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.tabText,
                      activeTab === tab && styles.tabTextActive,
                    ]}
                  >
                    {tab.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </GlassCard>
        }
        ListEmptyComponent={
          connections.isPending ? (
            <ConnectionListSkeleton count={4} />
          ) : (
            <View style={styles.empty}>
              <MaterialCommunityIcons
                color="#494456"
                name={
                  connections.isError ? 'wifi-off' : 'account-group-outline'
                }
                size={40}
              />
              <Text style={styles.emptyText}>
                {connections.isError
                  ? 'Couldn’t load connections. Pull to retry.'
                  : activeTab === 'following'
                    ? 'Not following anyone yet'
                    : 'No followers yet'}
              </Text>
            </View>
          )
        }
        ListFooterComponent={
          connections.isFetchingNextPage ? (
            <ConnectionListSkeleton count={2} />
          ) : null
        }
        renderItem={({ item }) => (
          <GlassCard
            onPress={() =>
              navigation.push('UserProfile', {
                handle: item.handle,
                userId: item.id,
              })
            }
            style={styles.connectionCard}
          >
            <View style={styles.connectionInfo}>
              {item.avatar_url ? (
                <Image
                  source={{ uri: item.avatar_url }}
                  style={styles.avatar}
                />
              ) : (
                <View style={[styles.avatar, styles.avatarFallback]}>
                  <MaterialCommunityIcons
                    color="#cdbdff"
                    name="account"
                    size={24}
                  />
                </View>
              )}
              <View style={styles.userCopy}>
                <View style={styles.nameLine}>
                  <Text numberOfLines={1} style={styles.userName}>
                    {item.display_name || item.handle}
                  </Text>
                  {item.verified ? (
                    <MaterialCommunityIcons
                      color="#3CD7FF"
                      name="check-decagram"
                      size={15}
                    />
                  ) : null}
                </View>
                <Text numberOfLines={1} style={styles.userHandle}>
                  @{item.handle}
                </Text>
              </View>
            </View>
            {item.id !== myUserId ? (
              <TouchableOpacity
                onPress={() => toggle(item)}
                style={
                  item.is_following ? styles.connectedBtn : styles.connectBtn
                }
              >
                <Text
                  style={
                    item.is_following
                      ? styles.connectedBtnText
                      : styles.connectBtnText
                  }
                >
                  {item.is_following ? 'FOLLOWING' : 'FOLLOW'}
                </Text>
                {item.is_following ? (
                  <MaterialCommunityIcons
                    color="#e5e2e1"
                    name="check"
                    size={16}
                  />
                ) : null}
              </TouchableOpacity>
            ) : null}
          </GlassCard>
        )}
        ItemSeparatorComponent={Separator}
      />
    </View>
  );
};

const ConnectionListSkeleton = ({ count }: { count: number }) => (
  <View
    accessibilityLabel="Loading connections"
    accessibilityRole="progressbar"
    style={styles.skeletonList}
  >
    {Array.from({ length: count }, (_, index) => (
      <React.Fragment key={index}>
        <GlassCard
          disableMountAnimation
          style={[styles.connectionCard, styles.skeletonRow]}
        >
          <View style={styles.skeletonAvatar} />
          <View style={styles.skeletonCopy}>
            <View style={styles.skeletonName} />
            <View style={styles.skeletonHandle} />
          </View>
          <View style={styles.skeletonAction} />
        </GlassCard>
        {index < count - 1 ? <Separator /> : null}
      </React.Fragment>
    ))}
  </View>
);

const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  container: { backgroundColor: '#050505', flex: 1 },
  header: {
    alignItems: 'center',
    backgroundColor: 'rgba(19, 19, 19, 0.8)',
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    borderBottomWidth: 1,
    flexDirection: 'row',
    height: 64,
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  iconButton: { padding: 8, width: 40 },
  headerTitle: {
    color: '#cdbdff',
    fontSize: 20,
    fontStyle: 'italic',
    fontWeight: '800',
    letterSpacing: -1,
  },
  scrollContent: { flexGrow: 1, paddingHorizontal: 16, paddingTop: 24 },
  tabsContainer: {
    borderRadius: 12,
    marginBottom: 24,
    marginHorizontal: 16,
    padding: 4,
  },
  tabsWrapper: { flexDirection: 'row' },
  tabButton: {
    alignItems: 'center',
    borderRadius: 8,
    flex: 1,
    paddingVertical: 12,
  },
  tabButtonActive: {
    backgroundColor: '#2a2a2a',
    shadowColor: '#7b4dff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  tabText: {
    color: '#cac3d8',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
  },
  tabTextActive: { color: '#fcf6ff' },
  separator: { height: 12 },
  connectionCard: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
  },
  skeletonList: { alignSelf: 'stretch', width: '100%' },
  skeletonRow: { minHeight: 80 },
  skeletonAvatar: {
    backgroundColor: 'rgba(205,189,255,0.16)',
    borderColor: 'rgba(205,189,255,0.08)',
    borderRadius: 24,
    borderWidth: 1,
    height: 48,
    marginRight: 16,
    width: 48,
  },
  skeletonCopy: { flex: 1, gap: 9, marginRight: 12 },
  skeletonName: {
    backgroundColor: 'rgba(205,189,255,0.15)',
    borderRadius: 5,
    height: 12,
    width: '65%',
  },
  skeletonHandle: {
    backgroundColor: 'rgba(205,189,255,0.12)',
    borderRadius: 5,
    height: 9,
    width: '44%',
  },
  skeletonAction: {
    backgroundColor: 'rgba(205,189,255,0.12)',
    borderRadius: 8,
    height: 30,
    width: 76,
  },
  connectionInfo: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    marginRight: 12,
  },
  avatar: {
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 24,
    borderWidth: 1,
    height: 48,
    marginRight: 16,
    width: 48,
  },
  avatarFallback: {
    alignItems: 'center',
    backgroundColor: '#1c1b24',
    justifyContent: 'center',
  },
  userCopy: { flex: 1 },
  nameLine: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  userName: {
    color: '#e5e2e1',
    flexShrink: 1,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 2,
  },
  userHandle: { color: '#cac3d8', fontSize: 12, opacity: 0.7 },
  connectedBtn: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  connectedBtnText: {
    color: '#e5e2e1',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
    marginRight: 4,
  },
  connectBtn: {
    backgroundColor: '#7b4dff',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  connectBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
  },
  empty: { alignItems: 'center', paddingTop: 48 },
  emptyText: { color: '#948ea1', fontSize: 14, marginTop: 12 },
});
