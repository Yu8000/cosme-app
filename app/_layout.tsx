import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-reanimated';

import { paperTheme } from '../src/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={paperTheme}>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: paperTheme.colors.primary },
            headerTintColor: '#fff',
            headerTitleStyle: { fontWeight: '600' },
            contentStyle: { backgroundColor: paperTheme.colors.background },
          }}
        >
          <Stack.Screen name="index" options={{ title: 'コスメレコメンド' }} />
          <Stack.Screen name="face" options={{ title: '顔分析' }} />
          <Stack.Screen name="form" options={{ title: 'お好みを教えてください' }} />
          <Stack.Screen name="recommend" options={{ title: 'おすすめコスメ' }} />
        </Stack>
        <StatusBar style="light" />
      </PaperProvider>
    </SafeAreaProvider>
  );
}
