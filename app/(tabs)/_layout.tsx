import { Platform, Pressable } from 'react-native';
import { Tabs, router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Feather } from '@expo/vector-icons';
import { TabView } from '@expo/ui/swift-ui';
import { tabViewStyle } from '@expo/ui/swift-ui/modifiers';
import { colors } from '../../src/theme';

const TAB_ROUTES = [
  { name: 'index', label: 'Home', systemImage: 'house' },
  { name: 'history', label: 'History', systemImage: 'clock' },
  { name: 'budgets', label: 'Budgets', systemImage: 'chart.pie' },
  { name: 'settings', label: 'Settings', systemImage: 'gearshape' },
] as const;

function HeaderPlusButton() {
  return (
    <Pressable
      onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push('/add-expense'); }}
      hitSlop={8}
    >
      <Feather name="plus" size={24} color={colors.brand} />
    </Pressable>
  );
}

function RoutingShell() {
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerRight: () => <HeaderPlusButton />,
        tabBarStyle: { display: 'none' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="history" options={{ title: 'History' }} />
      <Tabs.Screen name="budgets" options={{ title: 'Budgets' }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
    </Tabs>
  );
}

export default function TabsLayout() {
  if (Platform.OS !== 'ios') {
    return (
      <Tabs
        screenOptions={{
          headerShown: true,
          headerRight: () => <HeaderPlusButton />,
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Home' }} />
        <Tabs.Screen name="history" options={{ title: 'History' }} />
        <Tabs.Screen name="budgets" options={{ title: 'Budgets' }} />
        <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
      </Tabs>
    );
  }

  return (
    <TabView
      modifiers={[tabViewStyle({ type: 'automatic' })]}
      onSelectionChange={(tabName) => {
        router.push(tabName === 'index' ? '/' : `/${tabName}` as never);
      }}
    >
      {TAB_ROUTES.map((tab) => (
        <TabView.Tab
          key={tab.name}
          value={tab.name}
          label={tab.label}
          systemImage={tab.systemImage}
        >
          <RoutingShell />
        </TabView.Tab>
      ))}
    </TabView>
  );
}
