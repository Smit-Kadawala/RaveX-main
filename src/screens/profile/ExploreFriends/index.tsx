import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Connection } from '$api/social';
import { useToggleFollow, useUsers } from '$api/profile/hooks';
import { useSessionStore } from '$zustand/session';
import type { MainStackParamList } from '../../../navigation/types';
import { RaveXAlert } from '$components/RaveXAlert';
import { ConversationListSkeleton } from '$components/chat';
import { usePullToRefresh } from '../../../hooks/usePullToRefresh';

export const ExploreFriendsScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const userId = useSessionStore(state => state.session?.userId ?? '');
  const people = useUsers(userId);
  const pull = usePullToRefresh(() => people.refetch());
  const toggleFollow = useToggleFollow();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const needle = search.trim().replace(/^@/, '').toLocaleLowerCase();
    const list = people.data ?? [];
    if (!needle) return list;
    return list.filter(person =>
      `${person.display_name} ${person.handle}`
        .toLocaleLowerCase()
        .includes(needle),
    );
  }, [people.data, search]);

  const renderPerson = ({ item }: { item: Connection }) => (
    <View style={styles.personRow}>
      <Pressable
        accessibilityLabel={`Open ${item.display_name || item.handle}'s profile`}
        accessibilityRole="button"
        onPress={() =>
          navigation.navigate('UserProfile', {
            handle: item.handle,
            userId: item.id,
          })
        }
        style={styles.personIdentity}
      >
        {item.avatar_url ? (
          <Image source={{ uri: item.avatar_url }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarFallback]}>
            <Icon color="#CDBDFF" name="account" size={22} />
          </View>
        )}
        <View style={styles.personCopy}>
          <View style={styles.nameLine}>
            <Text numberOfLines={1} style={styles.displayName}>
              {item.display_name || item.handle}
            </Text>
            {item.verified ? (
              <Icon color="#3CD7FF" name="check-decagram" size={15} />
            ) : null}
          </View>
          <Text numberOfLines={1} style={styles.handle}>
            @{item.handle}
          </Text>
        </View>
      </Pressable>
      <Pressable
        accessibilityLabel={
          item.is_following
            ? `Unfollow @${item.handle}`
            : `Follow @${item.handle}`
        }
        accessibilityRole="button"
        disabled={toggleFollow.isPending}
        onPress={() =>
          toggleFollow.mutate(
            {
              userId: item.id,
              following: item.is_following,
            },
            {
              onError: error =>
                RaveXAlert.alert('Couldn’t update follow', error.message),
            },
          )
        }
        style={item.is_following ? styles.followingButton : styles.followButton}
      >
        {item.is_following ? (
          <Icon color="#D5D1DF" name="check" size={15} />
        ) : (
          <Icon color="#07080B" name="plus" size={15} />
        )}
        <Text
          style={item.is_following ? styles.followingText : styles.followText}
        >
          {item.is_following ? 'Following' : 'Follow'}
        </Text>
      </Pressable>
    </View>
  );

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 4 }]}>
        <Pressable
          accessibilityLabel="Back"
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
          style={styles.headerButton}
        >
          <Icon color="#FCF6FF" name="arrow-left" size={22} />
        </Pressable>
        <Text style={styles.title}>Find Friends</Text>
        <View style={styles.headerButton} />
      </View>
      <FlatList
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 32 },
        ]}
        data={filtered}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        keyExtractor={person => person.id}
        refreshControl={
          <RefreshControl
            onRefresh={pull.onRefresh}
            refreshing={pull.refreshing}
            tintColor="#3CD7FF"
          />
        }
        ListHeaderComponent={
          <>
            <View style={styles.searchBox}>
              <Icon color="#9293A2" name="magnify" size={20} />
              <TextInput
                accessibilityLabel="Search people"
                autoCapitalize="none"
                onChangeText={setSearch}
                placeholder="Search people"
                placeholderTextColor="#73788B"
                returnKeyType="search"
                style={styles.searchInput}
                value={search}
              />
              {search ? (
                <Pressable
                  accessibilityLabel="Clear search"
                  onPress={() => setSearch('')}
                  style={styles.clearButton}
                >
                  <Icon color="#9293A2" name="close" size={18} />
                </Pressable>
              ) : null}
            </View>
            {people.data?.length ? (
              <View style={styles.sectionHeading}>
                <Text style={styles.sectionTitle}>
                  {search ? 'SEARCH RESULTS' : 'PEOPLE TO DISCOVER'}
                </Text>
                <Text style={styles.resultCount}>{filtered.length}</Text>
              </View>
            ) : null}
          </>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            {people.isPending ? (
              <ConversationListSkeleton compact count={5} />
            ) : (
              <>
                <Icon
                  color="#73788B"
                  name={people.isError ? 'wifi-off' : 'account-search-outline'}
                  size={34}
                />
                <Text style={styles.emptyTitle}>
                  {people.isError
                    ? 'Couldn’t load people'
                    : search
                      ? 'No matches found'
                      : 'No people found'}
                </Text>
                <Text style={styles.emptyCopy}>
                  {people.isError
                    ? 'Check your connection and try again.'
                    : search
                      ? 'Try another name or handle.'
                      : 'There are no people to show right now.'}
                </Text>
                {people.isError ? (
                  <Pressable onPress={() => void people.refetch()}>
                    <Text style={styles.retry}>Retry</Text>
                  </Pressable>
                ) : null}
              </>
            )}
          </View>
        }
        renderItem={renderPerson}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { backgroundColor: '#08090E', flex: 1 },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    minHeight: 60,
    paddingBottom: 8,
    paddingHorizontal: 18,
  },
  headerButton: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  title: {
    color: '#F8F7FC',
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  list: { flexGrow: 1, paddingHorizontal: 18 },
  searchBox: {
    alignItems: 'center',
    backgroundColor: '#12141C',
    borderColor: '#292D39',
    borderRadius: 15,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 11,
    minHeight: 54,
    paddingHorizontal: 15,
  },
  searchInput: {
    color: '#FCF6FF',
    flex: 1,
    fontSize: 14,
    minHeight: 46,
    padding: 0,
  },
  clearButton: {
    alignItems: 'center',
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  personRow: {
    alignItems: 'center',
    backgroundColor: '#101219',
    borderColor: 'rgba(255,255,255,0.055)',
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    marginBottom: 10,
    minHeight: 78,
    paddingHorizontal: 12,
  },
  personIdentity: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 12,
    minHeight: 74,
    paddingRight: 8,
  },
  avatar: { borderRadius: 25, height: 50, width: 50 },
  avatarFallback: {
    alignItems: 'center',
    backgroundColor: '#202332',
    justifyContent: 'center',
  },
  personCopy: { flex: 1 },
  nameLine: { alignItems: 'center', flexDirection: 'row', gap: 5 },
  displayName: {
    color: '#FCF6FF',
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '700',
  },
  handle: { color: '#9293A2', fontSize: 12, marginTop: 4 },
  followButton: {
    alignItems: 'center',
    backgroundColor: '#49D7F2',
    borderRadius: 13,
    flexDirection: 'row',
    gap: 5,
    justifyContent: 'center',
    minHeight: 38,
    minWidth: 86,
    paddingHorizontal: 11,
  },
  followingButton: {
    alignItems: 'center',
    backgroundColor: '#1A1C25',
    borderColor: '#393C48',
    borderRadius: 13,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 4,
    justifyContent: 'center',
    minHeight: 38,
    minWidth: 96,
    paddingHorizontal: 10,
  },
  followText: { color: '#08090E', fontSize: 12, fontWeight: '800' },
  followingText: { color: '#D5D1DF', fontSize: 11, fontWeight: '700' },
  sectionHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    marginTop: 25,
  },
  sectionTitle: {
    color: '#9293A2',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  resultCount: {
    backgroundColor: '#1B1E28',
    borderRadius: 10,
    color: '#BCC0CD',
    fontSize: 11,
    fontWeight: '700',
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  empty: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    minHeight: 260,
    paddingHorizontal: 26,
  },
  emptyTitle: {
    color: '#D7D5E1',
    fontSize: 15,
    fontWeight: '700',
    marginTop: 12,
    textAlign: 'center',
  },
  emptyCopy: {
    color: '#9293A2',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
    textAlign: 'center',
  },
  retry: {
    color: '#CDBDFF',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 14,
    padding: 10,
  },
});
