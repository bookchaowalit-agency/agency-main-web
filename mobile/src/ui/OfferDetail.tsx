import { Text } from 'react-native';
import { type BuildOffer, formatThb } from '../core/offers';
import { Button, Card, ScreenTitle } from './parts';
import { text } from './theme';

type Props = { offer: BuildOffer; onBack: () => void; onPay: (url: string) => void; onQuote: () => void };

export function OfferDetail({ offer, onBack, onPay, onQuote }: Props) {
  const deposit = `ชำระมัดจำ ${formatThb(offer.depositThb)}`;
  return (
    <>
      <Button kind="secondary" label="กลับไปดูแพ็กเกจทั้งหมด" testID="back" onPress={onBack} />
      <ScreenTitle title={offer.thaiName} lede={offer.summary} />
      <Card>
        <Text style={text.price}>เริ่มต้น {formatThb(offer.fromThb)}</Text>
        <Text style={text.body}>สูงสุดราว {formatThb(offer.toThb)} ตามขอบเขตงาน</Text>
        <Text style={text.muted}>หลังส่งมอบ เลือกให้ดูแลระบบต่อได้ {formatThb(offer.maintenanceThb)} ต่อเดือน ไม่บังคับ</Text>
      </Card>
      <Button label="ขอใบเสนอราคา" testID="quote-this" onPress={onQuote} />
      <Button kind="secondary" label={deposit} testID="pay" onPress={() => onPay(offer.depositUrl)} />
      <Text style={text.muted}>ชำระมัดจำเมื่อตกลงใบเสนอราคาแล้วเท่านั้น</Text>
    </>
  );
}
