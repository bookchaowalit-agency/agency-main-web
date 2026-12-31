import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LINE_OA_URL, quoteMailto } from '../core/contact';
import { Button, ScreenTitle } from './parts';
import { color, text } from './theme';

type Props = {
  services: string[];
  service: string;
  testBuild: boolean;
  onService: (value: string) => void;
  onLink: (url: string) => void;
};

/** Picks a service and hands over to mail or LINE. No text is typed here: the repository allows no inquiry form of its own. */
export function QuoteScreen({ services, service, testBuild, onService, onLink }: Props) {
  return (
    <>
      <ScreenTitle title="ขอใบเสนอราคา" lede="เลือกบริการ แล้วเล่างานของคุณทางอีเมลหรือ LINE" />
      <Text style={text.label}>บริการที่สนใจ</Text>
      <View accessibilityRole="radiogroup" style={styles.choices}>
        {services.map((name) => {
          const checked = name === service;
          return (
            <Pressable
              key={name}
              accessibilityRole="radio"
              accessibilityState={{ checked }}
              onPress={() => onService(name)}
              style={[styles.choice, checked && styles.choiceOn]}
            >
              <Text style={[text.body, checked && styles.choiceTextOn]}>{name}</Text>
            </Pressable>
          );
        })}
      </View>
      <Button label="ขอราคาทางอีเมล" testID="send" onPress={() => onLink(quoteMailto(service, testBuild))} />
      <Button kind="secondary" label="คุยทาง LINE" onPress={() => onLink(LINE_OA_URL)} />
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
});
