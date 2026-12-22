import React from 'react';
import { StyleSheet, View } from 'react-native';

type Props = { count?: number; compact?: boolean };

export const MessageThreadSkeleton = ({
  count = 6,
  compact = false,
}: Props) => (
  <View
    accessibilityLabel="Loading messages"
    accessibilityRole="progressbar"
    style={[styles.list, compact && styles.compactList]}
  >
    {Array.from({ length: count }, (_, index) => {
      const outgoing = index % 3 === 1;
      return (
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          key={index}
          style={[styles.row, outgoing && styles.outgoingRow]}
        >
          <View
            style={[
              styles.bubble,
              outgoing ? styles.outgoing : styles.incoming,
              compact && styles.compactBubble,
              index % 2 === 0 && styles.tallBubble,
            ]}
          >
            <View style={[styles.line, styles.linePrimary]} />
            {index % 2 === 0 ? (
              <View style={[styles.line, styles.lineSecondary]} />
            ) : null}
          </View>
        </View>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  list: { flex: 1, justifyContent: 'flex-end', padding: 16 },
  compactList: { flex: 0, padding: 8 },
  row: { alignItems: 'flex-start', marginVertical: 5 },
  outgoingRow: { alignItems: 'flex-end' },
  bubble: {
    borderRadius: 18,
    gap: 8,
    maxWidth: '76%',
    minWidth: '44%',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  incoming: {
    backgroundColor: 'rgba(205,189,255,0.12)',
    borderBottomLeftRadius: 5,
  },
  outgoing: {
    backgroundColor: 'rgba(123,77,255,0.2)',
    borderBottomRightRadius: 5,
  },
  compactBubble: { paddingVertical: 9 },
  tallBubble: { minHeight: 54 },
  line: {
    backgroundColor: 'rgba(205,189,255,0.2)',
    borderRadius: 4,
    height: 8,
  },
  linePrimary: { width: '82%' },
  lineSecondary: { opacity: 0.7, width: '56%' },
});
