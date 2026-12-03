import { useState } from 'react';
import { Platform, Pressable } from 'react-native';
import { Tabs, router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Feather } from '@expo/vector-icons';
import { TabView } from '@expo/ui/swift-ui';
import { tabViewStyle } from '@expo/ui/swift-ui/modifiers';
import { colors } from '../../src/theme';

const TAB_ROUTES = [
  { name: 'index', label: 'Home', systemImage: 'house', activeSystemImage: 'house.fill' },
  { name: 'history', label: 'History', systemImage: 'clock', activeSystemImage: 'clock.fill' },
  { name: 'budgets', label: 'Budgets', systemImage: 'chart.pie', activeSystemImage: 'chart.pie.fill' },
  { name: 'settings', label: 'Settings', systemImage: 'gearshape', activeSystemImage: 'gearshape.fill' },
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

const TAB_SCREEN_OPTIONS = { headerShown: true, headerRight: () => <HeaderPlusButton /> } as const;

function TabScreens() {
  return (
    <>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="history" options={{ title: 'History' }} />
      <Tabs.Screen name="budgets" options={{ title: 'Budgets' }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
    </>
  );
}

function RoutingShell() {
  return (
    <Tabs screenOptions={{ ...TAB_SCREEN_OPTIONS, tabBarStyle: { display: 'none' } }}>
      <TabScreens />
    </Tabs>
  );
}

export default function TabsLayout() {
  const [selectedTab, setSelectedTab] = useState<string>('index');

  if (Platform.OS !== 'ios') {
    return (
      <Tabs screenOptions={TAB_SCREEN_OPTIONS}>
        <TabScreens />
      </Tabs>
    );
  }

  return (
    <TabView
      modifiers={[tabViewStyle({ type: 'automatic' })]}
      onSelectionChange={(tabName) => {
        setSelectedTab(tabName);
        router.push(tabName === 'index' ? '/' : `/${tabName}` as never);
      }}
    >
      {TAB_ROUTES.map((tab) => (
        <TabView.Tab
          key={tab.name}
          value={tab.name}
          label={tab.label}
          systemImage={selectedTab === tab.name ? tab.activeSystemImage : tab.systemImage}
        >
          <RoutingShell />
        </TabView.Tab>
      ))}
    </TabView>
  );
}