import { Text } from 'react-native';
import { type BuildOffer, formatThb } from '../core/offers';
import { Button, Card, ScreenTitle } from './parts';
import { text } from './theme';

export function PackagesScreen({ offers, onOpen }: { offers: BuildOffer[]; onOpen: (id: string) => void }) {
  return (
    <>
      <ScreenTitle title="ให้ระบบทำงานแทนทีมคุณ" lede="ราคาเริ่มต้นจริง ราคาสุดท้ายอยู่ในใบเสนอราคาก่อนเริ่มงานเสมอ" />
      {offers.map((offer) => (
        <Card key={offer.id}>
          <Text accessibilityRole="header" style={text.heading}>
            {offer.thaiName}
          </Text>
          <Text style={text.body}>{offer.summary}</Text>
          <Text style={text.price}>เริ่มต้น {formatThb(offer.fromThb)}</Text>
          <Button kind="secondary" label="ดูรายละเอียด" testID={`open-${offer.id}`} onPress={() => onOpen(offer.id)} />
        </Card>
      ))}
    </>
  );
}
