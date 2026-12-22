import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ImageBackground,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import DateTimePicker, {
  DateTimePickerAndroid,
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { launchImageLibrary } from 'react-native-image-picker';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenWrapper } from '../../../components/ScreenWrapper';
import { events } from '../../../data/ravex';
import type { MainStackParamList } from '../../../navigation/types';
import { RaveXAlert } from '$components/RaveXAlert';
import { useCreateAnnouncement } from '$api';
import type { CreateAnnouncementPayload, EventType } from '$api';
import { eventTypeLabel } from '$components/explore/format';
import { mediaApi } from '$api/media';
import { KeyboardAvoider } from '../../../components/KeyboardAvoider';
import { CountryPickerModal } from '../../../components/explore/CountryPickerModal';
import { countryFlag, countryName } from '$constants';

type Props = {
  navigation: NativeStackNavigationProp<
    MainStackParamList,
    'CreateAnnouncement'
  >;
};
type LineupArtist = { name: string; role: string; image_url: string };
type PickedImage = { uri: string; type?: string; fileSize?: number };
type DateField = 'start' | 'end';

const CARD_LABELS = ['EVENT', 'TICKETS', 'UPDATE', 'LINEUP'];
const EVENT_TYPES: EventType[] = [
  'concert',
  'festival',
  'clubbing',
  'comedy',
  'cultural',
  'sports',
  'workshop',
];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const isHttpUrl = (value: string) => /^https?:\/\/[^\s]+$/i.test(value);

const defaultDates = () => {
  const startsAt = new Date();
  startsAt.setDate(startsAt.getDate() + 1);
  startsAt.setHours(23, 0, 0, 0);
  const endsAt = new Date(startsAt.getTime() + 7 * 60 * 60 * 1000);
  return { startsAt, endsAt };
};

const dateLabel = (date: Date) =>
  date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

export const CreateAnnouncementScreen = ({ navigation }: Props) => {
  const insets = useSafeAreaInsets();
  const dates = useMemo(defaultDates, []);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [cardLabel, setCardLabel] = useState('EVENT');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [countryPickerOpen, setCountryPickerOpen] = useState(false);
  const [venue, setVenue] = useState('');
  const [venueAddress, setVenueAddress] = useState('');
  const [startsAt, setStartsAt] = useState(dates.startsAt);
  const [endsAt, setEndsAt] = useState(dates.endsAt);
  const [picker, setPicker] = useState<DateField | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [pickedImage, setPickedImage] = useState<PickedImage | null>(null);
  const [genres, setGenres] = useState<string[]>([]);
  const [genreDraft, setGenreDraft] = useState('');
  const [lineup, setLineup] = useState<LineupArtist[]>([]);
  const [ticketUrl, setTicketUrl] = useState('');
  const [eventType, setEventType] = useState<EventType | ''>('');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [minAge, setMinAge] = useState('');
  const [language, setLanguage] = useState('');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [attempted, setAttempted] = useState(false);
  const [formError, setFormError] = useState('');
  const [previewVisible, setPreviewVisible] = useState(false);
  const submittingRef = useRef(false);
  const createAnnouncement = useCreateAnnouncement();
  const busy = createAnnouncement.isPending;

  const errors = {
    title: !title.trim()
      ? 'Event title is required.'
      : title.trim().length > 80
        ? 'Use 80 characters or fewer.'
        : '',
    city: !city.trim() ? 'City is required.' : '',
    country: !country ? 'Country is required.' : '',
    venue: !venue.trim() ? 'Venue is required.' : '',
    dates:
      startsAt >= endsAt ? 'End date and time must be after the start.' : '',
    eventType: !eventType ? 'Choose an event type.' : '',
    price:
      price.trim() && !/^\d{1,9}(\.\d{1,2})?$/.test(price.trim())
        ? 'Enter the price as a number, such as 1750.'
        : '',
    currency:
      price.trim() && !/^[A-Z]{3}$/.test(currency.trim())
        ? 'Use a 3-letter currency code, such as INR.'
        : '',
    minAge:
      minAge.trim() && !/^\d{1,2}$/.test(minAge.trim())
        ? 'Enter the age limit as a number, such as 18.'
        : '',
    timezone: !timezone.trim() ? 'Timezone is required.' : '',
    cardLabel: !cardLabel.trim() ? 'Card label is required.' : '',
  };

  const handlePickImage = async () => {
    try {
      const result = await launchImageLibrary({
        assetRepresentationMode: 'compatible',
        mediaType: 'photo',
        selectionLimit: 1,
        maxWidth: 2048,
        maxHeight: 2048,
        quality: 0.8,
      });
      const asset = result.assets?.[0];
      if (asset?.uri) {
        if ((asset.fileSize ?? 0) > MAX_IMAGE_BYTES) {
          setFormError('Choose an image that is 5 MB or smaller.');
          return;
        }
        setPickedImage({
          uri: asset.uri,
          type: asset.type,
          fileSize: asset.fileSize,
        });
        setImageUrl('');
        setFormError('');
      } else if (result.errorCode) {
        setFormError(result.errorMessage || 'Could not open your photos.');
      }
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Could not open your photos.',
      );
    }
  };

  const addGenre = () => {
    const value = genreDraft.trim();
    if (!value) return;
    if (!genres.some(genre => genre.toLowerCase() === value.toLowerCase())) {
      setGenres(current => [...current, value]);
    }
    setGenreDraft('');
  };

  const updateArtist = (
    index: number,
    key: keyof LineupArtist,
    value: string,
  ) => {
    setFormError('');
    setLineup(current =>
      current.map((artist, artistIndex) =>
        artistIndex === index ? { ...artist, [key]: value } : artist,
      ),
    );
  };

  const updateDate = (
    field: DateField,
    event: DateTimePickerEvent,
    value?: Date,
  ) => {
    if (event.type === 'dismissed') {
      setPicker(null);
      return;
    }
    if (value) {
      if (field === 'start') setStartsAt(value);
      else setEndsAt(value);
      setFormError('');
    }
  };

  // Android has no combined date-and-time picker (mode="datetime" crashes),
  // so pick the date first and then the time in a second dialog.
  const openPicker = (field: DateField) => {
    if (Platform.OS === 'ios') {
      setPicker(field);
      return;
    }
    const current = field === 'start' ? startsAt : endsAt;
    const apply = (value: Date) => {
      if (field === 'start') setStartsAt(value);
      else setEndsAt(value);
      setFormError('');
    };
    DateTimePickerAndroid.open({
      mode: 'date',
      value: current,
      onChange: (dateEvent, date) => {
        if (dateEvent.type !== 'set' || !date) return;
        DateTimePickerAndroid.open({
          mode: 'time',
          value: date,
          onChange: (timeEvent, time) => {
            if (timeEvent.type !== 'set' || !time) return;
            const next = new Date(date);
            next.setHours(time.getHours(), time.getMinutes(), 0, 0);
            apply(next);
          },
        });
      },
    });
  };

  const handleCreate = async () => {
    setAttempted(true);
    setFormError('');
    const firstError = Object.values(errors).find(Boolean);
    if (firstError) {
      setFormError(firstError);
      return;
    }
    if (description.trim().length > 500) {
      setFormError('Keep the description under 500 characters.');
      return;
    }
    if (subtitle.trim().length > 120) {
      setFormError('Keep the subtitle under 120 characters.');
      return;
    }
    if (imageUrl.trim() && !isHttpUrl(imageUrl.trim())) {
      setFormError('Enter a valid http or https image URL.');
      return;
    }
    if (ticketUrl.trim() && !isHttpUrl(ticketUrl.trim())) {
      setFormError('Enter a valid http or https ticket URL.');
      return;
    }
    if (
      lineup.some(
        artist =>
          artist.image_url.trim() && !isHttpUrl(artist.image_url.trim()),
      )
    ) {
      setFormError('Enter a valid http or https URL for each artist image.');
      return;
    }
    if (submittingRef.current) return;

    submittingRef.current = true;
    try {
      const uploadedImageUrl = pickedImage
        ? await mediaApi.upload({
            uri: pickedImage.uri,
            contentType: pickedImage.type || 'image/jpeg',
            purpose: 'announcement_media',
          })
        : imageUrl.trim();

      const payload: CreateAnnouncementPayload = {
        title: title.trim(),
        ...(subtitle.trim() ? { subtitle: subtitle.trim() } : {}),
        ...(description.trim() ? { description: description.trim() } : {}),
        city: city.trim(),
        country,
        venue: venue.trim(),
        ...(venueAddress.trim() ? { venue_address: venueAddress.trim() } : {}),
        starts_at: startsAt.toISOString(),
        ends_at: endsAt.toISOString(),
        timezone: timezone.trim(),
        ...(uploadedImageUrl ? { image_url: uploadedImageUrl } : {}),
        genres,
        lineup: lineup
          .filter(artist => artist.name.trim())
          .map(artist => ({
            name: artist.name.trim(),
            ...(artist.role.trim() ? { role: artist.role.trim() } : {}),
            ...(artist.image_url.trim()
              ? { image_url: artist.image_url.trim() }
              : {}),
          })),
        ...(ticketUrl.trim() ? { ticket_url: ticketUrl.trim() } : {}),
        card_label: cardLabel,
        ...(eventType ? { event_type: eventType } : {}),
        ...(price.trim()
          ? { price_from: Number(price), price_currency: currency.trim() }
          : {}),
        ...(minAge.trim() ? { min_age: Number(minAge) } : {}),
        ...(language.trim() ? { language: language.trim() } : {}),
      };
      await createAnnouncement.mutateAsync(payload);
      RaveXAlert.alert(
        'Announcement created',
        'It is now available on Explore.',
        [{ text: 'Done', onPress: () => navigation.goBack() }],
      );
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'Could not create the announcement. Please try again.',
      );
    } finally {
      submittingRef.current = false;
    }
  };

  const preview = (
    <AnnouncementPreview
      title={title}
      subtitle={subtitle}
      city={city}
      startsAt={startsAt}
      cardLabel={eventTypeLabel(eventType).toUpperCase() || cardLabel}
      imageUri={pickedImage?.uri || imageUrl}
      lineup={lineup.filter(artist => artist.name.trim())}
    />
  );

  return (
    <ScreenWrapper style={styles.wrapper}>
      <KeyboardAvoider style={styles.flex}>
        <View style={styles.flex}>
          <View style={styles.header}>
            <TouchableOpacity
              accessibilityLabel="Back"
              accessibilityRole="button"
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            >
              <Icon color="#FCF6FF" name="arrow-left" size={25} />
            </TouchableOpacity>
            <View style={styles.headerCopy}>
              <Text style={styles.headerTitle}>Create Announcement</Text>
              <Text style={styles.headerSubtitle}>
                Add a new event to be shown on Explore.
              </Text>
            </View>
          </View>

          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <FormSection
              number="1"
              title="Announcement basics"
              subtitle="Main details about the event."
            >
              <Field
                label="Event title"
                required
                value={title}
                onChangeText={value => {
                  setTitle(value);
                  setFormError('');
                }}
                placeholder="OBLIVION // 004"
                maxLength={80}
                error={attempted ? errors.title : ''}
              />
              <Counter count={title.length} max={80} />
              <Field
                label="Subtitle"
                value={subtitle}
                onChangeText={value => {
                  setSubtitle(value);
                  setFormError('');
                }}
                placeholder="Sara Landry + special guests"
                maxLength={120}
              />
              <Counter count={subtitle.length} max={120} />
              <Field
                label="Description"
                value={description}
                onChangeText={value => {
                  setDescription(value);
                  setFormError('');
                }}
                placeholder="Tell people what makes this event special"
                maxLength={500}
                multiline
                inputStyle={styles.descriptionInput}
              />
              <Counter count={description.length} max={500} />
              <Text style={styles.label}>
                Event type <Text style={styles.required}>*</Text>
              </Text>
              <View style={styles.choiceRow}>
                {EVENT_TYPES.map(type => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: eventType === type }}
                    key={type}
                    onPress={() => {
                      setEventType(type);
                      setFormError('');
                    }}
                    style={[
                      styles.choice,
                      eventType === type && styles.choiceActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.choiceText,
                        eventType === type && styles.choiceTextActive,
                      ]}
                    >
                      {eventTypeLabel(type)}
                    </Text>
                  </Pressable>
                ))}
              </View>
              {attempted && errors.eventType ? (
                <Text style={styles.fieldError}>{errors.eventType}</Text>
              ) : null}
              <Text style={styles.label}>
                Card label <Text style={styles.required}>*</Text>
              </Text>
              <View style={styles.choiceRow}>
                {CARD_LABELS.map(label => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: cardLabel === label }}
                    key={label}
                    onPress={() => {
                      setCardLabel(label);
                      setFormError('');
                    }}
                    style={[
                      styles.choice,
                      cardLabel === label && styles.choiceActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.choiceText,
                        cardLabel === label && styles.choiceTextActive,
                      ]}
                    >
                      {label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </FormSection>

            <View style={styles.previewSection}>
              <SectionHeading
                icon="eye-outline"
                title="Live Preview"
                subtitle="This is how it will appear on Explore."
              />
              {preview}
            </View>

            <FormSection
              number="2"
              title="Event location"
              subtitle="Where is it happening?"
            >
              <Field
                label="City"
                required
                value={city}
                onChangeText={value => {
                  setCity(value);
                  setFormError('');
                }}
                placeholder="Mumbai"
                error={attempted ? errors.city : ''}
              />
              <View style={styles.field}>
                <Text style={styles.label}>
                  Country <Text style={styles.required}>*</Text>
                </Text>
                <Pressable
                  accessibilityLabel={
                    country
                      ? `Country: ${countryName(country)}`
                      : 'Select country'
                  }
                  accessibilityRole="button"
                  onPress={() => setCountryPickerOpen(true)}
                  style={styles.dateButton}
                >
                  {country ? (
                    <Text style={styles.countryFlag}>
                      {countryFlag(country)}
                    </Text>
                  ) : (
                    <Icon color="#CDBDFF" name="earth" size={18} />
                  )}
                  <Text
                    style={[
                      styles.dateButtonText,
                      !country && styles.countryPlaceholder,
                    ]}
                  >
                    {country ? countryName(country) : 'Select country'}
                  </Text>
                  <Icon color="#858293" name="chevron-down" size={20} />
                </Pressable>
                {attempted && errors.country ? (
                  <Text style={styles.fieldError}>{errors.country}</Text>
                ) : null}
              </View>
              <Field
                label="Venue"
                required
                value={venue}
                onChangeText={value => {
                  setVenue(value);
                  setFormError('');
                }}
                placeholder="Sector 4 Warehouse"
                error={attempted ? errors.venue : ''}
              />
              <Field
                label="Venue address"
                value={venueAddress}
                onChangeText={setVenueAddress}
                placeholder="Street, city, region"
              />
            </FormSection>

            <FormSection
              number="3"
              title="Date & time"
              subtitle="When does it start and end?"
            >
              <DateButton
                label="Start date & time"
                value={dateLabel(startsAt)}
                onPress={() => openPicker('start')}
              />
              <DateButton
                label="End date & time"
                value={dateLabel(endsAt)}
                onPress={() => openPicker('end')}
                error={attempted ? errors.dates : ''}
              />
              <Field
                label="Timezone"
                required
                value={timezone}
                onChangeText={value => {
                  setTimezone(value);
                  setFormError('');
                }}
                placeholder="Asia/Kolkata"
                error={attempted ? errors.timezone : ''}
              />
              {picker && Platform.OS === 'ios' ? (
                <View style={styles.datePickerWrap}>
                  <DateTimePicker
                    display="spinner"
                    mode="datetime"
                    onChange={(event, value) =>
                      updateDate(picker, event, value)
                    }
                    textColor="#FCF6FF"
                    value={picker === 'start' ? startsAt : endsAt}
                  />
                  <Pressable
                    onPress={() => setPicker(null)}
                    style={styles.datePickerDone}
                  >
                    <Text style={styles.datePickerDoneText}>Done</Text>
                  </Pressable>
                </View>
              ) : null}
            </FormSection>

            <FormSection
              number="4"
              title="Event media"
              subtitle="Upload a cover image for the announcement."
            >
              <View style={styles.mediaActions}>
                {pickedImage || imageUrl ? (
                  <View style={styles.selectedImageWrap}>
                    <Image
                      source={{ uri: pickedImage?.uri || imageUrl }}
                      style={styles.selectedImage}
                    />
                    <Pressable
                      accessibilityLabel="Remove event image"
                      onPress={() => {
                        setPickedImage(null);
                        setImageUrl('');
                      }}
                      style={styles.removeImage}
                    >
                      <Icon color="#FCF6FF" name="close" size={17} />
                    </Pressable>
                  </View>
                ) : null}
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void handlePickImage()}
                  style={styles.uploadImage}
                >
                  <Icon color="#CDBDFF" name="upload-outline" size={24} />
                  <Text style={styles.uploadText}>Upload image</Text>
                  <Text style={styles.uploadHint}>JPG or PNG · Max 5 MB</Text>
                </Pressable>
              </View>
              <Field
                label="Image URL (or paste from storage)"
                value={imageUrl}
                onChangeText={value => {
                  setImageUrl(value);
                  setFormError('');
                  if (value) setPickedImage(null);
                }}
                placeholder="https://storage.ravex.live/events/..."
                autoCapitalize="none"
                keyboardType="url"
              />
            </FormSection>

            <FormSection
              number="5"
              title="Genres & lineup"
              subtitle="Add genres and artists performing."
            >
              <Text style={styles.label}>Genres</Text>
              <View style={styles.chipRow}>
                {genres.map(genre => (
                  <Pressable
                    accessibilityLabel={`Remove ${genre}`}
                    key={genre}
                    onPress={() =>
                      setGenres(current =>
                        current.filter(item => item !== genre),
                      )
                    }
                    style={styles.genreChip}
                  >
                    <Text style={styles.genreText}>{genre}</Text>
                    <Icon color="#FCF6FF" name="close" size={13} />
                  </Pressable>
                ))}
                <TextInput
                  accessibilityLabel="Add a genre"
                  onChangeText={setGenreDraft}
                  onSubmitEditing={addGenre}
                  placeholder="Add genre"
                  placeholderTextColor="#9293A2"
                  returnKeyType="done"
                  style={styles.genreInput}
                  value={genreDraft}
                />
                <Pressable onPress={addGenre} style={styles.addGenreButton}>
                  <Text style={styles.addGenreText}>+ Add</Text>
                </Pressable>
              </View>
              <Text style={[styles.label, styles.lineupLabel]}>Lineup</Text>
              {lineup.map((artist, index) => (
                <View key={`artist-${index}`} style={styles.artistEditor}>
                  <View style={styles.artistNumber}>
                    <Text style={styles.artistNumberText}>{index + 1}</Text>
                  </View>
                  <View style={styles.artistFields}>
                    <Field
                      label="Artist name"
                      value={artist.name}
                      onChangeText={value => updateArtist(index, 'name', value)}
                      placeholder="Artist name"
                    />
                    <Field
                      label="Role or set name"
                      value={artist.role}
                      onChangeText={value => updateArtist(index, 'role', value)}
                      placeholder="Headliner, special guest..."
                    />
                    <Field
                      label="Artist image URL"
                      value={artist.image_url}
                      onChangeText={value =>
                        updateArtist(index, 'image_url', value)
                      }
                      placeholder="https://... (optional)"
                      autoCapitalize="none"
                    />
                  </View>
                  <Pressable
                    accessibilityLabel={`Remove artist ${index + 1}`}
                    onPress={() =>
                      setLineup(current =>
                        current.filter((_, i) => i !== index),
                      )
                    }
                    style={styles.removeArtist}
                  >
                    <Icon color="#CDBDFF" name="close" size={19} />
                  </Pressable>
                </View>
              ))}
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  setLineup(current => [
                    ...current,
                    { name: '', role: '', image_url: '' },
                  ])
                }
                style={styles.addArtistButton}
              >
                <Icon color="#CDBDFF" name="plus" size={19} />
                <Text style={styles.addArtistText}>Add Artist</Text>
              </Pressable>
            </FormSection>

            <FormSection
              number="6"
              title="Tickets & entry"
              subtitle="All optional. Anything left empty is not shown."
            >
              <Field
                label="Ticket URL"
                value={ticketUrl}
                onChangeText={value => {
                  setTicketUrl(value);
                  setFormError('');
                }}
                placeholder="https://tickets.example.com/event"
                autoCapitalize="none"
                keyboardType="url"
              />
              <Field
                label="Cheapest ticket price (0 for a free event)"
                value={price}
                onChangeText={value => {
                  setPrice(value);
                  setFormError('');
                }}
                placeholder="1750"
                maxLength={12}
                keyboardType="decimal-pad"
                error={attempted ? errors.price : ''}
              />
              <Field
                label="Currency"
                value={currency}
                onChangeText={value => {
                  setCurrency(value.toUpperCase());
                  setFormError('');
                }}
                placeholder="INR"
                maxLength={3}
                autoCapitalize="characters"
                error={attempted ? errors.currency : ''}
              />
              <Field
                label="Minimum age"
                value={minAge}
                onChangeText={value => {
                  setMinAge(value);
                  setFormError('');
                }}
                placeholder="18"
                maxLength={2}
                keyboardType="number-pad"
                error={attempted ? errors.minAge : ''}
              />
              <Field
                label="Language"
                value={language}
                onChangeText={value => {
                  setLanguage(value);
                  setFormError('');
                }}
                placeholder="English"
                maxLength={30}
              />
            </FormSection>

            {formError ? (
              <View accessibilityRole="alert" style={styles.errorBox}>
                <Icon color="#FF7A9D" name="alert-circle-outline" size={19} />
                <Text style={styles.errorText}>{formError}</Text>
              </View>
            ) : null}
          </ScrollView>

          <View style={styles.footer}>
            <Pressable
              accessibilityRole="button"
              onPress={() => setPreviewVisible(true)}
              style={styles.previewButton}
            >
              <Icon color="#FCF6FF" name="eye-outline" size={20} />
              <Text style={styles.previewButtonText}>Preview Announcement</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => void handleCreate()}
              style={[styles.createButton, busy && styles.createButtonDisabled]}
            >
              {busy ? (
                <ActivityIndicator color="#08080D" />
              ) : (
                <>
                  <Icon color="#08080D" name="send" size={18} />
                  <Text style={styles.createButtonText}>
                    Create Announcement
                  </Text>
                </>
              )}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoider>

      <CountryPickerModal
        onDismiss={() => setCountryPickerOpen(false)}
        onSelect={code => {
          setCountry(code);
          setFormError('');
        }}
        value={country}
        visible={countryPickerOpen}
      />

      <Modal
        animationType="slide"
        onRequestClose={() => setPreviewVisible(false)}
        visible={previewVisible}
      >
        <View
          style={[
            styles.previewModal,
            { paddingTop: insets.top + 8, paddingBottom: insets.bottom },
          ]}
        >
          <View style={styles.previewModalHeader}>
            <Text style={styles.headerTitle}>Preview Announcement</Text>
            <Pressable
              accessibilityLabel="Close preview"
              onPress={() => setPreviewVisible(false)}
              style={styles.closePreview}
            >
              <Icon color="#FCF6FF" name="close" size={23} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.previewModalContent}>
            {preview}
            <SectionHeading
              icon="account-group-outline"
              title="Lineup Preview"
              subtitle="How the lineup will appear on event detail."
            />
            {lineup.filter(artist => artist.name.trim()).length ? (
              lineup
                .filter(artist => artist.name.trim())
                .map((artist, index) => (
                  <View
                    key={`${artist.name}-${index}`}
                    style={styles.previewArtist}
                  >
                    <View style={styles.previewArtistAvatar}>
                      {artist.image_url ? (
                        <Image
                          source={{ uri: artist.image_url }}
                          style={styles.previewArtistImage}
                        />
                      ) : (
                        <Icon
                          color="#CDBDFF"
                          name="account-music-outline"
                          size={24}
                        />
                      )}
                    </View>
                    <View>
                      <Text style={styles.previewArtistName}>
                        {artist.name}
                      </Text>
                      {artist.role ? (
                        <Text style={styles.previewArtistRole}>
                          {artist.role}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                ))
            ) : (
              <Text style={styles.previewEmpty}>
                Artists will appear here after you add them.
              </Text>
            )}
          </ScrollView>
        </View>
      </Modal>
    </ScreenWrapper>
  );
};

const FormSection = ({
  number,
  title,
  subtitle,
  children,
}: {
  number: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) => (
  <View style={styles.section}>
    <View style={styles.sectionHeader}>
      <View style={styles.stepNumber}>
        <Text style={styles.stepNumberText}>{number}</Text>
      </View>
      <View style={styles.sectionHeadingCopy}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <Text style={styles.sectionSubtitle}>{subtitle}</Text>
      </View>
    </View>
    {children}
  </View>
);

const SectionHeading = ({
  icon,
  title,
  subtitle,
}: {
  icon: string;
  title: string;
  subtitle: string;
}) => (
  <View style={styles.previewHeading}>
    <View style={styles.previewIcon}>
      <Icon color="#FCF6FF" name={icon} size={20} />
    </View>
    <View style={styles.sectionHeadingCopy}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionSubtitle}>{subtitle}</Text>
    </View>
  </View>
);

const Field = ({
  label,
  required,
  error,
  value,
  onChangeText,
  placeholder,
  maxLength,
  multiline,
  inputStyle,
  autoCapitalize,
  keyboardType,
}: {
  label: string;
  required?: boolean;
  error?: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  multiline?: boolean;
  inputStyle?: object;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  keyboardType?: 'default' | 'url' | 'number-pad' | 'decimal-pad';
}) => (
  <View style={styles.field}>
    <Text style={styles.label}>
      {label}
      {required ? <Text style={styles.required}> *</Text> : null}
    </Text>
    <TextInput
      accessibilityLabel={label}
      autoCapitalize={autoCapitalize}
      keyboardType={keyboardType ?? 'default'}
      maxLength={maxLength}
      multiline={multiline}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor="#858293"
      selectionColor="#FF40B1"
      style={[styles.input, multiline && styles.multilineInput, inputStyle]}
      value={value}
    />
    {error ? <Text style={styles.fieldError}>{error}</Text> : null}
  </View>
);

const Counter = ({ count, max }: { count: number; max: number }) => (
  <Text style={styles.counter}>
    {count}/{max}
  </Text>
);

const DateButton = ({
  label,
  value,
  onPress,
  error,
}: {
  label: string;
  value: string;
  onPress: () => void;
  error?: string;
}) => (
  <View style={styles.field}>
    <Text style={styles.label}>
      {label} <Text style={styles.required}>*</Text>
    </Text>
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={styles.dateButton}
    >
      <Icon color="#CDBDFF" name="calendar-month-outline" size={18} />
      <Text style={styles.dateButtonText}>{value}</Text>
    </Pressable>
    {error ? <Text style={styles.fieldError}>{error}</Text> : null}
  </View>
);

const AnnouncementPreview = ({
  title,
  subtitle,
  city,
  startsAt,
  cardLabel,
  imageUri,
  lineup,
}: {
  title: string;
  subtitle: string;
  city: string;
  startsAt: Date;
  cardLabel: string;
  imageUri: string;
  lineup: LineupArtist[];
}) => (
  <View>
    <View style={styles.previewCard}>
      <ImageBackground
        imageStyle={styles.previewImage}
        source={imageUri ? { uri: imageUri } : events[0].image}
        style={styles.previewImageWrap}
      >
        <LinearGradient
          colors={[
            'rgba(7,7,10,0.04)',
            'rgba(7,7,10,0.22)',
            'rgba(7,7,10,0.96)',
          ]}
          end={{ x: 0.5, y: 1 }}
          start={{ x: 0.5, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.previewTopRow}>
          <View style={styles.previewLabel}>
            <Text style={styles.previewLabelText}>{cardLabel}</Text>
          </View>
          <Text style={styles.previewAgo}>Just now</Text>
        </View>
        <View style={styles.previewCardBottom}>
          <Text numberOfLines={2} style={styles.previewTitle}>
            {title || 'Your event title'}
          </Text>
          <Text numberOfLines={1} style={styles.previewSubtitle}>
            {subtitle || 'Add an event subtitle'}
          </Text>
          <View style={styles.previewMeta}>
            <Icon color="#CDBDFF" name="map-marker" size={17} />
            <Text numberOfLines={1} style={styles.previewMetaText}>
              {city || 'City'}
            </Text>
            <View style={styles.previewDivider} />
            <Icon color="#CDBDFF" name="calendar-month-outline" size={17} />
            <Text style={styles.previewMetaText}>
              {startsAt.toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              })}
            </Text>
          </View>
        </View>
      </ImageBackground>
    </View>
    {lineup.length ? (
      <View style={styles.previewLineupMini}>
        {lineup.slice(0, 3).map((artist, index) => (
          <View key={`${artist.name}-${index}`} style={styles.previewLineupRow}>
            {artist.image_url ? (
              <Image
                source={{ uri: artist.image_url }}
                style={styles.previewLineupImage}
              />
            ) : (
              <View style={styles.previewLineupImagePlaceholder}>
                <Icon color="#CDBDFF" name="account-music-outline" size={19} />
              </View>
            )}
            <View style={styles.previewLineupText}>
              <Text numberOfLines={1} style={styles.previewArtistName}>
                {artist.name}
              </Text>
              {artist.role ? (
                <Text numberOfLines={1} style={styles.previewArtistRole}>
                  {artist.role}
                </Text>
              ) : null}
            </View>
          </View>
        ))}
      </View>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  wrapper: { backgroundColor: '#09090D' },
  flex: { flex: 1 },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 17,
    paddingTop: 8,
    paddingBottom: 12,
  },
  backButton: {
    alignItems: 'center',
    height: 42,
    justifyContent: 'center',
    marginRight: 10,
    width: 34,
  },
  headerCopy: { flex: 1 },
  headerTitle: { color: '#FCF6FF', fontSize: 20, fontWeight: '800' },
  headerSubtitle: { color: '#A8A3B6', fontSize: 12, marginTop: 3 },
  content: { gap: 10, paddingBottom: 18, paddingHorizontal: 14 },
  section: {
    backgroundColor: 'rgba(18,18,24,0.88)',
    borderColor: 'rgba(202,195,216,0.14)',
    borderRadius: 17,
    borderWidth: 1,
    marginBottom: 2,
    padding: 14,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 14,
  },
  stepNumber: {
    alignItems: 'center',
    backgroundColor: '#FF79C7',
    borderRadius: 18,
    height: 30,
    justifyContent: 'center',
    marginRight: 10,
    width: 30,
  },
  stepNumberText: { color: '#15111B', fontSize: 14, fontWeight: '900' },
  sectionHeadingCopy: { flex: 1 },
  sectionTitle: { color: '#FCF6FF', fontSize: 15, fontWeight: '800' },
  sectionSubtitle: { color: '#9D98AA', fontSize: 11, marginTop: 3 },
  field: { marginBottom: 10 },
  label: { color: '#C7C2D0', fontSize: 12, marginBottom: 6 },
  required: { color: '#FF79C7', fontWeight: '800' },
  input: {
    backgroundColor: '#111117',
    borderColor: '#45414F',
    borderRadius: 9,
    borderWidth: 1,
    color: '#FCF6FF',
    fontSize: 14,
    minHeight: 42,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  multilineInput: { minHeight: 104, textAlignVertical: 'top' },
  descriptionInput: { lineHeight: 21 },
  fieldError: { color: '#FF7A9D', fontSize: 11, marginTop: 4 },
  counter: {
    color: '#858293',
    fontSize: 10,
    marginBottom: 8,
    marginTop: -7,
    textAlign: 'right',
  },
  choiceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginBottom: 5,
  },
  choice: {
    borderColor: '#4A4554',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  choiceActive: {
    backgroundColor: 'rgba(255,64,177,0.16)',
    borderColor: '#FF79C7',
  },
  choiceText: { color: '#AAA5B6', fontSize: 11, fontWeight: '700' },
  choiceTextActive: { color: '#FF9AD5' },
  previewSection: {
    backgroundColor: 'rgba(18,18,24,0.88)',
    borderColor: 'rgba(202,195,216,0.14)',
    borderRadius: 17,
    borderWidth: 1,
    marginBottom: 2,
    padding: 14,
  },
  previewHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 12,
  },
  previewIcon: {
    alignItems: 'center',
    backgroundColor: '#25232F',
    borderRadius: 18,
    height: 33,
    justifyContent: 'center',
    marginRight: 9,
    width: 33,
  },
  previewCard: {
    borderColor: '#353534',
    borderRadius: 19,
    borderWidth: 1,
    height: 266,
    overflow: 'hidden',
  },
  previewImageWrap: { flex: 1 },
  previewImage: { borderRadius: 18 },
  previewTopRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  previewLabel: {
    backgroundColor: 'rgba(69,28,60,0.65)',
    borderColor: '#FF79C7',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  previewLabelText: {
    color: '#FF9AD5',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  previewAgo: { color: '#FCF6FF', fontSize: 12, fontWeight: '700' },
  previewCardBottom: { bottom: 17, left: 17, position: 'absolute', right: 17 },
  previewTitle: {
    color: '#FCF6FF',
    fontSize: 25,
    fontWeight: '900',
    lineHeight: 30,
  },
  previewSubtitle: { color: '#E5E2E1', fontSize: 15, marginTop: 2 },
  previewMeta: { alignItems: 'center', flexDirection: 'row', marginTop: 12 },
  previewMetaText: {
    color: '#E5E2E1',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 4,
    maxWidth: 116,
  },
  previewDivider: {
    backgroundColor: '#948EA1',
    height: 17,
    marginHorizontal: 9,
    width: 1,
  },
  previewLineupMini: {
    borderColor: 'rgba(202,195,216,0.12)',
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 10,
    padding: 10,
  },
  previewLineupRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 9,
  },
  previewLineupImage: {
    borderColor: '#B55BA5',
    borderRadius: 22,
    borderWidth: 1,
    height: 42,
    marginRight: 10,
    width: 42,
  },
  previewLineupImagePlaceholder: {
    alignItems: 'center',
    backgroundColor: '#22202C',
    borderRadius: 22,
    height: 42,
    justifyContent: 'center',
    marginRight: 10,
    width: 42,
  },
  previewLineupText: { flex: 1 },
  dateButton: {
    alignItems: 'center',
    backgroundColor: '#111117',
    borderColor: '#45414F',
    borderRadius: 9,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 9,
    minHeight: 43,
    paddingHorizontal: 11,
  },
  dateButtonText: { color: '#FCF6FF', flex: 1, fontSize: 12 },
  countryFlag: { fontSize: 16 },
  countryPlaceholder: { color: '#858293' },
  datePickerWrap: {
    backgroundColor: '#15141D',
    borderRadius: 12,
    marginBottom: 8,
    padding: 8,
  },
  datePickerDone: {
    alignSelf: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  datePickerDoneText: { color: '#FF79C7', fontSize: 13, fontWeight: '800' },
  mediaActions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 9,
    marginBottom: 11,
  },
  selectedImageWrap: { height: 93, position: 'relative', width: 106 },
  selectedImage: { borderRadius: 10, height: '100%', width: '100%' },
  removeImage: {
    alignItems: 'center',
    backgroundColor: 'rgba(12,12,18,0.85)',
    borderRadius: 14,
    height: 26,
    justifyContent: 'center',
    position: 'absolute',
    right: 5,
    top: 5,
    width: 26,
  },
  uploadImage: {
    alignItems: 'center',
    borderColor: '#494456',
    borderRadius: 10,
    borderStyle: 'dashed',
    borderWidth: 1,
    flex: 1,
    height: 93,
    justifyContent: 'center',
  },
  uploadText: {
    color: '#D9D5E1',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },
  uploadHint: { color: '#858293', fontSize: 9, marginTop: 3 },
  chipRow: {
    alignItems: 'center',
    backgroundColor: '#111117',
    borderColor: '#45414F',
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    minHeight: 42,
    padding: 7,
  },
  genreChip: {
    alignItems: 'center',
    backgroundColor: '#3B2B51',
    borderRadius: 999,
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  genreText: { color: '#F3E8FF', fontSize: 10, fontWeight: '700' },
  genreInput: {
    color: '#FCF6FF',
    fontSize: 12,
    minWidth: 85,
    paddingVertical: 4,
  },
  addGenreButton: { paddingHorizontal: 4, paddingVertical: 5 },
  addGenreText: { color: '#CDBDFF', fontSize: 11, fontWeight: '700' },
  lineupLabel: { marginTop: 15 },
  artistEditor: {
    alignItems: 'flex-start',
    borderTopColor: 'rgba(202,195,216,0.12)',
    borderTopWidth: 1,
    flexDirection: 'row',
    paddingTop: 10,
  },
  artistNumber: {
    alignItems: 'center',
    backgroundColor: '#25232F',
    borderRadius: 15,
    height: 27,
    justifyContent: 'center',
    marginRight: 8,
    marginTop: 19,
    width: 27,
  },
  artistNumberText: { color: '#CDBDFF', fontSize: 11, fontWeight: '800' },
  artistFields: { flex: 1 },
  removeArtist: { marginLeft: 3, marginTop: 19, padding: 4 },
  addArtistButton: {
    alignItems: 'center',
    borderColor: '#494456',
    borderRadius: 9,
    borderStyle: 'dashed',
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    marginTop: 3,
    minHeight: 42,
  },
  addArtistText: { color: '#D7D2E0', fontSize: 12, fontWeight: '700' },
  errorBox: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,122,157,0.1)',
    borderColor: 'rgba(255,122,157,0.32)',
    borderRadius: 11,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    marginHorizontal: 2,
    padding: 12,
  },
  errorText: { color: '#FF9DB5', flex: 1, fontSize: 12, lineHeight: 17 },
  footer: {
    backgroundColor: '#09090D',
    borderTopColor: 'rgba(202,195,216,0.13)',
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: 9,
    paddingBottom: 7,
    paddingHorizontal: 14,
    paddingTop: 10,
  },
  previewButton: {
    alignItems: 'center',
    borderColor: '#514B5F',
    borderRadius: 999,
    borderWidth: 1,
    flex: 1,
    flexDirection: 'row',
    gap: 7,
    height: 48,
    justifyContent: 'center',
  },
  previewButtonText: { color: '#FCF6FF', fontSize: 11, fontWeight: '700' },
  createButton: {
    alignItems: 'center',
    backgroundColor: '#FF40B1',
    borderRadius: 999,
    flex: 1,
    flexDirection: 'row',
    gap: 7,
    height: 48,
    justifyContent: 'center',
  },
  createButtonDisabled: { opacity: 0.65 },
  createButtonText: { color: '#08080D', fontSize: 11, fontWeight: '900' },
  previewModal: { backgroundColor: '#09090D', flex: 1, paddingTop: 18 },
  previewModalHeader: {
    alignItems: 'center',
    borderBottomColor: 'rgba(202,195,216,0.13)',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 14,
    paddingHorizontal: 18,
  },
  closePreview: {
    alignItems: 'center',
    height: 35,
    justifyContent: 'center',
    width: 35,
  },
  previewModalContent: { gap: 10, padding: 16, paddingBottom: 40 },
  previewArtist: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  previewArtistAvatar: {
    alignItems: 'center',
    backgroundColor: '#24212E',
    borderColor: '#B55BA5',
    borderRadius: 24,
    borderWidth: 1,
    height: 48,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 48,
  },
  previewArtistImage: { height: '100%', width: '100%' },
  previewArtistName: { color: '#FCF6FF', fontSize: 14, fontWeight: '800' },
  previewArtistRole: {
    color: '#CDBDFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.7,
    marginTop: 3,
    textTransform: 'uppercase',
  },
  previewEmpty: {
    color: '#9994A7',
    fontSize: 13,
    paddingHorizontal: 8,
    paddingVertical: 14,
  },
});
