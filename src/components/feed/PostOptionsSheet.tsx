import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

type Props = {
  visible: boolean;
  mode: 'report' | 'delete';
  onDismiss: () => void;
  onReport: () => void;
  onDelete: () => void;
};

export const PostOptionsSheet = ({
  visible,
  mode,
  onDismiss,
  onReport,
  onDelete,
}: Props) => {
  const label = mode === 'delete' ? 'Delete Post' : 'Report';
  const action = mode === 'delete' ? onDelete : onReport;

  return (
    <Modal
      animationType="slide"
      onRequestClose={onDismiss}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityLabel="Close post options"
          onPress={onDismiss}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Pressable
            accessibilityLabel={label}
            accessibilityRole="button"
            onPress={() => {
              onDismiss();
              action();
            }}
            style={styles.reportOption}
          >
            <Icon
              color="#ff6b8a"
              name={
                mode === 'delete' ? 'delete-outline' : 'alert-circle-outline'
              }
              size={23}
            />
            <Text style={styles.reportText}>{label}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#191a1e',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingBottom: 28,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  handle: {
    alignSelf: 'center',
    backgroundColor: '#85868f',
    borderRadius: 2,
    height: 4,
    marginBottom: 20,
    width: 42,
  },
  reportOption: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 14,
    minHeight: 64,
  },
  reportText: { color: '#ff6b8a', fontSize: 17, fontWeight: '600' },
});
