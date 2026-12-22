import React, { useSyncExternalStore } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export type RaveXAlertButton = {
  text?: string;
  onPress?: (value?: string) => void;
  style?: 'default' | 'cancel' | 'destructive';
  isPreferred?: boolean;
};

export type RaveXAlertOptions = {
  cancelable?: boolean;
  onDismiss?: () => void;
  appearance?: 'default' | 'danger';
};

type AlertRequest = {
  id: number;
  title: string;
  message?: string;
  buttons: RaveXAlertButton[];
  options?: RaveXAlertOptions;
};

let nextId = 0;
let requests: AlertRequest[] = [];
const listeners = new Set<() => void>();

const emit = () => listeners.forEach(listener => listener());

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = () => requests;

export const RaveXAlert = {
  alert(
    title: string,
    message?: string,
    buttons?: RaveXAlertButton[],
    options?: RaveXAlertOptions,
  ) {
    requests = [
      ...requests,
      {
        id: nextId++,
        title,
        message,
        buttons: buttons?.length ? buttons : [{ text: 'OK', style: 'default' }],
        options,
      },
    ];
    emit();
  },
};

function dismiss(id: number, button?: RaveXAlertButton) {
  const current = requests[0];
  if (!current || current.id !== id) return;
  requests = requests.slice(1);
  emit();
  button?.onPress?.();
  current.options?.onDismiss?.();
}

export function RaveXAlertHost() {
  const queue = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const alert = queue[0];
  if (!alert) return null;
  const danger = alert.options?.appearance === 'danger';

  return (
    <Modal
      animationType="fade"
      onRequestClose={() => {
        if (alert.options?.cancelable) dismiss(alert.id);
      }}
      statusBarTranslucent
      transparent
      visible
    >
      <View style={styles.overlay}>
        {alert.options?.cancelable ? (
          <Pressable
            accessibilityLabel="Dismiss alert"
            onPress={() => dismiss(alert.id)}
            style={StyleSheet.absoluteFill}
          />
        ) : null}
        <View
          accessibilityViewIsModal
          style={[styles.dialog, danger && styles.dangerDialog]}
        >
          <View style={[styles.iconBadge, danger && styles.dangerIconBadge]}>
            <Icon
              name={danger ? 'alert' : 'lightning-bolt'}
              size={23}
              color={danger ? '#d9163d' : '#cdbdff'}
            />
          </View>
          <Text
            accessibilityRole="header"
            style={[styles.title, danger && styles.dangerTitle]}
          >
            {alert.title}
          </Text>
          {alert.message ? (
            <ScrollView
              bounces={false}
              style={styles.messageScroll}
              contentContainerStyle={styles.messageContent}
            >
              <Text style={[styles.message, danger && styles.dangerMessage]}>
                {alert.message}
              </Text>
            </ScrollView>
          ) : null}
          <View style={styles.actions}>
            {alert.buttons.map((button, index) => {
              const variant = button.style ?? 'default';
              return (
                <Pressable
                  accessibilityRole="button"
                  key={`${alert.id}-${index}`}
                  onPress={() => dismiss(alert.id, button)}
                  style={[
                    styles.button,
                    variant === 'cancel' && styles.cancelButton,
                    variant === 'destructive' && styles.destructiveButton,
                    danger && variant === 'cancel' && styles.dangerCancelButton,
                    danger &&
                      variant === 'destructive' &&
                      styles.dangerDestructiveButton,
                  ]}
                >
                  <Text
                    style={[
                      styles.buttonText,
                      variant === 'cancel' && styles.cancelText,
                      variant === 'destructive' && styles.destructiveText,
                      danger && variant === 'cancel' && styles.dangerCancelText,
                      danger &&
                        variant === 'destructive' &&
                        styles.dangerDestructiveText,
                    ]}
                  >
                    {button.text ?? 'OK'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(2, 5, 13, 0.76)',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  dialog: {
    backgroundColor: '#101725',
    borderColor: '#29364d',
    borderRadius: 24,
    borderWidth: 1,
    maxHeight: '82%',
    maxWidth: 440,
    padding: 22,
    width: '100%',
  },
  dangerDialog: {
    backgroundColor: '#fff',
    borderColor: '#fff',
    borderRadius: 22,
    padding: 24,
  },
  iconBadge: {
    alignItems: 'center',
    backgroundColor: 'rgba(139, 71, 224, 0.18)',
    borderColor: 'rgba(203, 165, 255, 0.3)',
    borderRadius: 17,
    borderWidth: 1,
    height: 46,
    justifyContent: 'center',
    marginBottom: 15,
    width: 46,
  },
  dangerIconBadge: {
    backgroundColor: '#fbe1e7',
    borderColor: '#fbe1e7',
    borderRadius: 15,
  },
  title: { color: '#f5f2fa', fontSize: 20, fontWeight: '700' },
  dangerTitle: { color: '#202938', fontSize: 21 },
  messageScroll: { flexGrow: 0, marginTop: 7, maxHeight: 220 },
  messageContent: { paddingBottom: 18 },
  message: { color: '#aab5c8', fontSize: 14, lineHeight: 20 },
  dangerMessage: { color: '#667085', fontSize: 15, lineHeight: 23 },
  actions: { gap: 9, marginTop: 3 },
  button: {
    alignItems: 'center',
    backgroundColor: '#8139d1',
    borderColor: '#a763ee',
    borderRadius: 14,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  cancelButton: { backgroundColor: '#151e2d', borderColor: '#2b394e' },
  dangerCancelButton: { backgroundColor: '#fff', borderColor: '#fff' },
  destructiveButton: {
    backgroundColor: 'rgba(196, 55, 79, 0.14)',
    borderColor: 'rgba(248, 102, 125, 0.42)',
  },
  dangerDestructiveButton: {
    backgroundColor: '#d9163d',
    borderColor: '#d9163d',
    borderRadius: 9,
  },
  buttonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  cancelText: { color: '#bcc6d7', fontWeight: '600' },
  dangerCancelText: { color: '#202938', fontWeight: '700' },
  destructiveText: { color: '#ff8296' },
  dangerDestructiveText: { color: '#fff', fontWeight: '700' },
});
