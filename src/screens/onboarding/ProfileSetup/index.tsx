import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import ImagePicker from 'react-native-image-crop-picker';

import { AccessBadge } from '../../../components/AccessBadge';
import { ScreenWrapper } from '../../../components/ScreenWrapper';
import { OnboardingStackParamList } from '../../../navigation/types';
import { track } from '$analytics';
import { useAppStore } from '../../../store/useAppStore';
import { authApi } from '../../../shared/api/auth';

type Navigation = NativeStackNavigationProp<
  OnboardingStackParamList,
  'ProfileSetup'
>;

type HandleStatus =
  'idle' | 'checking' | 'available' | 'taken' | 'invalid' | 'error';

const HANDLE_DEBOUNCE_MS = 500;
const HANDLE_MIN_LENGTH = 3;

const VIBES = [
  { id: 'techno', label: 'Techno' },
  { id: 'bass', label: 'Bass music', color: '#ffafd3' },
  { id: 'ambient', label: 'Ambient' },
  { id: 'dj', label: 'DJ sets', color: '#3cd7ff' },
  { id: 'live', label: 'Live acts' },
  { id: 'camping', label: 'Camping', color: '#ffcc44' },
  { id: 'after', label: 'Afterparties' },
  { id: 'under', label: 'Underground', color: '#ffafd3' },
];

export const ProfileSetupScreen = () => {
  const navigation = useNavigation<Navigation>();
  const onboardingData = useAppStore(state => state.onboardingData);
  const updateOnboardingData = useAppStore(state => state.updateOnboardingData);
  const showGrowl = useAppStore(state => state.showGrowl);

  const initialData = onboardingData.profile_setup;
  const [username, setUsername] = useState(initialData?.username || 'zara.nox');
  const [displayName, setDisplayName] = useState(
    initialData?.display_name || 'Zara Nox',
  );
  const [bio, setBio] = useState(
    initialData?.bio ||
      'Techno devotee. Front row or nothing. Berlin → Amsterdam → wherever the bass takes me.',
  );
  const [avatarUri, setAvatarUri] = useState<string | undefined>(
    initialData?.avatar_uri,
  );
  const [selectedVibes, setSelectedVibes] = useState<string[]>(
    initialData?.vibes || ['techno', 'bass', 'dj', 'camping', 'under'],
  );
  const [isPublic, setIsPublic] = useState(initialData?.is_public ?? true);

  // ── Handle availability state ──────────────────────────────────────
  const [handleStatus, setHandleStatus] = useState<HandleStatus>('idle');
  const [handleMessage, setHandleMessage] = useState('');
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestCheck = useRef(0); // guard against stale responses

  const checkHandleAvailability = useCallback(async (handle: string) => {
    const checkId = ++latestCheck.current;

    const trimmed = handle.trim().replace(/^@/, '');
    if (trimmed.length < HANDLE_MIN_LENGTH) {
      setHandleStatus('invalid');
      setHandleMessage(`min ${HANDLE_MIN_LENGTH} characters`);
      return;
    }

    setHandleStatus('checking');
    setHandleMessage('resolving…');

    try {
      const result = await authApi.handleAvailable(trimmed);
      // Discard if a newer check has been triggered
      if (checkId !== latestCheck.current) return;

      if (result.available) {
        setHandleStatus('available');
        setHandleMessage('handle cleared');
      } else {
        setHandleStatus('taken');
        setHandleMessage(result.reason || 'This username is already claimed.');
      }
    } catch {
      if (checkId !== latestCheck.current) return;
      setHandleStatus('error');
      setHandleMessage('check failed — try again');
    }
  }, []);

  const onUsernameChange = useCallback(
    (value: string) => {
      setUsername(value);

      // Clear any pending debounce
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }

      const trimmed = value.trim().replace(/^@/, '');
      if (trimmed.length === 0) {
        setHandleStatus('idle');
        setHandleMessage('');
        return;
      }

      debounceTimer.current = setTimeout(() => {
        checkHandleAvailability(value);
      }, HANDLE_DEBOUNCE_MS);
    },
    [checkHandleAvailability],
  );

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, []);

  const isHandleBlocked =
    handleStatus === 'taken' || handleStatus === 'invalid';

  const badge = useMemo(
    () => ({
      avatarUri,
      clearance: 'LEVEL 01',
      displayName: displayName || 'Incoming member',
      handle: username || 'unassigned',
      role: 'INCOMING SIGNAL',
      sector: 'UNASSIGNED',
      serial: `RVX-NEW-${String(username.length * 37).padStart(4, '0')}`,
      tags: selectedVibes,
    }),
    [avatarUri, displayName, selectedVibes, username],
  );

  const toggleVibe = (id: string) => {
    setSelectedVibes(previous =>
      previous.includes(id)
        ? previous.filter(vibe => vibe !== id)
        : [...previous, id],
    );
  };

  const uploadPhoto = async () => {
    try {
      const image = await ImagePicker.openPicker({
        mediaType: 'photo',
        cropping: true,
        width: 1080,
        height: 1080,
        cropperCircleOverlay: true,
        cropperToolbarTitle: 'Adjust your photo',
        cropperChooseText: 'Use Photo',
        compressImageMaxWidth: 1080,
        compressImageMaxHeight: 1080,
        compressImageQuality: 0.8,
      });
      setAvatarUri(image.path);
    } catch (error) {
      if ((error as { code?: string }).code === 'E_PICKER_CANCELLED') return;
      console.error('Image picker error:', error);
      showGrowl('Could not load that portrait. Try another image.', 'error');
    }
  };

  const submit = () => {
    if (isHandleBlocked) return;

    updateOnboardingData({
      profile_setup: {
        username: username.trim().replace(/^@/, ''),
        display_name: displayName.trim(),
        bio: bio.trim(),
        avatar_uri: avatarUri,
        vibes: selectedVibes,
        is_public: isPublic,
      },
    });
    track('Onboarding Step Completed', {
      step: 'profile_setup',
      has_avatar: Boolean(avatarUri),
      has_bio: Boolean(bio.trim()),
      vibes: selectedVibes,
      is_public: isPublic,
    });
    navigation.navigate('Frequencies');
  };

  return (
    <ScreenWrapper style={styles.screen} withSafeArea>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.topbar}>
            <TouchableOpacity
              accessibilityLabel="Go back"
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            >
              <Icon name="arrow-left" size={16} color="#f4f2fb" />
            </TouchableOpacity>
            <View style={styles.progress}>
              {[0, 1, 2, 3, 4].map(step => (
                <View
                  key={step}
                  style={[
                    styles.progressDot,
                    step < 3 && styles.progressDone,
                    step === 3 && styles.progressCurrent,
                  ]}
                />
              ))}
            </View>
            <Text style={styles.stepText}>03 / 05</Text>
          </View>

          <View style={styles.header}>
            <Text style={styles.command}>{'// ISSUE_ACCESS_BADGE'}</Text>
            <Text style={styles.title}>Make it recognisable at the door.</Text>
            <Text style={styles.subtitle}>
              We turn the identity you share into a badge, not a blank profile
              page.
            </Text>
          </View>

          <AccessBadge data={badge} />
          <Text style={styles.previewNote}>
            LIVE CREDENTIAL PREVIEW // DRAG TO CHECK HOLOGRAM
          </Text>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={uploadPhoto}
            style={styles.portraitAction}
          >
            <Icon name="camera-plus-outline" size={17} color="#3cd7ff" />
            <View>
              <Text style={styles.portraitLabel}>$ badge_portrait</Text>
              <Text style={styles.portraitDescription}>
                {avatarUri
                  ? 'Portrait encoded. Tap to replace.'
                  : 'Add a portrait for door recognition.'}
              </Text>
            </View>
            <Icon
              name="arrow-top-right"
              size={16}
              color="#9d97b3"
              style={styles.portraitArrow}
            />
          </TouchableOpacity>

          <View style={styles.terminal}>
            <View style={styles.terminalBar}>
              <View style={styles.terminalMark} />
              <Text style={styles.terminalTitle}>
                identity_input // terminal
              </Text>
              <Text style={styles.terminalState}>LIVE</Text>
            </View>
            <TerminalField
              command="handle"
              prefix="@"
              value={username}
              onChangeText={onUsernameChange}
              autoCapitalize="none"
              maxLength={24}
            />
            {/* ── Handle availability indicator ─────────────────────────── */}
            {handleStatus !== 'idle' && (
              <View style={styles.handleStatusRow}>
                {handleStatus === 'checking' ? (
                  <View
                    style={[styles.handleStatusIcon, styles.handleChecking]}
                  />
                ) : (
                  <Icon
                    name={
                      handleStatus === 'available'
                        ? 'check-circle-outline'
                        : handleStatus === 'taken'
                          ? 'close-circle-outline'
                          : handleStatus === 'invalid'
                            ? 'alert-circle-outline'
                            : 'alert-outline'
                    }
                    size={13}
                    color={
                      handleStatus === 'available'
                        ? '#39ff82'
                        : handleStatus === 'taken'
                          ? '#ff4d6a'
                          : handleStatus === 'invalid'
                            ? '#ffcc44'
                            : '#ffcc44'
                    }
                    style={styles.handleStatusIcon}
                  />
                )}
                <Text
                  style={[
                    styles.handleStatusText,
                    handleStatus === 'available' &&
                      styles.handleStatusAvailable,
                    handleStatus === 'taken' && styles.handleStatusTaken,
                    handleStatus === 'invalid' && styles.handleStatusInvalid,
                    handleStatus === 'error' && styles.handleStatusError,
                  ]}
                >
                  {handleMessage}
                </Text>
              </View>
            )}
            <TerminalField
              command="holder_name"
              value={displayName}
              onChangeText={setDisplayName}
            />
            <TerminalField
              command="signal_bio"
              value={bio}
              onChangeText={setBio}
              multiline
            />
          </View>

          <View style={styles.vibesBlock}>
            <Text style={styles.command}>{'// SELECT_SIGNAL_TAGS'}</Text>
            <Text style={styles.vibesCopy}>
              These tags become part of your first clearance print.
            </Text>
            <View style={styles.vibes}>
              {VIBES.map(vibe => {
                const selected = selectedVibes.includes(vibe.id);
                const color = vibe.color || '#cdbdff';
                return (
                  <TouchableOpacity
                    activeOpacity={0.8}
                    key={vibe.id}
                    onPress={() => toggleVibe(vibe.id)}
                    style={[
                      styles.vibe,
                      selected && {
                        backgroundColor: `${color}18`,
                        borderColor: `${color}99`,
                      },
                    ]}
                  >
                    {selected ? (
                      <Icon name="check" size={11} color={color} />
                    ) : null}
                    <Text style={[styles.vibeText, selected && { color }]}>
                      {vibe.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setIsPublic(value => !value)}
            style={styles.visibilityRow}
          >
            <View style={styles.visibilityIcon}>
              <Icon
                name={isPublic ? 'eye-outline' : 'eye-off-outline'}
                size={16}
                color="#cdbdff"
              />
            </View>
            <View style={styles.visibilityCopy}>
              <Text style={styles.visibilityLabel}>$ broadcast_profile</Text>
              <Text style={styles.visibilityDescription}>
                {isPublic
                  ? 'Badge is discoverable in tribes and events.'
                  : 'Badge stays out of public discovery.'}
              </Text>
            </View>
            <Text
              style={[
                styles.visibilityState,
                !isPublic && styles.visibilityStateOff,
              ]}
            >
              {isPublic ? 'OPEN' : 'GHOST'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.82}
            onPress={submit}
            disabled={isHandleBlocked}
            style={[
              styles.continueButton,
              isHandleBlocked && styles.continueButtonDisabled,
            ]}
          >
            <Text
              style={[
                styles.continueText,
                isHandleBlocked && styles.continueTextDisabled,
              ]}
            >
              ENCODE_BADGE
            </Text>
            <Icon
              name="arrow-right"
              size={17}
              color={isHandleBlocked ? '#5f5a72' : '#050505'}
            />
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={submit}
            disabled={isHandleBlocked}
            style={styles.skipButton}
          >
            <Text style={styles.skipText}>
              Complete later // continue unverified
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
};

function TerminalField({
  command,
  prefix,
  value,
  onChangeText,
  multiline = false,
  maxLength,
  autoCapitalize,
}: {
  command: string;
  prefix?: string;
  value: string;
  onChangeText: (value: string) => void;
  multiline?: boolean;
  maxLength?: number;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
}) {
  return (
    <View style={[styles.field, multiline && styles.fieldMultiline]}>
      <Text style={styles.fieldCommand}>$ {command}</Text>
      <View style={styles.inputRow}>
        {prefix ? <Text style={styles.inputPrefix}>{prefix}</Text> : null}
        <TextInput
          autoCapitalize={autoCapitalize}
          cursorColor="#3cd7ff"
          maxLength={maxLength}
          multiline={multiline}
          onChangeText={onChangeText}
          selectionColor="#3cd7ff"
          style={[styles.input, multiline && styles.inputMultiline]}
          value={value}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: '#050505', flex: 1 },
  flex: { flex: 1 },
  content: { padding: 20, paddingBottom: 32 },
  topbar: { alignItems: 'center', flexDirection: 'row', gap: 11 },
  backButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderColor: 'rgba(255,255,255,0.13)',
    borderRadius: 17,
    borderWidth: 1,
    height: 35,
    justifyContent: 'center',
    width: 35,
  },
  progress: { flex: 1, flexDirection: 'row', gap: 4 },
  progressDot: {
    backgroundColor: 'rgba(255,255,255,0.13)',
    borderRadius: 4,
    flex: 1,
    height: 3,
  },
  progressDone: { backgroundColor: '#cdbdff' },
  progressCurrent: { backgroundColor: '#3cd7ff' },
  stepText: {
    color: '#9d97b3',
    fontFamily: 'JetBrains Mono',
    fontSize: 10,
    letterSpacing: 0.6,
  },
  header: { marginBottom: 22, marginTop: 25 },
  command: {
    color: '#3cd7ff',
    fontFamily: 'JetBrains Mono',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  title: {
    color: '#f4f2fb',
    fontFamily: 'Sora',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -1,
    lineHeight: 33,
    marginTop: 6,
    maxWidth: 340,
  },
  subtitle: {
    color: '#9d97b3',
    fontFamily: 'Space Grotesk',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
    maxWidth: 330,
  },
  previewNote: {
    color: '#5f5a72',
    fontFamily: 'JetBrains Mono',
    fontSize: 8,
    letterSpacing: 0.8,
    marginTop: 10,
    textAlign: 'center',
  },
  portraitAction: {
    alignItems: 'center',
    backgroundColor: 'rgba(60,215,255,0.045)',
    borderColor: 'rgba(60,215,255,0.22)',
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    marginTop: 22,
    padding: 12,
  },
  portraitLabel: {
    color: '#3cd7ff',
    fontFamily: 'JetBrains Mono',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  portraitDescription: {
    color: '#9d97b3',
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    marginTop: 3,
  },
  portraitArrow: { marginLeft: 'auto' },
  terminal: {
    backgroundColor: 'rgba(255,255,255,0.035)',
    borderColor: 'rgba(60,215,255,0.28)',
    borderRadius: 9,
    borderWidth: 1,
    marginTop: 22,
    overflow: 'hidden',
  },
  terminalBar: {
    alignItems: 'center',
    backgroundColor: 'rgba(60,215,255,0.07)',
    borderBottomColor: 'rgba(60,215,255,0.2)',
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  terminalMark: { backgroundColor: '#3cd7ff', height: 8, width: 8 },
  terminalTitle: {
    color: '#c8f3ff',
    flex: 1,
    fontFamily: 'JetBrains Mono',
    fontSize: 9,
    letterSpacing: 0.5,
  },
  terminalState: {
    color: '#39ff82',
    fontFamily: 'JetBrains Mono',
    fontSize: 8,
    letterSpacing: 0.6,
  },
  field: {
    borderBottomColor: 'rgba(255,255,255,0.1)',
    borderBottomWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 12,
  },
  fieldMultiline: { minHeight: 113 },
  fieldCommand: {
    color: '#3cd7ff',
    fontFamily: 'JetBrains Mono',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  inputRow: { alignItems: 'center', flexDirection: 'row', marginTop: 6 },
  inputPrefix: {
    color: '#f4f2fb',
    fontFamily: 'JetBrains Mono',
    fontSize: 15,
    marginRight: 2,
  },
  input: {
    color: '#f4f2fb',
    flex: 1,
    fontFamily: 'Space Grotesk',
    fontSize: 16,
    minHeight: 24,
    padding: 0,
  },
  inputMultiline: {
    alignSelf: 'stretch',
    minHeight: 65,
    textAlignVertical: 'top',
  },
  // ── Handle availability styles ───────────────────────────────────
  handleStatusRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  handleStatusIcon: { width: 13, height: 13 },
  handleChecking: { backgroundColor: 'rgba(60,215,255,0.24)', borderRadius: 4 },
  handleStatusText: {
    color: '#9d97b3',
    fontFamily: 'JetBrains Mono',
    fontSize: 9,
    letterSpacing: 0.4,
  },
  handleStatusAvailable: { color: '#39ff82' },
  handleStatusTaken: { color: '#ff4d6a' },
  handleStatusInvalid: { color: '#ffcc44' },
  handleStatusError: { color: '#ffcc44' },
  // ────────────────────────────────────────────────────────────────
  vibesBlock: { marginTop: 28 },
  vibesCopy: {
    color: '#9d97b3',
    fontFamily: 'Space Grotesk',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 6,
  },
  vibes: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 14 },
  vibe: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 4,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 7,
  },
  vibeText: { color: '#9d97b3', fontFamily: 'JetBrains Mono', fontSize: 10 },
  visibilityRow: {
    alignItems: 'center',
    backgroundColor: 'rgba(205,189,255,0.045)',
    borderColor: 'rgba(205,189,255,0.18)',
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    marginTop: 24,
    padding: 12,
  },
  visibilityIcon: {
    alignItems: 'center',
    backgroundColor: 'rgba(205,189,255,0.1)',
    borderRadius: 6,
    height: 32,
    justifyContent: 'center',
    marginRight: 10,
    width: 32,
  },
  visibilityCopy: { flex: 1 },
  visibilityLabel: {
    color: '#cdbdff',
    fontFamily: 'JetBrains Mono',
    fontSize: 10,
    fontWeight: '700',
  },
  visibilityDescription: {
    color: '#9d97b3',
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    lineHeight: 17,
    marginTop: 3,
  },
  visibilityState: {
    color: '#39ff82',
    fontFamily: 'JetBrains Mono',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  visibilityStateOff: { color: '#ffcc44' },
  continueButton: {
    alignItems: 'center',
    backgroundColor: '#ffafd3',
    borderRadius: 7,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginTop: 26,
    paddingVertical: 16,
  },
  continueButtonDisabled: {
    backgroundColor: 'rgba(255,175,211,0.2)',
    borderColor: 'rgba(255,175,211,0.1)',
    borderWidth: 1,
  },
  continueText: {
    color: '#050505',
    fontFamily: 'JetBrains Mono',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  continueTextDisabled: { color: '#5f5a72' },
  skipButton: { alignItems: 'center', paddingVertical: 14 },
  skipText: {
    color: '#5f5a72',
    fontFamily: 'JetBrains Mono',
    fontSize: 9,
    letterSpacing: 0.4,
  },
});
