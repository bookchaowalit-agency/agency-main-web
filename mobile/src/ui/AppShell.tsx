import { type ComponentRef, useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  BackHandler,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { type LoadedOffers, loadOffers, type Storage } from '../core/feed';
import { bundledOffers } from '../core/offers';
import { ContactScreen } from './ContactScreen';
import { OfferDetail } from './OfferDetail';
import { PackagesScreen } from './PackagesScreen';
import { QuoteScreen } from './QuoteScreen';
import { SeoScreen } from './SeoScreen';
import { color, text } from './theme';

const tabs = [
  { id: 'packages', label: 'แพ็กเกจ' },
  { id: 'seo', label: 'SEO' },
  { id: 'quote', label: 'ขอราคา' },
  { id: 'contact', label: 'ติดต่อ' },
] as const;
type Tab = (typeof tabs)[number]['id'];

const OTHER_SERVICE = 'ยังไม่แน่ใจ';

type Props = { storage: Storage; testBuild: boolean; load?: (storage: Storage) => Promise<LoadedOffers> };

export function AppShell({ storage, testBuild, load = loadOffers }: Props) {
  const [loaded, setLoaded] = useState<LoadedOffers>({ offers: bundledOffers, source: 'bundled' });
  const [refreshing, setRefreshing] = useState(false);
  const [checked, setChecked] = useState(false);
  const [tab, setTab] = useState<Tab>('packages');
  const [openId, setOpenId] = useState<string | null>(null);
  const [service, setService] = useState(OTHER_SERVICE);
  const [business, setBusiness] = useState('');
  const [need, setNeed] = useState('');
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  const update = useCallback(async () => {
    setLoaded(await load(storage));
    setChecked(true);
    setRefreshing(false);
  }, [load, storage]);

  useEffect(() => {
    update();
  }, [update]);

  const go = useCallback((next: Tab, offerId: string | null = null) => {
    setTab(next);
    setOpenId(offerId);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, []);

  useEffect(() => {
    const handler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (tab === 'packages' && !openId) return false;
      go('packages');
      return true;
    });
    return () => handler.remove();
  }, [go, openId, tab]);

  const openLink = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('เปิดไม่ได้', 'ไม่พบแอปที่เปิดลิงก์นี้ได้บนเครื่อง');
    }
  };

  const pay = (url: string) => {
    if (testBuild) {
      Alert.alert('โหมดทดสอบ', 'แอปทดสอบปิดการจ่ายเงินไว้ จึงไม่เปิดหน้าชำระเงินจริง');
      return;
    }
    openLink(url);
  };

  const askFor = (name: string) => {
    setService(name);
    go('quote');
  };

  const { build, seo } = loaded.offers;
  const open = build.find((offer) => offer.id === openId);
  const services = [...build.map((offer) => offer.thaiName), ...seo.map((plan) => `SEO: ${plan.name}`), OTHER_SERVICE];
  const showsPrices = tab === 'packages' || tab === 'seo';

  return (
    <SafeAreaView style={styles.root}>
      {testBuild && (
        <View style={styles.testBar}>
          <Text style={styles.testText}>แอปทดสอบ ปิดการจ่ายเงินจริง</Text>
        </View>
      )}
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={scroll}
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                update();
              }}
            />
          }
        >
          {checked && loaded.source !== 'live' && showsPrices && (
            <Text accessibilityLiveRegion="polite" style={text.muted}>
              เชื่อมต่อไม่ได้ กำลังแสดงราคาที่บันทึกไว้ ดึงลงเพื่อลองใหม่
            </Text>
          )}
          {tab === 'packages' && !open && <PackagesScreen offers={build} onOpen={(id) => go('packages', id)} />}
          {tab === 'packages' && open && (
            <OfferDetail offer={open} onBack={() => go('packages')} onPay={pay} onQuote={() => askFor(open.thaiName)} />
          )}
          {tab === 'seo' && <SeoScreen plans={seo} onPay={pay} onQuote={(name) => askFor(`SEO: ${name}`)} />}
          {tab === 'quote' && (
            <QuoteScreen
              services={services}
              value={{ service, business, need }}
              testBuild={testBuild}
              onService={setService}
              onBusiness={setBusiness}
              onNeed={setNeed}
              onSend={openLink}
            />
          )}
          {tab === 'contact' && <ContactScreen onLink={openLink} />}
        </ScrollView>
      </KeyboardAvoidingView>
      <View accessibilityRole="tablist" style={styles.tabs}>
        {tabs.map(({ id, label }) => {
          const selected = id === tab;
          return (
            <Pressable
              key={id}
              testID={`tab-${id}`}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected }}
              onPress={() => go(id)}
              style={styles.tab}
            >
              <View style={[styles.tabMark, selected && styles.tabMarkOn]} />
              <Text style={[styles.tabText, selected && styles.tabTextOn]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.bg },
  flex: { flex: 1 },
  content: { padding: 20, gap: 16, width: '100%', maxWidth: 680, alignSelf: 'center' },
  testBar: { backgroundColor: color.test, paddingVertical: 4, paddingHorizontal: 20 },
  testText: { color: color.testFg, fontSize: 13, lineHeight: 21, textAlign: 'center' },
  tabs: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: color.border,
    backgroundColor: color.surface,
  },
  tab: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 4 },
  tabMark: { width: 24, height: 3, borderRadius: 2, backgroundColor: 'transparent' },
  tabMarkOn: { backgroundColor: color.fg },
  tabText: { fontSize: 14, lineHeight: 23, color: color.muted },
  tabTextOn: { color: color.fg, fontWeight: '700' },
});
