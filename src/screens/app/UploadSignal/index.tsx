import React, { useRef, useState } from 'react';
import {
  Keyboard,
  ImageBackground,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
  TextInput as RNTextInput,
  TouchableWithoutFeedback,
} from 'react-native';

import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { ScreenWrapper } from '../../../components/ScreenWrapper';
import { RaveXAlert } from '$components/RaveXAlert';
import { useCreatePost, socialKeys } from '$api/social/hooks';
import type { CreatePostPayload, PostVisibility } from '$api/social';
import { track } from '$analytics';
import { mediaApi } from '$api/media';
import { useQueryClient } from '@tanstack/react-query';
import type { MainStackParamList } from '../../../navigation/types';
import { KeyboardAvoider } from '../../../components/KeyboardAvoider';

const tags = ['#Industrial', '#AcidMood', '#FrontLeft', '#Raw'];
const visibilityOptions: {
  value: PostVisibility;
  label: string;
  description: string;
  icon: string;
}[] = [
  {
    value: 'public',
    label: 'Public',
    description: 'Anyone can see this post',
    icon: 'earth',
  },
  {
    value: 'followers',
    label: 'Followers',
    description: 'People who follow you',
    icon: 'account-multiple',
  },
  {
    value: 'private',
    label: 'Only me',
    description: 'Only you can see this post',
    icon: 'lock-outline',
  },
];

type SelectedMedia = {
  uri: string;
  contentType?: string;
  type: 'image' | 'video';
  durationText: string | null;
  duration_ms: number;
  width: number;
  height: number;
};

export const UploadSignalScreen = ({
  navigation,
}: {
  navigation: NativeStackNavigationProp<MainStackParamList, 'UploadSignal'>;
}) => {
  const [body, setBody] = React.useState('');
  const [visibility, setVisibility] = useState<PostVisibility>('public');
  const [selectedTags, setSelectedTags] = React.useState<string[]>([]);
  const [media, setMedia] = React.useState<SelectedMedia[]>([]);
  const [mediaSourceOpen, setMediaSourceOpen] = useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const submittingRef = useRef(false);
  const createPost = useCreatePost();
  const queryClient = useQueryClient();

  const toggleTag = (tag: string) => {
    setSelectedTags(current =>
      current.includes(tag)
        ? current.filter(item => item !== tag)
        : [...current, tag],
    );
  };

  const handleSelectMedia = async (source: 'camera' | 'gallery') => {
    if (media.length >= 10) return;
    try {
      const pickerOptions = {
        mediaType: 'mixed' as const,
        selectionLimit: source === 'camera' ? 1 : 10 - media.length,
        // Phone photos are often 4-12 MB. Shrinking them to 2048px JPEG keeps
        // each upload around 0.5-1.5 MB (faster, and under proxy body limits).
        // Videos are not affected by these options.
        maxWidth: 2048,
        maxHeight: 2048,
        quality: 0.8 as const,
        assetRepresentationMode: 'compatible' as const,
      };
      const result =
        source === 'camera'
          ? await launchCamera(pickerOptions)
          : await launchImageLibrary(pickerOptions);
      if (result.assets) {
        const newMedia = result.assets.flatMap(asset =>
          asset.uri
            ? [
                {
                  uri: asset.uri,
                  contentType: asset.type,
                  type: (asset.type?.includes('video') ? 'video' : 'image') as
                    'image' | 'video',
                  durationText: asset.duration
                    ? `${Math.floor(asset.duration / 60)}:${String(Math.floor(asset.duration % 60)).padStart(2, '0')}`
                    : null,
                  duration_ms: asset.duration
                    ? Math.floor(asset.duration * 1000)
                    : 0,
                  width: asset.width || 0,
                  height: asset.height || 0,
                },
              ]
            : [],
        );
        track('Post Media Selected', {
          count: newMedia.length,
          videos: newMedia.filter(item => item.type === 'video').length,
        });
        setMedia(current => [...current, ...newMedia].slice(0, 10));
      } else if (result.errorCode) {
        RaveXAlert.alert(
          'Could not select media',
          result.errorMessage || 'Please try again.',
        );
      }
    } catch (error) {
      RaveXAlert.alert(
        'Could not select media',
        error instanceof Error ? error.message : 'Please try again.',
      );
    }
  };

  const handlePost = async () => {
    setSubmitted(true);
    const caption = body.trim();
    if (caption.length > 2200) {
      setSubmitError('Keep your caption under 2,200 characters.');
      return;
    }
    if (!caption && media.length === 0) {
      setSubmitError('Add a caption or select media before posting.');
      return;
    }
    if (submittingRef.current) return;

    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError('');
    try {
      const uploadedMedia = await Promise.all(
        media.map(async (item, index) => {
          try {
            return {
              kind: item.type as 'image' | 'video',
              url: await mediaApi.upload({
                uri: item.uri,
                contentType:
                  item.contentType ||
                  (item.type === 'video' ? 'video/mp4' : 'image/jpeg'),
                purpose: 'post_media',
              }),
              width: item.width,
              height: item.height,
              duration_ms: item.duration_ms,
            };
          } catch (error) {
            const detail =
              error instanceof Error ? error.message : 'Upload failed.';
            const uploadError = new Error(`Media ${index + 1}: ${detail}`);
            (uploadError as unknown as { cause: unknown }).cause = error;
            throw uploadError;
          }
        }),
      );
      const payload: CreatePostPayload = {
        ...(caption ? { body: caption } : {}),
        visibility,
        metadata: { tags: selectedTags.map(tag => tag.replace(/^#/, '')) },
        media: uploadedMedia,
      };
      await createPost.mutateAsync(payload);
      void queryClient.invalidateQueries({ queryKey: socialKeys.feed });
      void queryClient.invalidateQueries({ queryKey: ['profile', 'grid'] });
      navigation?.goBack?.();
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'Could not publish your post.',
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <>
      <ScreenWrapper style={styles.wrapper}>
        <KeyboardAvoider style={styles.keyboard}>
          <TouchableWithoutFeedback
            onPress={Keyboard.dismiss}
            accessible={false}
          >
            <View style={styles.keyboard}>
              <View style={styles.header}>
                <TouchableOpacity
                  onPress={() => navigation?.goBack()}
                  style={styles.headerIcon}
                >
                  <Icon name="arrow-left" size={24} color="#FFF" />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                  <Text style={styles.headerTitle}>
                    New <Text style={styles.headerTitleHighlight}>Post</Text>
                  </Text>
                  <Text style={styles.headerSubtitle}>
                    SHARE YOUR RAVE MOMENTS
                  </Text>
                </View>
                <TouchableOpacity
                  accessibilityRole="button"
                  disabled={submitting}
                  onPress={() => void handlePost()}
                  style={[
                    styles.headerPostBtn,
                    submitting && styles.disabledButton,
                  ]}
                >
                  <Text style={styles.headerPostBtnText}>
                    {submitting ? 'Posting…' : 'Post'}
                  </Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                contentContainerStyle={styles.content}
                keyboardDismissMode="interactive"
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                {/* Media Section */}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.mediaScrollContent}
                  style={styles.mediaScroll}
                >
                  {media.map((item, index) => (
                    <View
                      key={index}
                      style={[
                        styles.mediaItem,
                        index === 0 && { borderColor: '#8E4EC6' },
                      ]}
                    >
                      <ImageBackground
                        source={{ uri: item.uri }}
                        style={styles.mediaImage}
                        imageStyle={styles.mediaImageStyle}
                      >
                        <TouchableOpacity
                          style={styles.closeBtn}
                          onPress={() => {
                            setMedia(current =>
                              current.filter((_, i) => i !== index),
                            );
                          }}
                        >
                          <Icon name="close" size={16} color="#FFF" />
                        </TouchableOpacity>
                        {item.type === 'video' ? (
                          <>
                            <View style={styles.playIconContainer}>
                              <Icon name="play" size={32} color="#FFF" />
                            </View>
                            <View style={styles.mediaIconBottomLeft}>
                              <Text style={styles.videoDuration}>
                                {item.durationText || '0:00'}
                              </Text>
                            </View>
                          </>
                        ) : (
                          <View style={styles.mediaIconBottomLeft}>
                            <Icon
                              name="image-multiple-outline"
                              size={20}
                              color="#FFF"
                            />
                          </View>
                        )}
                      </ImageBackground>
                    </View>
                  ))}

                  {/* Add Media Box */}
                  {media.length < 10 ? (
                    <TouchableOpacity
                      onPress={() => setMediaSourceOpen(true)}
                      style={styles.addMediaItem}
                    >
                      <Icon name="plus" size={36} color="#8A819C" />
                      <Text style={styles.addMediaText}>Add Media</Text>
                      <Text style={styles.addMediaSubtext}>Up to 10 files</Text>
                    </TouchableOpacity>
                  ) : null}
                </ScrollView>

                {/* Text Input Section */}
                <View style={styles.inputContainer}>
                  <RNTextInput
                    maxLength={2200}
                    style={styles.textInput}
                    multiline
                    placeholder="Write a caption..."
                    placeholderTextColor="#8A819C"
                    value={body}
                    onChangeText={setBody}
                  />
                  <View style={styles.inputFooter}>
                    <Text style={styles.charCount}>{body.length}/2200</Text>
                  </View>
                </View>
                {submitted && submitError ? (
                  <Text style={styles.error}>{submitError}</Text>
                ) : null}

                {/* Menu Items */}
                <View style={styles.menuList}>
                  <View style={styles.menuItemContainer}>
                    <View style={styles.menuItemRow}>
                      <Icon
                        name="eye-outline"
                        size={24}
                        color="#FFF"
                        style={styles.menuIcon}
                      />
                      <View style={styles.menuTextContainer}>
                        <Text style={styles.menuTitle}>Who can see this?</Text>
                        <Text style={styles.menuSubtitle}>
                          Choose your post audience
                        </Text>
                      </View>
                    </View>
                    <View style={styles.visibilityOptions}>
                      {visibilityOptions.map(option => {
                        const selected = visibility === option.value;
                        return (
                          <TouchableOpacity
                            key={option.value}
                            accessibilityRole="radio"
                            accessibilityState={{ selected }}
                            onPress={() => setVisibility(option.value)}
                            style={[
                              styles.visibilityOption,
                              selected && styles.visibilityOptionSelected,
                            ]}
                          >
                            <View
                              style={[
                                styles.visibilityIcon,
                                selected && styles.visibilityIconSelected,
                              ]}
                            >
                              <Icon
                                name={option.icon}
                                size={17}
                                color={selected ? '#FF40B1' : '#8A819C'}
                              />
                            </View>
                            <View style={styles.visibilityCopy}>
                              <Text
                                style={[
                                  styles.visibilityLabel,
                                  selected && styles.visibilityLabelSelected,
                                ]}
                              >
                                {option.label}
                              </Text>
                              <Text style={styles.visibilityDescription}>
                                {option.description}
                              </Text>
                            </View>
                            <View
                              style={[
                                styles.radioOuter,
                                selected && styles.radioOuterSelected,
                              ]}
                            >
                              {selected ? (
                                <View style={styles.radioInner} />
                              ) : null}
                            </View>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>

                  {/* Frequency Tags */}
                  <View style={styles.menuItemContainer}>
                    <View style={styles.menuItemRow}>
                      <Icon
                        name="pound"
                        size={28}
                        color="#FFF"
                        style={styles.menuIcon}
                      />
                      <View style={styles.menuTextContainer}>
                        <Text style={styles.menuTitle}>Add Frequency Tags</Text>
                        <Text style={styles.menuSubtitle}>
                          Choose vibes for better discovery
                        </Text>
                      </View>
                      <Icon name="chevron-right" size={24} color="#5C546A" />
                    </View>
                    <View style={styles.tagsContainer}>
                      {tags.map(tag => {
                        const isActive = selectedTags.includes(tag);
                        return (
                          <TouchableOpacity
                            key={tag}
                            onPress={() => toggleTag(tag)}
                            style={[styles.tag, isActive && styles.tagActive]}
                          >
                            <Text
                              style={[
                                styles.tagText,
                                isActive && styles.tagTextActive,
                              ]}
                            >
                              {tag}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                </View>

                {/* Post Signal Button */}
                <TouchableOpacity
                  accessibilityRole="button"
                  disabled={submitting}
                  onPress={() => void handlePost()}
                  style={[
                    styles.postSignalBtn,
                    submitting && styles.disabledButton,
                  ]}
                >
                  <Text style={styles.postSignalText}>
                    {submitting ? 'Publishing…' : 'Publish Post'}
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoider>
      </ScreenWrapper>
      <Modal
        animationType="slide"
        transparent
        visible={mediaSourceOpen}
        onRequestClose={() => setMediaSourceOpen(false)}
      >
        <View style={styles.mediaSourceBackdrop}>
          <Pressable
            accessibilityLabel="Dismiss media options"
            accessibilityRole="button"
            onPress={() => setMediaSourceOpen(false)}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.mediaSourceSheet}>
            <View style={styles.mediaSourceHandle} />
            <Text style={styles.mediaSourceTitle}>Add media</Text>
            <Text style={styles.mediaSourceSubtitle}>
              Choose where to add media from
            </Text>
            <View style={styles.mediaSourceActions}>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => {
                  setMediaSourceOpen(false);
                  void handleSelectMedia('camera');
                }}
                style={styles.mediaSourceAction}
              >
                <Icon name="camera-outline" size={28} color="#FF40B1" />
                <Text style={styles.mediaSourceActionText}>Camera</Text>
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => {
                  setMediaSourceOpen(false);
                  void handleSelectMedia('gallery');
                }}
                style={styles.mediaSourceAction}
              >
                <Icon name="image-multiple-outline" size={28} color="#FF40B1" />
                <Text style={styles.mediaSourceActionText}>Gallery</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => setMediaSourceOpen(false)}
              style={styles.mediaSourceCancel}
            >
              <Text style={styles.mediaSourceCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: '#0A0710',
    flex: 1,
  },
  keyboard: { flex: 1 },
  disabledButton: { opacity: 0.58 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  headerIcon: {
    width: 50,
  },
  headerTitleContainer: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFF',
  },
  headerTitleHighlight: {
    color: '#FF40B1',
  },
  headerSubtitle: {
    fontSize: 10,
    color: '#8A819C',
    letterSpacing: 2,
    marginTop: 4,
    fontWeight: '700',
  },
  headerPostBtn: {
    borderWidth: 1,
    borderColor: '#4A3B69',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 6,
    backgroundColor: '#1E1428',
  },
  headerPostBtnText: {
    color: '#A796B8',
    fontWeight: '700',
    fontSize: 14,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 150,
  },
  mediaScroll: {
    marginBottom: 24,
  },
  mediaScrollContent: {
    gap: 12,
  },
  mediaItem: {
    width: 150,
    height: 190,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#302940',
  },
  mediaImage: {
    width: '100%',
    height: '100%',
  },
  mediaImageStyle: {
    borderRadius: 16,
  },
  closeBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.6)',
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mediaIconBottomLeft: {
    position: 'absolute',
    bottom: 12,
    left: 12,
  },
  playIconContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -20 }, { translateY: -20 }],
    backgroundColor: 'rgba(0,0,0,0.4)',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoDuration: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '600',
  },
  addMediaItem: {
    width: 150,
    height: 190,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#362C45',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#110D18',
  },
  addMediaText: {
    color: '#C0B4D6',
    fontWeight: '600',
    marginTop: 12,
    fontSize: 15,
  },
  addMediaSubtext: {
    color: '#8A819C',
    fontSize: 12,
    marginTop: 4,
  },
  mediaSourceBackdrop: {
    backgroundColor: 'rgba(0,0,0,0.68)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  mediaSourceSheet: {
    backgroundColor: '#17131F',
    borderColor: '#494456',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 32,
  },
  mediaSourceHandle: {
    alignSelf: 'center',
    backgroundColor: '#71717D',
    borderRadius: 99,
    height: 4,
    marginBottom: 20,
    width: 42,
  },
  mediaSourceTitle: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '700',
  },
  mediaSourceSubtitle: {
    color: '#A59AAF',
    fontSize: 13,
    marginTop: 6,
  },
  mediaSourceActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 22,
  },
  mediaSourceAction: {
    alignItems: 'center',
    backgroundColor: '#211A2B',
    borderColor: '#382D47',
    borderRadius: 16,
    borderWidth: 1,
    flex: 1,
    gap: 10,
    justifyContent: 'center',
    minHeight: 92,
  },
  mediaSourceActionText: {
    color: '#E8DFF2',
    fontSize: 14,
    fontWeight: '600',
  },
  mediaSourceCancel: {
    alignItems: 'center',
    marginTop: 16,
    paddingVertical: 12,
  },
  mediaSourceCancelText: {
    color: '#A59AAF',
    fontSize: 15,
    fontWeight: '600',
  },
  inputContainer: {
    backgroundColor: '#14101A',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2D263B',
    padding: 16,
    minHeight: 140,
    marginBottom: 20,
  },
  error: {
    color: '#FF40B1',
    marginTop: -10,
    marginBottom: 20,
    paddingHorizontal: 4,
    fontSize: 13,
  },
  textInput: {
    color: '#FFF',
    fontSize: 16,
    flex: 1,
    textAlignVertical: 'top',
  },
  inputFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 8,
    gap: 12,
  },
  charCount: {
    color: '#5C546A',
    fontSize: 13,
    fontWeight: '500',
  },
  menuList: {
    gap: 14,
    marginBottom: 32,
  },
  menuItemContainer: {
    backgroundColor: '#14101A',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2D263B',
    padding: 16,
  },
  menuItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    marginRight: 16,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuTitle: {
    color: '#EAE5F2',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  menuSubtitle: {
    color: '#8A819C',
    fontSize: 13,
  },
  visibilityOptions: {
    gap: 8,
    marginTop: 16,
  },
  visibilityOption: {
    alignItems: 'center',
    backgroundColor: '#110D18',
    borderColor: '#2D263B',
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: 62,
    paddingHorizontal: 12,
  },
  visibilityOptionSelected: {
    backgroundColor: 'rgba(255, 64, 177, 0.08)',
    borderColor: '#A52D79',
  },
  visibilityIcon: {
    alignItems: 'center',
    backgroundColor: '#1A1522',
    borderRadius: 18,
    height: 36,
    justifyContent: 'center',
    marginRight: 12,
    width: 36,
  },
  visibilityIconSelected: {
    backgroundColor: 'rgba(255, 64, 177, 0.12)',
  },
  visibilityCopy: { flex: 1 },
  visibilityLabel: {
    color: '#D6D0E0',
    fontSize: 14,
    fontWeight: '700',
  },
  visibilityLabelSelected: { color: '#FF8BD0' },
  visibilityDescription: {
    color: '#8A819C',
    fontSize: 12,
    marginTop: 3,
  },
  radioOuter: {
    alignItems: 'center',
    borderColor: '#5C546A',
    borderRadius: 9,
    borderWidth: 1.5,
    height: 18,
    justifyContent: 'center',
    marginLeft: 8,
    width: 18,
  },
  radioOuterSelected: { borderColor: '#FF40B1' },
  radioInner: {
    backgroundColor: '#FF40B1',
    borderRadius: 4,
    height: 8,
    width: 8,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 18,
    gap: 10,
  },
  tag: {
    borderWidth: 1,
    borderColor: '#362C45',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#161220',
  },
  tagActive: {
    borderColor: '#FF40B1',
  },
  tagText: {
    color: '#A796B8',
    fontSize: 14,
    fontWeight: '600',
  },
  tagTextActive: {
    color: '#FF40B1',
  },
  postSignalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderWidth: 1,
    borderColor: '#8C3E9C',
    borderRadius: 30,
    backgroundColor: '#351744',
  },
  postSignalText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
    marginRight: 8,
  },
});
