import { StyleSheet } from 'react-native';

// Values from the site's DESIGN.md.
export const color = {
  bg: '#f5f5f7',
  surface: '#ffffff',
  fg: '#1d1d1f',
  muted: '#636366',
  border: '#d2d2d7',
  inputBorder: '#86868b',
  error: '#b3261e',
  test: '#fff1d6',
  testFg: '#5c3b00',
};

// Thai needs tall lines: at least 1.6 for body text and 1.3 for headings, or upper vowels get clipped.
export const text = StyleSheet.create({
  title: { fontSize: 30, lineHeight: 42, fontWeight: '700', color: color.fg },
  heading: { fontSize: 20, lineHeight: 30, fontWeight: '700', color: color.fg },
  price: { fontSize: 24, lineHeight: 34, fontWeight: '700', color: color.fg },
  body: { fontSize: 16, lineHeight: 27, color: color.fg },
  muted: { fontSize: 14, lineHeight: 23, color: color.muted },
  label: { fontSize: 15, lineHeight: 24, fontWeight: '600', color: color.fg },
});
