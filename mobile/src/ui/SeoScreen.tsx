import { Text } from 'react-native';
import { formatThb, type SeoPlan } from '../core/offers';
import { Button, Card, ScreenTitle } from './parts';
import { text } from './theme';

type Props = { plans: SeoPlan[]; onPay: (url: string) => void; onQuote: (name: string) => void };

export function SeoScreen({ plans, onPay, onQuote }: Props) {
  return (
    <>
      <ScreenTitle title="รายงาน SEO จากข้อมูลจริง" lede="ใช้ข้อมูล Google Search Console ของคุณ ไม่การันตีอันดับหรือจำนวนคนเข้าเว็บ" />
      {plans.map((plan) => (
        <Card key={plan.id}>
          <Text accessibilityRole="header" style={text.heading}>
            {plan.name}
          </Text>
          <Text style={text.body}>{plan.detail}</Text>
          <Text style={text.price}>
            {formatThb(plan.thb)}
            {plan.monthly ? ' ต่อเดือน' : ' จ่ายครั้งเดียว'}
          </Text>
          <Button label="สอบถามแผนนี้" onPress={() => onQuote(plan.name)} />
          <Button kind="secondary" label="ชำระเงิน" testID={`pay-${plan.id}`} onPress={() => onPay(plan.thbUrl)} />
        </Card>
      ))}
    </>
  );
}
