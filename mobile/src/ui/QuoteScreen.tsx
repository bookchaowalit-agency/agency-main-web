import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { type QuoteRequest, quoteMailto } from '../core/contact';
import { Button, ScreenTitle } from './parts';
import { color, text } from './theme';

type Props = {
  services: string[];
  value: QuoteRequest;
  testBuild: boolean;
  onService: (value: string) => void;
  onBusiness: (value: string) => void;
  onNeed: (value: string) => void;
  onSend: (url: string) => void;
};

export function QuoteScreen({ services, value, testBuild, onService, onBusiness, onNeed, onSend }: Props) {
  const [tried, setTried] = useState(false);
  const missing = !value.need.trim();

  const send = () => {
    setTried(true);
    if (!missing) onSend(quoteMailto(value, testBuild));
  };

  return (
    <>
      <ScreenTitle title="ขอใบเสนอราคา" lede="แอปจะเปิดอีเมลที่เขียนไว้ให้ คุณตรวจแล้วกดส่งเอง" />
      <Text style={text.label}>บริการที่สนใจ</Text>
      <View accessibilityRole="radiogroup" style={styles.choices}>
        {services.map((service) => {
          const checked = service === value.service;
          return (
            <Pressable
              key={service}
              accessibilityRole="radio"
              accessibilityState={{ checked }}
              onPress={() => onService(service)}
              style={[styles.choice, checked && styles.choiceOn]}
            >
              <Text style={[text.body, checked && styles.choiceTextOn]}>{service}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={text.label}>ธุรกิจของคุณ (ไม่บังคับ)</Text>
      <TextInput
        testID="business"
        accessibilityLabel="ธุรกิจของคุณ ไม่บังคับ"
        value={value.business}
        onChangeText={onBusiness}
        maxLength={120}
        style={styles.input}
      />
      <Text style={text.label}>งานที่อยากให้ช่วย</Text>
      <TextInput
        testID="need"
        accessibilityLabel="งานที่อยากให้ช่วย"
        value={value.need}
        onChangeText={onNeed}
        maxLength={1000}
        multiline
        style={[styles.input, styles.tall]}
      />
      {tried && missing && (
        <Text accessibilityRole="alert" style={styles.error}>
          เล่างานที่อยากให้ช่วยสักนิด แล้วกดอีกครั้ง
        </Text>
      )}
      <Button label="เปิดอีเมลขอราคา" testID="send" onPress={send} />
    </>
  );
}

const styles = StyleSheet.create({
  choices: { gap: 8 },
  choice: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: color.border,
    backgroundColor: color.surface,
  },
  choiceOn: { backgroundColor: color.fg, borderColor: color.fg },
  choiceTextOn: { color: color.surface },
  input: {
    minHeight: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: color.inputBorder,
    backgroundColor: color.surface,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    color: color.fg,
  },
  tall: { minHeight: 130, textAlignVertical: 'top' },
  error: { fontSize: 15, lineHeight: 25, color: color.error },
});
