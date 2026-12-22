import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const DEFAULT_REACTIONS = ['❤️', '🔥', '😂', '👍', '🙏', '👀'];

type Props = {
  onSelectReaction: (emoji: string) => void;
};

export const ReactionPicker = ({ onSelectReaction }: Props) => {
  return (
    <View style={styles.container}>
      {DEFAULT_REACTIONS.map(emoji => (
        <TouchableOpacity
          key={emoji}
          style={styles.reactionBtn}
          onPress={() => onSelectReaction(emoji)}
        >
          <Text style={styles.emojiText}>{emoji}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#1c1c1e',
    borderRadius: 32,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 24,
  },
  reactionBtn: {
    padding: 8,
  },
  emojiText: {
    fontSize: 28,
  },
});
