import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { ScreenWrapper } from '../../../components/ScreenWrapper';
import { OnboardingStackParamList } from '../../../navigation/types';
import { track } from '$analytics';
import { useAppStore } from '../../../store/useAppStore';

type Navigation = NativeStackNavigationProp<
  OnboardingStackParamList,
  'Frequencies'
>;
type TasteTab = 'genres' | 'artists' | 'fests';
type CustomOption = { id: string; name: string };

const TAB_LABELS: Record<TasteTab, string> = {
  genres: 'Genres',
  artists: 'Artists',
  fests: 'Festivals',
};

const GENRES = [
  {
    id: 'g_techno',
    name: 'Techno',
    sub: 'Industrial · Dark · Driving',
    icon: 'sine-wave',
    color: 'purple',
  },
  {
    id: 'g_bass',
    name: 'Bass music',
    sub: 'DnB · Dubstep · Halftime',
    icon: 'bullhorn-outline',
    color: 'pink',
  },
  {
    id: 'g_house',
    name: 'House',
    sub: 'Deep · Afro · Melodic',
    icon: 'music',
    color: 'purple',
  },
  {
    id: 'g_ambient',
    name: 'Ambient',
    sub: 'Drone · Experimental',
    icon: 'weather-night',
    color: 'cyan',
  },
  {
    id: 'g_trance',
    name: 'Trance',
    sub: 'Psytrance · Progressive',
    icon: 'lightning-bolt-outline',
    color: 'purple',
  },
  {
    id: 'g_experimental',
    name: 'Experimental',
    sub: 'Modular · Industrial',
    icon: 'earth',
    color: 'purple',
  },
];

const ARTISTS = [
  {
    id: 'a_skrillex',
    name: 'Skrillex',
    genre: 'Bass music · Electronic',
    followers: '12.4M',
    initials: 'SC',
    color: 'purple',
  },
  {
    id: 'a_charlotte',
    name: 'Charlotte de Witte',
    genre: 'Techno · Dark',
    followers: '3.1M',
    initials: 'CC',
    color: 'cyan',
  },
  {
    id: 'a_kode9_1',
    name: 'Kode9',
    genre: 'Dubstep · Grime · Dub',
    followers: '890K',
    initials: 'KA',
    color: 'pink',
  },
  {
    id: 'a_rival',
    name: 'Rival Consoles',
    genre: 'Ambient · Modular',
    followers: '420K',
    initials: 'RP',
    color: 'purple',
  },
  {
    id: 'a_kode9_2',
    name: 'Kode9',
    genre: 'Psytrance · Trance',
    followers: '560K',
    initials: 'KP',
    color: 'purple',
  },
];

const FESTS = [
  {
    id: 'f_berghain',
    name: 'Berghain Nights',
    meta: 'Berlin · Techno · Year-round',
    icon: 'castle',
    color: 'cyan',
  },
  {
    id: 'f_glastonbury',
    name: 'Glastonbury',
    meta: 'Somerset · Multi-genre · June',
    icon: 'tent',
    color: 'cyan',
  },
  {
    id: 'f_burningman',
    name: 'Burning Man',
    meta: 'Nevada · Art · August',
    icon: 'white-balance-sunny',
    color: 'cyan',
  },
  {
    id: 'f_sonar',
    name: 'Sonar Barcelona',
    meta: 'Barcelona · Electronic · June',
    icon: 'sine-wave',
    color: 'cyan',
  },
  {
    id: 'f_nuits',
    name: 'Nuits Sonores',
    meta: 'Lyon · Experimental · May',
    icon: 'moon-waning-crescent',
    color: 'cyan',
  },
];

export const FrequenciesScreen = () => {
  const navigation = useNavigation<Navigation>();
  const updateOnboardingData = useAppStore(state => state.updateOnboardingData);
  const showGrowl = useAppStore(state => state.showGrowl);
  const [activeTab, setActiveTab] = useState<TasteTab>('genres');
  const [selectedByTab, setSelectedByTab] = useState<
    Record<TasteTab, string[]>
  >({
    genres: [],
    artists: [],
    fests: [],
  });
  const [customOptions, setCustomOptions] = useState<
    Record<TasteTab, CustomOption[]>
  >({
    genres: [],
    artists: [],
    fests: [],
  });
  const [customDraft, setCustomDraft] = useState('');
  const [isOtherEditorOpen, setIsOtherEditorOpen] = useState(false);
  const [selectionError, setSelectionError] = useState('');

  const toggle = (id: string, tab: TasteTab = activeTab) => {
    setSelectedByTab(current => ({
      ...current,
      [tab]: current[tab].includes(id)
        ? current[tab].filter(item => item !== id)
        : [...current[tab], id],
    }));
    setSelectionError('');
  };

  const changeTab = (tab: TasteTab) => {
    setActiveTab(tab);
    setCustomDraft('');
    setIsOtherEditorOpen(false);
  };

  const addOtherOption = () => {
    const name = customDraft.trim();
    if (!name) return;

    const duplicate = customOptions[activeTab].some(
      option => option.name.toLocaleLowerCase() === name.toLocaleLowerCase(),
    );
    if (duplicate) {
      showGrowl(
        `“${name}” is already in your ${TAB_LABELS[activeTab].toLowerCase()}.`,
        'info',
      );
      return;
    }

    const option = { id: `other_${activeTab}_${Date.now()}`, name };
    setCustomOptions(current => ({
      ...current,
      [activeTab]: [...current[activeTab], option],
    }));
    setSelectedByTab(current => ({
      ...current,
      [activeTab]: [...current[activeTab], option.id],
    }));
    setCustomDraft('');
    setIsOtherEditorOpen(false);
    setSelectionError('');
  };

  const submit = () => {
    const tabs = Object.keys(TAB_LABELS) as TasteTab[];
    const showMissing = (tab: TasteTab) => {
      const message = `Choose at least one option in ${TAB_LABELS[tab]}.`;
      setSelectionError(message);
      setActiveTab(tab);
      setIsOtherEditorOpen(false);
      showGrowl(message, 'error');
    };

    // Continue walks the tabs in order: only the tab on screen is checked,
    // so picking genres never raises an error about the artists step.
    if (selectedByTab[activeTab].length === 0) {
      showMissing(activeTab);
      return;
    }
    const nextTab = tabs[tabs.indexOf(activeTab) + 1];
    if (nextTab) {
      setSelectionError('');
      changeTab(nextTab);
      return;
    }

    // Last tab: catch any earlier tab skipped by tapping the tab bar.
    const missingTab = tabs.find(tab => selectedByTab[tab].length === 0);
    if (missingTab) {
      showMissing(missingTab);
      return;
    }

    const selected = Object.values(selectedByTab).flat();
    updateOnboardingData({
      frequencies: {
        selected_items: selected,
        custom_genres: customOptions.genres
          .filter(option => selectedByTab.genres.includes(option.id))
          .map(option => option.name),
        custom_artists: customOptions.artists
          .filter(option => selectedByTab.artists.includes(option.id))
          .map(option => option.name),
        custom_festivals: customOptions.fests
          .filter(option => selectedByTab.fests.includes(option.id))
          .map(option => option.name),
      },
    });
    track('Onboarding Step Completed', {
      step: 'frequencies',
      frequencies: selected,
      genre_count: selectedByTab.genres.length,
      artist_count: selectedByTab.artists.length,
      festival_count: selectedByTab.fests.length,
    });
    navigation.navigate('EventMode');
  };

  return (
    <ScreenWrapper style={styles.container} withSafeArea={true}>
      <View style={styles.topbar}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={16} color="rgba(255,255,255,0.7)" />
        </TouchableOpacity>
        <View style={styles.stepTrack}>
          <View style={[styles.stepPill, styles.stepDone]} />
          <View style={[styles.stepPill, styles.stepDone]} />
          <View style={[styles.stepPill, styles.stepDone]} />
          <View style={[styles.stepPill, styles.stepDone]} />
          <View style={[styles.stepPill, styles.stepTodo]} />
        </View>
        <Text style={styles.stepLbl}>4 of 5</Text>
      </View>

      <View style={styles.header}>
        <Text style={styles.hEye}>Your taste</Text>
        <Text style={styles.hTitle}>What moves you?</Text>
        <Text style={styles.hSub}>
          Choose at least one from each to tune your feed.
        </Text>
      </View>

      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'genres' && styles.tabActive]}
          onPress={() => changeTab('genres')}
          activeOpacity={1}
        >
          <Text
            style={[
              styles.tabTxt,
              activeTab === 'genres' && styles.tabTxtActive,
            ]}
          >
            Genres
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'artists' && styles.tabActive]}
          onPress={() => changeTab('artists')}
          activeOpacity={1}
        >
          <Text
            style={[
              styles.tabTxt,
              activeTab === 'artists' && styles.tabTxtActive,
            ]}
          >
            Artists
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'fests' && styles.tabActive]}
          onPress={() => changeTab('fests')}
          activeOpacity={1}
        >
          <Text
            style={[
              styles.tabTxt,
              activeTab === 'fests' && styles.tabTxtActive,
            ]}
          >
            Festivals
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.counterBar}>
        <Text style={styles.ctrTxt}>Selected</Text>
        <Text style={styles.ctrNum}>
          {selectedByTab[activeTab].length} picked
        </Text>
      </View>
      {selectionError ? (
        <Text accessibilityRole="alert" style={styles.selectionError}>
          {selectionError}
        </Text>
      ) : null}

      <ScrollView contentContainerStyle={styles.scroll}>
        {activeTab === 'genres' && (
          <View style={styles.genreGrid}>
            {GENRES.map(item => {
              const on = selectedByTab.genres.includes(item.id);
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.genreCard,
                    on && item.color === 'purple' && styles.gCardOn,
                    on && item.color === 'pink' && styles.gCardOnPink,
                    on && item.color === 'cyan' && styles.gCardOnCyan,
                  ]}
                  onPress={() => toggle(item.id)}
                  activeOpacity={0.8}
                >
                  {on ? (
                    <View
                      style={[
                        styles.gCheck,
                        item.color === 'purple' && styles.gCheckOn,
                        item.color === 'pink' && styles.gCheckOnPink,
                        item.color === 'cyan' && styles.gCheckOnCyan,
                      ]}
                    >
                      <Icon name="check" size={10} color="#fff" />
                    </View>
                  ) : null}
                  <Icon
                    name={item.icon}
                    size={20}
                    color={
                      on
                        ? item.color === 'cyan'
                          ? '#67e8f9'
                          : item.color === 'pink'
                            ? '#f9a8d4'
                            : '#c084fc'
                        : 'rgba(255,255,255,0.35)'
                    }
                  />
                  <Text style={[styles.gName, on && styles.gNameOn]}>
                    {item.name}
                  </Text>
                  <Text style={styles.gSub}>{item.sub}</Text>
                </TouchableOpacity>
              );
            })}
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => setIsOtherEditorOpen(true)}
              style={[styles.genreCard, styles.otherGenreCard]}
            >
              <Icon color="#c084fc" name="plus-box-outline" size={20} />
              <Text style={styles.gNameOn}>Other</Text>
              <Text style={styles.gSub}>Add your own option</Text>
            </TouchableOpacity>
          </View>
        )}

        {activeTab === 'artists' && (
          <View style={styles.artistList}>
            {ARTISTS.map(item => {
              const on = selectedByTab.artists.includes(item.id);
              let avBg = 'rgba(184,77,255,0.2)';
              let avC = '#e9d5ff';
              if (item.color === 'cyan') {
                avBg = 'rgba(60,215,255,0.18)';
                avC = '#67e8f9';
              } else if (item.color === 'pink') {
                avBg = 'rgba(255,64,177,0.18)';
                avC = '#f9a8d4';
              } else if (item.color === 'purple') {
                avBg = 'rgba(124,58,237,0.25)';
                avC = '#c084fc';
              }

              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.artistRow, on && styles.aRowOn]}
                  onPress={() => toggle(item.id)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.artistAv, { backgroundColor: avBg }]}>
                    <Text style={[styles.artistAvTxt, { color: avC }]}>
                      {item.initials}
                    </Text>
                  </View>
                  <View style={styles.artistBody}>
                    <Text
                      style={[styles.artistName, on && styles.artistNameOn]}
                    >
                      {item.name}
                    </Text>
                    <Text style={styles.artistGenre}>{item.genre}</Text>
                  </View>
                  <Text style={styles.artistFollow}>{item.followers}</Text>
                  <View style={[styles.artistCheck, on && styles.aCheckOn]}>
                    <Icon
                      name="check"
                      size={11}
                      color={on ? '#fff' : 'transparent'}
                    />
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {activeTab === 'fests' && (
          <View style={styles.festList}>
            {FESTS.map(item => {
              const on = selectedByTab.fests.includes(item.id);
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.festCard, on && styles.fCardOn]}
                  onPress={() => toggle(item.id)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.festIcon, on && styles.fIconOn]}>
                    <Icon
                      name={item.icon}
                      size={16}
                      color={on ? '#67e8f9' : 'rgba(255,255,255,0.35)'}
                    />
                  </View>
                  <View style={styles.festBody}>
                    <Text style={[styles.festName, on && styles.festNameOn]}>
                      {item.name}
                    </Text>
                    <Text style={styles.festMeta}>{item.meta}</Text>
                  </View>
                  <View style={[styles.festCheck, on && styles.fCheckOn]}>
                    <Icon
                      name="check"
                      size={11}
                      color={on ? '#08060f' : 'transparent'}
                    />
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {activeTab !== 'genres' ? (
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => setIsOtherEditorOpen(true)}
            style={styles.otherOptionButton}
          >
            <View style={styles.otherOptionIcon}>
              <Icon color="#c084fc" name="plus" size={18} />
            </View>
            <View style={styles.otherOptionButtonCopy}>
              <Text style={styles.otherOptionButtonTitle}>Other</Text>
              <Text style={styles.otherOptionButtonSubtitle}>
                Add your own option
              </Text>
            </View>
          </TouchableOpacity>
        ) : null}

        {isOtherEditorOpen || customOptions[activeTab].length > 0 ? (
          <View style={styles.otherSection}>
            {isOtherEditorOpen ? (
              <>
                <Text style={styles.otherLabel}>
                  OTHER {TAB_LABELS[activeTab].toUpperCase()}
                </Text>
                <View style={styles.otherInputRow}>
                  <TextInput
                    accessibilityLabel={`Add another ${TAB_LABELS[activeTab].toLowerCase().replace(/s$/, '')}`}
                    autoFocus
                    onChangeText={setCustomDraft}
                    onSubmitEditing={addOtherOption}
                    placeholder={`Add a ${TAB_LABELS[activeTab].toLowerCase().replace(/s$/, '')}`}
                    placeholderTextColor="rgba(255,255,255,0.3)"
                    returnKeyType="done"
                    style={styles.otherInput}
                    value={customDraft}
                  />
                  <TouchableOpacity
                    accessibilityRole="button"
                    onPress={addOtherOption}
                    style={styles.otherAddButton}
                  >
                    <Icon color="#fff" name="plus" size={18} />
                    <Text style={styles.otherAddText}>Add</Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : null}
            {customOptions[activeTab].map(option => {
              const on = selectedByTab[activeTab].includes(option.id);
              return (
                <TouchableOpacity
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  key={option.id}
                  onPress={() => toggle(option.id)}
                  style={[styles.otherOption, on && styles.otherOptionOn]}
                >
                  <Text
                    style={[
                      styles.otherOptionText,
                      on && styles.otherOptionTextOn,
                    ]}
                  >
                    {option.name}
                  </Text>
                  <Icon
                    color={on ? '#c084fc' : 'rgba(255,255,255,0.35)'}
                    name={on ? 'check-circle' : 'checkbox-blank-circle-outline'}
                    size={20}
                  />
                </TouchableOpacity>
              );
            })}
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.cta}>
        <TouchableOpacity
          style={styles.btnMain}
          onPress={submit}
          activeOpacity={0.8}
        >
          <Text style={styles.btnMainTxt}>CONTINUE</Text>
          <Icon name="arrow-right" size={15} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.skipTxt}>
          Select at least one option in each tab.
        </Text>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#08060f',
  },
  topbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderColor: 'rgba(255,255,255,0.12)',
    borderWidth: 0.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepTrack: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
  },
  stepPill: {
    height: 3,
    borderRadius: 99,
    flex: 1,
  },
  stepDone: { backgroundColor: '#b84dff' },
  stepTodo: { backgroundColor: 'rgba(255,255,255,0.15)' },
  stepLbl: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.35)',
  },
  header: {
    paddingHorizontal: 22,
    paddingTop: 16,
  },
  hEye: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 2,
    color: '#b84dff',
    textTransform: 'uppercase',
    marginBottom: 5,
  },
  hTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  hSub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.35)',
    lineHeight: 18,
  },
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: 22,
    paddingTop: 14,
  },
  tab: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  tabActive: {
    borderBottomColor: '#b84dff',
  },
  tabTxt: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.3)',
    letterSpacing: 0.5,
  },
  tabTxtActive: {
    color: '#fff',
  },
  counterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    paddingTop: 12,
  },
  ctrTxt: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.3)',
  },
  ctrNum: {
    fontSize: 11,
    fontWeight: '700',
    color: '#c084fc',
  },
  selectionError: {
    color: '#ff72b6',
    fontSize: 11,
    paddingHorizontal: 22,
    paddingTop: 8,
  },
  scroll: {
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 28,
  },
  genreGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  genreCard: {
    width: '48.5%',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderColor: 'rgba(255,255,255,0.1)',
    borderWidth: 0.5,
    gap: 6,
    position: 'relative',
    overflow: 'hidden',
  },
  gCardOn: {
    borderColor: 'rgba(184,77,255,0.5)',
    backgroundColor: 'rgba(184,77,255,0.12)',
  },
  gCardOnCyan: {
    borderColor: 'rgba(60,215,255,0.45)',
    backgroundColor: 'rgba(60,215,255,0.1)',
  },
  gCardOnPink: {
    borderColor: 'rgba(255,64,177,0.45)',
    backgroundColor: 'rgba(255,64,177,0.1)',
  },
  otherGenreCard: {
    borderColor: 'rgba(184,77,255,0.35)',
    backgroundColor: 'rgba(184,77,255,0.06)',
  },
  gName: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.6)',
  },
  gNameOn: {
    color: '#fff',
  },
  gSub: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.25)',
  },
  gCheck: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#b84dff',
  },
  gCheckOn: { backgroundColor: '#b84dff' },
  gCheckOnCyan: { backgroundColor: '#22d3ee' },
  gCheckOnPink: { backgroundColor: '#ec4899' },
  artistList: {
    gap: 7,
  },
  artistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderColor: 'rgba(255,255,255,0.08)',
    borderWidth: 0.5,
  },
  aRowOn: {
    backgroundColor: 'rgba(184,77,255,0.1)',
    borderColor: 'rgba(184,77,255,0.4)',
  },
  artistAv: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  artistAvTxt: {
    fontSize: 13,
    fontWeight: '800',
  },
  artistBody: {
    flex: 1,
  },
  artistName: {
    fontSize: 13,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.7)',
  },
  artistNameOn: {
    color: '#fff',
  },
  artistGenre: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.28)',
  },
  artistFollow: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.25)',
  },
  artistCheck: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderColor: 'rgba(255,255,255,0.12)',
    borderWidth: 0.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aCheckOn: {
    backgroundColor: '#b84dff',
    borderColor: '#b84dff',
  },
  festList: {
    gap: 7,
  },
  otherOptionButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(184,77,255,0.06)',
    borderColor: 'rgba(184,77,255,0.3)',
    borderRadius: 14,
    borderWidth: 0.5,
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
    padding: 12,
  },
  otherOptionIcon: {
    alignItems: 'center',
    backgroundColor: 'rgba(184,77,255,0.16)',
    borderRadius: 10,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  otherOptionButtonCopy: { flex: 1 },
  otherOptionButtonTitle: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  otherOptionButtonSubtitle: {
    color: 'rgba(255,255,255,0.35)',
    fontSize: 10,
    marginTop: 2,
  },
  otherSection: {
    gap: 8,
    marginTop: 14,
  },
  otherLabel: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  otherInputRow: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    borderWidth: 0.5,
    flexDirection: 'row',
    paddingLeft: 12,
    paddingRight: 6,
  },
  otherInput: {
    color: '#fff',
    flex: 1,
    fontSize: 12,
    minHeight: 42,
    paddingVertical: 0,
  },
  otherAddButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(184,77,255,0.3)',
    borderRadius: 9,
    flexDirection: 'row',
    gap: 2,
    justifyContent: 'center',
    minHeight: 32,
    paddingHorizontal: 9,
  },
  otherAddText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  otherOption: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 10,
    borderWidth: 0.5,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 40,
    paddingHorizontal: 12,
  },
  otherOptionOn: {
    backgroundColor: 'rgba(184,77,255,0.1)',
    borderColor: 'rgba(184,77,255,0.4)',
  },
  otherOptionText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    fontWeight: '600',
  },
  otherOptionTextOn: {
    color: '#fff',
  },
  festCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderColor: 'rgba(255,255,255,0.08)',
    borderWidth: 0.5,
  },
  fCardOn: {
    backgroundColor: 'rgba(60,215,255,0.08)',
    borderColor: 'rgba(60,215,255,0.35)',
  },
  festIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderColor: 'rgba(255,255,255,0.1)',
    borderWidth: 0.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fIconOn: {
    backgroundColor: 'rgba(60,215,255,0.15)',
    borderColor: 'rgba(60,215,255,0.3)',
  },
  festBody: {
    flex: 1,
  },
  festName: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.65)',
  },
  festNameOn: {
    color: '#fff',
  },
  festMeta: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.25)',
    marginTop: 2,
  },
  festCheck: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: 'rgba(255,255,255,0.1)',
    borderWidth: 0.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fCheckOn: {
    backgroundColor: '#22d3ee',
    borderColor: '#22d3ee',
  },
  cta: {
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 26,
    gap: 8,
  },
  btnMain: {
    height: 50,
    borderRadius: 99,
    backgroundColor: '#b84dff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnMainTxt: {
    fontSize: 12,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  skipTxt: {
    textAlign: 'center',
    fontSize: 11,
    color: 'rgba(255,255,255,0.25)',
  },
});
