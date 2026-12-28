import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Alert, Linking } from 'react-native';
import type { LoadedOffers } from '../../core/feed';
import { bundledOffers } from '../../core/offers';
import { AppShell } from '../AppShell';

const storage = { getItem: async () => null, setItem: async () => undefined };
const show = async (testBuild: boolean, source: LoadedOffers['source'] = 'live') => {
  const load = async () => ({ offers: bundledOffers, source });
  await render(<AppShell storage={storage} testBuild={testBuild} load={load} />);
  await screen.findByText('ให้ระบบทำงานแทนทีมคุณ');
};
const first = bundledOffers.build[0];

let openURL: jest.SpyInstance;
let alert: jest.SpyInstance;
beforeEach(() => {
  jest.clearAllMocks();
  openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
});
afterEach(() => jest.restoreAllMocks());

test('a test build never opens a payment page', async () => {
  await show(true);
  await fireEvent.press(screen.getByTestId(`open-${first.id}`));
  await fireEvent.press(screen.getByTestId('pay'));
  await fireEvent.press(screen.getByTestId('tab-seo'));
  await fireEvent.press(screen.getByTestId(`pay-${bundledOffers.seo[0].id}`));
  expect(alert).toHaveBeenCalledTimes(2);
  expect(openURL).not.toHaveBeenCalled();
});

test('a release build opens the payment link of that package', async () => {
  await show(false);
  await fireEvent.press(screen.getByTestId(`open-${first.id}`));
  await fireEvent.press(screen.getByTestId('pay'));
  expect(openURL).toHaveBeenCalledWith(first.depositUrl);
});

test('asking for a quote keeps the chosen package', async () => {
  await show(true);
  await fireEvent.press(screen.getByTestId(`open-${first.id}`));
  await fireEvent.press(screen.getByTestId('quote-this'));
  await fireEvent.press(screen.getByTestId('send'));
  expect(decodeURIComponent(openURL.mock.calls[0][0])).toContain(`ขอใบเสนอราคา: ${first.thaiName}`);
});

test('a slow first answer does not replace a newer one', async () => {
  const answers: ((source: LoadedOffers['source']) => void)[] = [];
  const load = () =>
    new Promise<LoadedOffers>((resolve) => {
      answers.push((source) => resolve({ offers: bundledOffers, source }));
    });
  await render(<AppShell storage={storage} testBuild load={load} />);
  expect(screen.getByText('กำลังตรวจราคาล่าสุด')).toBeTruthy();
  await act(async () => screen.getByTestId('scroll').props.refreshControl.props.onRefresh());
  await act(async () => answers[1]('live'));
  await act(async () => answers[0]('saved'));
  expect(screen.queryByText(/กำลังแสดงราคาที่บันทึกไว้/)).toBeNull();
});

test('says so when the prices are not live', async () => {
  await show(true, 'saved');
  expect(await screen.findByText(/กำลังแสดงราคาที่บันทึกไว้/)).toBeTruthy();
});
