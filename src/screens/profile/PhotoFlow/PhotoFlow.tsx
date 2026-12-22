import React, { useEffect, useState } from 'react';
import {
  BackHandler,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import ImagePicker, {
  type Image as CroppedImage,
} from 'react-native-image-crop-picker';
import {
  ME,
  useProfile,
  useUpdateProfile,
  useUploadProfilePhoto,
} from '$api/profile/hooks';

type Picked = { uri: string; type: string };

const variants = {
  avatar: {
    title: 'Profile Photo',
    action: 'Set Profile Photo',
    width: 1080,
    height: 1080,
  },
  cover: {
    title: 'Cover Photo',
    action: 'Set Cover Photo',
    width: 1920,
    height: 768,
  },
} as const;

export const PhotoFlow = ({ kind }: { kind: 'avatar' | 'cover' }) => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const variant = variants[kind];
  const profile = useProfile(ME).data;
  const upload = useUploadProfilePhoto();
  const update = useUpdateProfile();
  const [picked, setPicked] = useState<Picked | null>(null);
  const currentUrl =
    kind === 'avatar' ? profile?.avatar.url : profile?.cover.url;
  const busy = upload.isPending || update.isPending;
  const previewing = Boolean(picked);

  // The preview is part of this screen: swiping back would lose the photo, and
  // Android's back button closes the preview first.
  useEffect(() => {
    navigation.setOptions({ gestureEnabled: !previewing });
    if (!previewing) return;
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (!busy) setPicked(null);
        return true;
      },
    );
    return () => subscription.remove();
  }, [busy, navigation, previewing]);

  const cropOptions = {
    mediaType: 'photo' as const,
    cropping: true,
    width: variant.width,
    height: variant.height,
    cropperCircleOverlay: kind === 'avatar',
    cropperToolbarTitle: 'Adjust your photo',
    cropperToolbarColor: '#07080B',
    cropperToolbarWidgetColor: '#FCF6FF',
    cropperChooseColor: '#7146EF',
    cropperChooseText: 'Use Photo',
    cropperCancelText: 'Cancel',
    compressImageMaxWidth: variant.width,
    compressImageMaxHeight: variant.height,
    compressImageQuality: 0.8,
    forceJpg: true,
  };

  const applyCrop = (image: CroppedImage) => {
    setPicked({ uri: image.path, type: image.mime ?? 'image/jpeg' });
  };

  const adjustCrop = async () => {
    if (!picked || busy) return;
    try {
      const image = await ImagePicker.openCropper({
        ...cropOptions,
        path: picked.uri,
      });
      applyCrop(image);
    } catch (error) {
      if ((error as { code?: string }).code !== 'E_PICKER_CANCELLED') {
        RaveXAlert.alert('Couldn’t adjust that photo', 'Please try again.');
      }
    }
  };

  const pick = async () => {
    try {
      const image = await ImagePicker.openPicker(cropOptions);
      applyCrop(image);
    } catch (error) {
      if ((error as { code?: string }).code !== 'E_PICKER_CANCELLED') {
        RaveXAlert.alert('Couldn’t open your photos', 'Please try again.');
      }
    }
  };

  const save = () => {
    if (!picked) return;
    upload.mutate(
      { kind, uri: picked.uri, contentType: picked.type },
      {
        onSuccess: () => navigation.goBack(),
        onError: error => RaveXAlert.alert('Upload failed', error.message),
      },
    );
  };

  const remove = () =>
    RaveXAlert.alert(`Remove ${variant.title.toLowerCase()}?`, undefined, [
      { style: 'cancel', text: 'Cancel' },
      {
        style: 'destructive',
        text: 'Remove',
        onPress: () =>
          update.mutate(
            kind === 'avatar' ? { avatar_url: '' } : { cover_url: '' },
            {
              onSuccess: () => navigation.goBack(),
              onError: error =>
                RaveXAlert.alert('Couldn’t remove photo', error.message),
            },
          ),
      },
    ]);

  if (picked) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity
            accessibilityLabel="Cancel"
            disabled={busy}
            onPress={() => setPicked(null)}
            style={styles.backButton}
          >
            <Icon color="#FCF6FF" name="close" size={28} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Preview</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.previewContainer}>
          <View
            style={
              kind === 'avatar' ? styles.avatarPreview : styles.coverPreview
            }
          >
            <Image source={{ uri: picked.uri }} style={styles.previewImage} />
          </View>
          <TouchableOpacity
            accessibilityRole="button"
            disabled={busy}
            onPress={adjustCrop}
            style={styles.adjustButton}
          >
            <Icon color="#BFC2E4" name="crop-rotate" size={18} />
            <Text style={styles.adjustButtonText}>Adjust crop and zoom</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.footer, { paddingBottom: insets.bottom + 24 }]}>
          <TouchableOpacity
            disabled={busy}
            onPress={save}
            style={styles.saveButton}
          >
            <Text style={styles.saveButtonText}>
              {busy ? 'Saving…' : variant.action}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity
          accessibilityLabel="Back"
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Icon color="#FCF6FF" name="chevron-left" size={28} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{variant.title}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.content}>
        <View
          style={kind === 'avatar' ? styles.currentAvatar : styles.currentCover}
        >
          {currentUrl ? (
            <Image source={{ uri: currentUrl }} style={styles.previewImage} />
          ) : (
            <View style={styles.placeholder}>
              <Icon
                color="#5F5A72"
                name={kind === 'avatar' ? 'account' : 'image-outline'}
                size={56}
              />
            </View>
          )}
        </View>

        <View style={styles.optionsCard}>
          <TouchableOpacity
            disabled={busy}
            onPress={pick}
            style={styles.optionRow}
          >
            <Icon
              color="#FCF6FF"
              name="image-outline"
              size={24}
              style={styles.optionIcon}
            />
            <Text style={styles.optionText}>Choose from Gallery</Text>
          </TouchableOpacity>
          {currentUrl ? (
            <>
              <View style={styles.divider} />
              <TouchableOpacity
                disabled={busy}
                onPress={remove}
                style={styles.optionRow}
              >
                <Icon
                  color="#FF3B30"
                  name="trash-can-outline"
                  size={24}
                  style={styles.optionIcon}
                />
                <Text style={[styles.optionText, styles.danger]}>
                  {update.isPending ? 'Removing…' : 'Remove Photo'}
                </Text>
              </TouchableOpacity>
            </>
          ) : null}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { backgroundColor: '#07080B', flex: 1 },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    alignItems: 'center',
    height: 28,
    justifyContent: 'center',
    width: 28,
  },
  headerSpacer: { width: 28 },
  headerTitle: { color: '#FCF6FF', fontSize: 18, fontWeight: '800' },
  content: { alignItems: 'center', flex: 1, padding: 16 },
  currentAvatar: {
    borderColor: '#202535',
    borderRadius: 70,
    borderWidth: 2,
    height: 140,
    marginVertical: 40,
    overflow: 'hidden',
    width: 140,
  },
  currentCover: {
    aspectRatio: 2.5,
    borderColor: '#202535',
    borderRadius: 16,
    borderWidth: 1,
    marginVertical: 40,
    overflow: 'hidden',
    width: '100%',
  },
  placeholder: {
    alignItems: 'center',
    backgroundColor: '#101217',
    flex: 1,
    justifyContent: 'center',
  },
  optionsCard: {
    backgroundColor: '#101217',
    borderColor: '#202535',
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    width: '100%',
  },
  optionRow: { alignItems: 'center', flexDirection: 'row', padding: 18 },
  optionIcon: { marginRight: 16 },
  optionText: { color: '#FCF6FF', fontSize: 16, fontWeight: '600' },
  danger: { color: '#FF3B30' },
  divider: { backgroundColor: '#202535', height: 1, marginLeft: 58 },
  previewContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  avatarPreview: {
    aspectRatio: 1,
    borderRadius: 999,
    overflow: 'hidden',
    width: '85%',
  },
  coverPreview: {
    aspectRatio: 2.5,
    borderRadius: 16,
    overflow: 'hidden',
    width: '100%',
  },
  adjustButton: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginTop: 20,
    padding: 10,
  },
  adjustButtonText: { color: '#BFC2E4', fontSize: 14, fontWeight: '600' },
  previewImage: { height: '100%', resizeMode: 'cover', width: '100%' },
  footer: { padding: 24 },
  saveButton: {
    alignItems: 'center',
    backgroundColor: '#7146EF',
    borderRadius: 99,
    paddingVertical: 16,
  },
  saveButtonText: { color: '#FCF6FF', fontSize: 16, fontWeight: '800' },
});
import { RaveXAlert } from '$components/RaveXAlert';
