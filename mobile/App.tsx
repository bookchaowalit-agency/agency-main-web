import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppShell } from './src/ui/AppShell';

// Anything but an explicit `false` counts as a test build, so payment can never be on by accident.
const testBuild = Constants.expoConfig?.extra?.testBuild !== false;

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AppShell storage={AsyncStorage} testBuild={testBuild} />
    </SafeAreaProvider>
  );
}
