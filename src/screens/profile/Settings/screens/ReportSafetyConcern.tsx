import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RaveXAlert } from '$components/RaveXAlert';
import { useCreateSafetyReport } from '$api/social/hooks';
import type { SafetyReportCategory } from '$api/social';
import type { MainStackParamList } from '../../../../navigation/types';

type SafetyReportContext = NonNullable<MainStackParamList['SafetyReport']>;

export function ReportSafetyConcernRoute({
  navigation,
  route,
}: {
  navigation: { goBack: () => void };
  route: { params?: SafetyReportContext };
}) {
  return (
    <SafeAreaView style={styles.routeScreen}>
      <View style={styles.routeHeader}>
        <TouchableOpacity
          accessibilityLabel="Back"
          onPress={navigation.goBack}
          style={styles.backButton}
        >
          <Icon color="#d5c8f4" name="arrow-left" size={22} />
        </TouchableOpacity>
        <Text style={styles.routeTitle}>Report a Safety Concern</Text>
        <View style={styles.backButton} />
      </View>
      <ScrollView keyboardShouldPersistTaps="handled">
        <ReportSafetyConcern context={route.params} />
      </ScrollView>
    </SafeAreaView>
  );
}

const categories: { label: string; value: SafetyReportCategory }[] = [
  {
    label: 'Child Sexual Abuse or Exploitation',
    value: 'child_sexual_abuse_exploitation',
  },
  {
    label: 'Suspected Child Sexual Abuse Material',
    value: 'suspected_child_sexual_abuse_material',
  },
  {
    label: 'Grooming or Inappropriate Contact with Minors',
    value: 'grooming_or_inappropriate_contact',
  },
  {
    label: 'Inappropriate Content Involving Minors',
    value: 'inappropriate_content_involving_minors',
  },
  { label: 'Harassment or Abuse', value: 'harassment_or_abuse' },
  { label: 'Other Safety Concern', value: 'other_safety_concern' },
];

const referenceTypes = [
  { label: 'User', value: 'user' },
  { label: 'Post', value: 'post' },
  { label: 'Reel', value: 'reel' },
  { label: 'Message', value: 'message' },
] as const;

export function ReportSafetyConcern({
  context,
}: {
  context?: SafetyReportContext;
}) {
  const [category, setCategory] = useState<SafetyReportCategory | null>(null);
  const [description, setDescription] = useState('');
  const [referenceType, setReferenceType] = useState<
    (typeof referenceTypes)[number]['value'] | null
  >(context?.relatedType ?? null);
  const [referenceId, setReferenceId] = useState(context?.relatedId ?? '');
  const [submitted, setSubmitted] = useState(false);
  const submissionLocked = useRef(false);
  const report = useCreateSafetyReport();
  const canSubmit =
    !!category &&
    description.trim().length >= 10 &&
    description.trim().length <= 2000 &&
    (!referenceId.trim() || !!referenceType) &&
    !report.isPending &&
    !submitted;

  const submit = () => {
    if (!canSubmit || !category || submissionLocked.current) return;
    submissionLocked.current = true;
    report.mutate(
      {
        category,
        description: description.trim(),
        ...(context?.relatedId && context.relatedType
          ? {
              related_type: context.relatedType,
              related_id: context.relatedId,
            }
          : referenceId.trim() && referenceType
            ? { related_type: referenceType, related_id: referenceId.trim() }
            : {}),
        source: context?.source ?? 'safety_support',
      },
      {
        onSuccess: receipt => {
          setSubmitted(true);
          setDescription('');
          setReferenceId('');
          RaveXAlert.alert(
            'Report Submitted',
            receipt.report_id
              ? `Your report has been received by RaveX.\n\nReference: ${receipt.report_id}`
              : 'Your report has been received by RaveX.',
          );
        },
        onError: () => {
          submissionLocked.current = false;
          RaveXAlert.alert(
            'Couldn’t submit report',
            'Your report was not submitted. Check your connection and try again.',
          );
        },
      },
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.help}>
        Choose the closest category and describe what happened. Please do not
        attach or send suspected abusive media.
      </Text>
      <Text style={styles.label}>CATEGORY *</Text>
      {categories.map(item => {
        const selected = category === item.value;
        return (
          <TouchableOpacity
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            disabled={report.isPending}
            key={item.value}
            onPress={() => {
              setSubmitted(false);
              submissionLocked.current = false;
              setCategory(item.value);
            }}
            style={styles.category}
          >
            <View style={[styles.radio, selected && styles.radioSelected]} />
            <Text
              style={[styles.categoryText, selected && styles.selectedText]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
      <Text style={styles.label}>DESCRIPTION *</Text>
      <TextInput
        editable={!report.isPending}
        maxLength={2000}
        multiline
        onChangeText={value => {
          setSubmitted(false);
          submissionLocked.current = false;
          setDescription(value);
        }}
        placeholder="Describe the concern (10–2,000 characters)"
        placeholderTextColor="#737586"
        style={styles.input}
        textAlignVertical="top"
        value={description}
      />
      <Text style={styles.counter}>{description.length}/2000</Text>
      <Text style={styles.label}>RELATED CONTENT (OPTIONAL)</Text>
      <View style={styles.referenceTypes}>
        {referenceTypes.map(item => {
          const selected = referenceType === item.value;
          return (
            <TouchableOpacity
              accessibilityRole="button"
              key={item.value}
              onPress={() => {
                setSubmitted(false);
                submissionLocked.current = false;
                setReferenceType(selected ? null : item.value);
              }}
              style={[
                styles.referenceChip,
                selected && styles.referenceChipSelected,
              ]}
            >
              <Text
                style={[styles.referenceText, selected && styles.selectedText]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <TextInput
        editable={!report.isPending}
        onChangeText={value => {
          setSubmitted(false);
          submissionLocked.current = false;
          setReferenceId(value);
        }}
        placeholder="Paste an existing ID or message reference"
        placeholderTextColor="#737586"
        style={styles.referenceInput}
        value={referenceId}
      />
      <Text style={styles.privacy}>
        Your description is sent securely to RaveX and is not shown to other
        users.
      </Text>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityState={{ disabled: !canSubmit, busy: report.isPending }}
        disabled={!canSubmit}
        onPress={submit}
        style={[styles.submit, !canSubmit && styles.submitDisabled]}
      >
        {report.isPending ? (
          <ActivityIndicator color="#100b19" />
        ) : (
          <Text style={styles.submitText}>Submit Report</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  routeScreen: { backgroundColor: '#07080b', flex: 1 },
  routeHeader: {
    alignItems: 'center',
    borderBottomColor: '#242530',
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    minHeight: 54,
    paddingHorizontal: 12,
  },
  backButton: { alignItems: 'center', justifyContent: 'center', width: 40 },
  routeTitle: {
    color: '#f5f3fa',
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  container: { paddingHorizontal: 16, paddingBottom: 28 },
  help: { color: '#9da1b1', fontSize: 13, lineHeight: 19, marginBottom: 18 },
  label: {
    color: '#cdbdff',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 9,
    marginTop: 14,
  },
  category: {
    alignItems: 'center',
    borderBottomColor: '#22232d',
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    minHeight: 43,
  },
  radio: {
    borderColor: '#66697a',
    borderRadius: 9,
    borderWidth: 1.5,
    height: 18,
    marginRight: 11,
    width: 18,
  },
  radioSelected: {
    backgroundColor: '#cdbdff',
    borderColor: '#cdbdff',
    borderWidth: 5,
  },
  categoryText: { color: '#c3c6d1', flex: 1, fontSize: 13 },
  selectedText: { color: '#fff' },
  input: {
    backgroundColor: '#14151c',
    borderColor: '#30313d',
    borderRadius: 12,
    borderWidth: 1,
    color: '#fff',
    fontSize: 14,
    minHeight: 116,
    padding: 13,
  },
  counter: { color: '#747888', fontSize: 11, marginTop: 5, textAlign: 'right' },
  referenceTypes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  referenceChip: {
    borderColor: '#383947',
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  referenceChipSelected: { backgroundColor: '#392a50', borderColor: '#a883f5' },
  referenceText: { color: '#aeb1bf', fontSize: 12 },
  referenceInput: {
    backgroundColor: '#14151c',
    borderColor: '#30313d',
    borderRadius: 10,
    borderWidth: 1,
    color: '#fff',
    fontSize: 13,
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  privacy: { color: '#818596', fontSize: 11, lineHeight: 16, marginTop: 14 },
  submit: {
    alignItems: 'center',
    backgroundColor: '#cdbdff',
    borderRadius: 12,
    justifyContent: 'center',
    marginTop: 18,
    minHeight: 48,
  },
  submitDisabled: { opacity: 0.42 },
  submitText: { color: '#16101f', fontSize: 14, fontWeight: '700' },
});
