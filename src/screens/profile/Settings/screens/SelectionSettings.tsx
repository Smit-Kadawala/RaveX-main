import React, { useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { PreferenceOption } from '$api/auth';
import { ConversationListSkeleton } from '$components/chat';
import { useAppStore } from '$zustand/app';
import {
  SettingsButton,
  SettingsChip,
  SettingsDescription,
  SettingsEmpty,
  SettingsError,
  SettingsSearch,
  SettingsSection,
} from '../components/SettingsPrimitives';
import { useTaste, type TasteCategory } from '../useTaste';

const descriptions: Record<TasteCategory, string> = {
  genres: 'Events with these genres come first in For You on Explore.',
  artists: 'Events with these artists come first in For You on Explore.',
};

export function SelectionSettings({
  category,
  onSaved,
}: {
  category: TasteCategory;
  onSaved: () => void;
}) {
  const { query, taste, save } = useTaste();
  const showGrowl = useAppStore(state => state.showGrowl);
  const [search, setSearch] = useState('');
  const [showAllArtists, setShowAllArtists] = useState(false);
  // Choices not saved yet; null until something is changed.
  const [draft, setDraft] = useState<string[] | null>(null);
  if (query.isLoading) return <ConversationListSkeleton compact count={6} />;
  if (!taste)
    return (
      <SettingsError
        onRetry={() => void query.refetch()}
        text={`Couldn’t load ${category}.`}
      />
    );
  const options: PreferenceOption[] = taste[category];
  const selected =
    draft ?? options.filter(item => item.selected).map(item => item.id);
  const toggle = (id: string) =>
    setDraft(
      selected.includes(id)
        ? selected.filter(item => item !== id)
        : [...selected, id],
    );
  const filtered = options.filter(item =>
    item.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const itemRow = (item: PreferenceOption) => (
    <TouchableOpacity
      key={item.id}
      onPress={() => toggle(item.id)}
      style={styles.artistRow}
    >
      <View style={styles.avatar}>
        <Text style={styles.initial}>
          {item.name.slice(0, 1).toUpperCase()}
        </Text>
        {/* Covers the initial once it loads. */}
        {item.image ? (
          <Image source={{ uri: item.image }} style={styles.photo} />
        ) : null}
      </View>
      <View style={styles.artistCopy}>
        <Text style={styles.artistName}>{item.name}</Text>
        {item.description || item.genre ? (
          <Text style={styles.artistMeta}>
            {item.description || item.genre}
          </Text>
        ) : null}
      </View>
      <View
        style={[styles.addButton, selected.includes(item.id) && styles.added]}
      >
        <Text style={styles.addText}>
          {selected.includes(item.id) ? '✓' : '+'}
        </Text>
      </View>
    </TouchableOpacity>
  );
  return (
    <>
      <SettingsDescription>{descriptions[category]}</SettingsDescription>
      <SettingsSearch
        value={search}
        onChangeText={setSearch}
        placeholder={`Search ${category}`}
      />
      {category === 'genres' ? (
        <SettingsSection title="AVAILABLE GENRES">
          <View style={styles.chips}>
            {filtered.map(item => (
              <SettingsChip
                key={item.id}
                label={item.name}
                selected={selected.includes(item.id)}
                onPress={() => toggle(item.id)}
              />
            ))}
            {!filtered.length ? (
              <SettingsEmpty>No genres match your search.</SettingsEmpty>
            ) : null}
          </View>
        </SettingsSection>
      ) : (
        <>
          <SettingsSection title="AVAILABLE ARTISTS">
            {filtered
              .filter(item => !selected.includes(item.id))
              .slice(0, showAllArtists || search ? undefined : 5)
              .map(itemRow)}
            {!filtered.some(item => !selected.includes(item.id)) ? (
              <SettingsEmpty>No artists match your search.</SettingsEmpty>
            ) : null}
          </SettingsSection>
          <SettingsSection title={`YOUR ARTISTS (${selected.length})`}>
            {filtered.filter(item => selected.includes(item.id)).length ? (
              filtered.filter(item => selected.includes(item.id)).map(itemRow)
            ) : (
              <SettingsEmpty>No artists chosen yet.</SettingsEmpty>
            )}
          </SettingsSection>
          {filtered.filter(item => !selected.includes(item.id)).length > 5 &&
          !search ? (
            <TouchableOpacity
              onPress={() => setShowAllArtists(value => !value)}
            >
              <Text style={styles.seeAll}>
                {showAllArtists ? 'Show Less' : 'See All Artists'}
              </Text>
            </TouchableOpacity>
          ) : null}
        </>
      )}
      <SettingsButton
        disabled={!draft || save.isPending}
        onPress={() =>
          save.mutate(
            { category, ids: selected },
            {
              onSuccess: () => {
                showGrowl('Preferences saved.', 'success');
                onSaved();
              },
            },
          )
        }
        title={save.isPending ? 'Saving…' : 'Save Selection'}
      />
      {save.isError ? (
        <Text style={styles.saveError}>
          Could not save these preferences. Check your connection and try again.
        </Text>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  seeAll: {
    color: '#d1a6ff',
    fontSize: 12,
    textAlign: 'right',
    paddingVertical: 9,
  },
  saveError: {
    color: '#ff8390',
    fontSize: 12,
    textAlign: 'center',
    marginTop: -8,
    marginBottom: 12,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    paddingVertical: 11,
  },
  artistRow: {
    minHeight: 49,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#192940',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#1a2940',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photo: { ...StyleSheet.absoluteFill, borderRadius: 16 },
  initial: { fontSize: 13, color: '#dabaff', fontWeight: '700' },
  artistCopy: { flex: 1 },
  artistName: { color: '#eef2fa', fontSize: 13 },
  artistMeta: { color: '#91a6c5', fontSize: 10, marginTop: 3 },
  addButton: {
    width: 29,
    height: 29,
    borderRadius: 15,
    backgroundColor: '#8e2be8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  added: { backgroundColor: '#25334b' },
  addText: { color: '#fff', fontSize: 20, fontWeight: '500', lineHeight: 24 },
});
