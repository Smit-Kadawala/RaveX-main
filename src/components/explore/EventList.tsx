import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { track } from '$analytics';
import { useExploreEvents, type ExploreEventParams } from '$api';
import type { MainStackParamList } from '../../navigation/types';
import { usePullToRefresh } from '../../hooks/usePullToRefresh';
import { EventRow } from './EventCards';
import { LoadError, Loading } from './StateMessage';
import { explore } from './theme';

export const useOpenEvent = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  return (id: string) => {
    track('Announcement Opened', { announcement_id: id });
    navigation.navigate('AnnouncementDetails', { announcementId: id });
  };
};

/** Endless list of events matching the filter, with loading and error states. */
export const EventList = ({
  params,
  header,
  empty,
  bottomInset = 32,
  onRefresh,
}: {
  params: ExploreEventParams;
  header?: (total: number | undefined) => React.ReactElement | null;
  empty: React.ReactElement;
  bottomInset?: number;
  /** Refreshes anything else on the screen when the list is pulled down. */
  onRefresh?: () => Promise<unknown>;
}) => {
  const openEvent = useOpenEvent();
  const query = useExploreEvents(params);
  const pull = usePullToRefresh(() =>
    Promise.all([query.refetch(), onRefresh?.()]),
  );
  // Pages are read one after another, so an event posted in between can
  // appear twice.
  const items = useMemo(() => {
    const seen = new Set<string>();
    return (query.data?.pages ?? [])
      .flatMap(page => page.items)
      .filter(item => !seen.has(item.id) && seen.add(item.id));
  }, [query.data]);

  return (
    <FlatList
      contentContainerStyle={[styles.content, { paddingBottom: bottomInset }]}
      data={items}
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      keyExtractor={item => item.id}
      ListEmptyComponent={
        query.isLoading ? (
          <Loading />
        ) : query.isError ? (
          <LoadError onRetry={() => void query.refetch()} />
        ) : (
          empty
        )
      }
      ListFooterComponent={
        query.isFetchingNextPage ? (
          <ActivityIndicator color={explore.pinkText} style={styles.footer} />
        ) : null
      }
      ListHeaderComponent={header?.(query.data?.pages[0]?.total)}
      onEndReached={() => {
        if (query.hasNextPage && !query.isFetchingNextPage)
          void query.fetchNextPage();
      }}
      onEndReachedThreshold={0.5}
      refreshControl={
        <RefreshControl
          onRefresh={pull.onRefresh}
          refreshing={pull.refreshing}
          tintColor={explore.pinkText}
        />
      }
      renderItem={({ item }) => (
        <EventRow event={item} onPress={() => openEvent(item.id)} />
      )}
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: 18 },
  footer: { marginVertical: 14 },
});
