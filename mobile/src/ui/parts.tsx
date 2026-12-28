import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { color, text } from './theme';

type ButtonProps = { label: string; onPress: () => void; kind?: 'primary' | 'secondary'; testID?: string };

export function Button({ label, onPress, kind = 'primary', testID }: ButtonProps) {
  const primary = kind === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [styles.button, primary ? styles.primary : styles.secondary, pressed && styles.pressed]}
    >
      <Text style={[styles.buttonText, { color: primary ? color.surface : color.fg }]}>{label}</Text>
    </Pressable>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

export function ScreenTitle({ title, lede }: { title: string; lede: string }) {
  return (
    <View style={styles.titleBlock}>
      <Text accessibilityRole="header" style={text.title}>
        {title}
      </Text>
      <Text style={[text.body, { color: color.muted }]}>{lede}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    borderRadius: 25,
    paddingHorizontal: 22,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: color.fg },
  secondary: { borderWidth: 1, borderColor: color.border, backgroundColor: color.surface },
  pressed: { opacity: 0.7 },
  buttonText: { fontSize: 16, lineHeight: 26, fontWeight: '600', textAlign: 'center' },
  card: { backgroundColor: color.surface, borderRadius: 20, padding: 20, gap: 8 },
  titleBlock: { gap: 6, paddingBottom: 8 },
});
