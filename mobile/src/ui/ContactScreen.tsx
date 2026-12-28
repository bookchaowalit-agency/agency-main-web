import { Text } from 'react-native';
import { CONTACT_EMAIL, LINE_OA_URL, PRIVACY_URL, TERMS_URL } from '../core/contact';
import { Button, Card, ScreenTitle } from './parts';
import { text } from './theme';

export function ContactScreen({ onLink }: { onLink: (url: string) => void }) {
  return (
    <>
      <ScreenTitle title="คุยกันก่อนได้" lede="นัดคุยฟรี 20 นาที ยังไม่ต้องจ่ายอะไร" />
      <Button label="นัดคุยทาง LINE" testID="line" onPress={() => onLink(LINE_OA_URL)} />
      <Button kind="secondary" label="ส่งอีเมล" onPress={() => onLink(`mailto:${CONTACT_EMAIL}`)} />
      <Card>
        <Text style={text.body}>แอปนี้ไม่มีบัญชีผู้ใช้ และไม่เก็บข้อมูลส่วนตัวของคุณ</Text>
        <Button kind="secondary" label="เงื่อนไขและการคืนเงิน" onPress={() => onLink(TERMS_URL)} />
        <Button kind="secondary" label="ความเป็นส่วนตัว" onPress={() => onLink(PRIVACY_URL)} />
      </Card>
    </>
  );
}
