import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';

import { SplashOverlay } from '@/components/splash-overlay';
import { ThemedText } from '@/components/themed-text';
import { copy } from '@/copy/id';
import { useDatabaseReady } from '@/db/client';
import { colors } from '@/theme';

// The native splash stays up until fonts and database migrations are ready and
// SplashOverlay takes over.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // Keys become the font family names used in `fontFamily` (src/theme).
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  const database = useDatabaseReady();

  if (!fontsLoaded && fontError === null) return null;
  if (!database.ready && database.error === undefined) return null;

  return (
    <>
      <StatusBar style="dark" />
      {database.error ? (
        <View style={styles.failure}>
          <ThemedText type="heading" weight="bold">
            {copy.common.databaseError}
          </ThemedText>
          <ThemedText type="caption" tone="secondary">
            {database.error.message}
          </ThemedText>
        </View>
      ) : (
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
          }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="catat" options={{ presentation: 'modal' }} />
          <Stack.Screen name="akun/form" options={{ presentation: 'modal' }} />
          <Stack.Screen name="akun/rekonsiliasi" options={{ presentation: 'modal' }} />
          <Stack.Screen name="akun/kurs" options={{ presentation: 'modal' }} />
        </Stack>
      )}
      <SplashOverlay />
    </>
  );
}

const styles = StyleSheet.create({
  failure: {
    flex: 1,
    gap: 8,
    padding: 24,
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
