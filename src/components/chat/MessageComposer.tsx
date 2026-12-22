import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

export type ComposerContext =
  | { kind: 'reply'; author: string; body: string }
  | { kind: 'edit'; body: string };

type Props = {
  onSend: (text: string) => void;
  onAttach: () => void;
  /** Called with true while the user has a draft and false once it is gone. */
  onTyping?: (active: boolean) => void;
  context?: ComposerContext | null;
  onCancelContext?: () => void;
};

export const MessageComposer = ({
  onSend,
  onAttach,
  onTyping,
  context,
  onCancelContext,
}: Props) => {
  const [text, setText] = useState('');

  // Keyed on the context object so re-editing the same text still prefills.
  useEffect(() => {
    if (context?.kind === 'edit') setText(context.body);
  }, [context]);

  const changeText = (value: string) => {
    setText(value);
    onTyping?.(Boolean(value.trim()));
  };
  const send = () => {
    const value = text.trim();
    if (value) {
      onSend(value);
      setText('');
      onTyping?.(false);
    }
  };
  const cancel = () => {
    if (context?.kind === 'edit') setText('');
    onCancelContext?.();
  };

  return (
    <View>
      {context ? (
        <View style={styles.context}>
          <MaterialCommunityIcons
            color="#CDBDFF"
            name={context.kind === 'edit' ? 'pencil-outline' : 'reply-outline'}
            size={18}
          />
          <View style={styles.contextCopy}>
            <Text style={styles.contextTitle}>
              {context.kind === 'edit'
                ? 'Editing message'
                : `Replying to ${context.author}`}
            </Text>
            <Text numberOfLines={1} style={styles.contextBody}>
              {context.body}
            </Text>
          </View>
          <TouchableOpacity
            accessibilityLabel={
              context.kind === 'edit' ? 'Cancel editing' : 'Cancel reply'
            }
            onPress={cancel}
            style={styles.contextClose}
          >
            <MaterialCommunityIcons color="#CAC3D8" name="close" size={18} />
          </TouchableOpacity>
        </View>
      ) : null}
      <View style={styles.container}>
        <TouchableOpacity
          accessibilityLabel="Add an attachment"
          onPress={onAttach}
          style={styles.add}
        >
          <MaterialCommunityIcons color="#FCF6FF" name="plus" size={23} />
        </TouchableOpacity>
        <View style={styles.inputWrap}>
          <TextInput
            multiline
            maxLength={10000}
            onBlur={() => onTyping?.(false)}
            onChangeText={changeText}
            placeholder="Message..."
            placeholderTextColor="#948EA1"
            selectionColor="#CDBDFF"
            style={styles.input}
            value={text}
          />
          <TouchableOpacity accessibilityLabel="Add emoji" style={styles.emoji}>
            <MaterialCommunityIcons
              color="#CAC3D8"
              name="emoticon-happy-outline"
              size={21}
            />
          </TouchableOpacity>
          {text.trim() ? (
            <TouchableOpacity
              accessibilityLabel={
                context?.kind === 'edit' ? 'Save edit' : 'Send message'
              }
              onPress={send}
              style={styles.send}
            >
              <MaterialCommunityIcons
                color="#FCF6FF"
                name={context?.kind === 'edit' ? 'check' : 'arrow-up'}
                size={20}
              />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              accessibilityLabel="Record voice message"
              style={styles.mic}
            >
              <MaterialCommunityIcons
                color="#CAC3D8"
                name="microphone-outline"
                size={21}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  context: {
    alignItems: 'center',
    backgroundColor: '#141319',
    borderTopColor: '#24232B',
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  contextCopy: { flex: 1, marginHorizontal: 10 },
  contextTitle: { color: '#CDBDFF', fontSize: 12, fontWeight: '800' },
  contextBody: { color: '#CAC3D8', fontSize: 12, marginTop: 2 },
  contextClose: { padding: 4 },
  container: {
    alignItems: 'flex-end',
    backgroundColor: '#08080B',
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingTop: 8,
  },
  add: {
    alignItems: 'center',
    backgroundColor: '#7146EF',
    borderRadius: 18,
    height: 36,
    justifyContent: 'center',
    marginBottom: 5,
    marginRight: 8,
    width: 36,
  },
  inputWrap: {
    alignItems: 'flex-end',
    backgroundColor: '#1C1B1B',
    borderRadius: 22,
    flex: 1,
    flexDirection: 'row',
    minHeight: 44,
    paddingHorizontal: 12,
  },
  input: {
    color: '#FCF6FF',
    flex: 1,
    fontSize: 14,
    maxHeight: 92,
    minHeight: 42,
    paddingBottom: 10,
    paddingTop: 10,
  },
  emoji: { paddingBottom: 11, paddingLeft: 6 },
  mic: { paddingBottom: 11, paddingLeft: 9 },
  send: {
    alignItems: 'center',
    backgroundColor: '#7146EF',
    borderRadius: 15,
    height: 30,
    justifyContent: 'center',
    marginBottom: 7,
    marginLeft: 8,
    width: 30,
  },
});
