import { useState } from 'react';
import { Platform, Pressable } from 'react-native';
import { Tabs, router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Feather } from '@expo/vector-icons';
import { SymbolView } from 'expo-symbols';
import { TabBar } from '../../src/components/TabBar';
import { colors } from '../../src/theme';

function HeaderPlusButton() {
  const [pressed, setPressed] = useState(false);

  return (
    <Pressable
      onPress={() => {
        setPressed(prevPressed => !prevPressed);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        router.push('/add-expense');
      }}
      hitSlop={8}
    >
      {Platform.OS === 'ios' ? (
        <SymbolView
          key={String(pressed)}
          name="plus"
          tintColor={colors.brand}
          size={24}
          animationSpec={{ effect: { type: 'bounce' } }}
        />
      ) : (
        <Feather name="plus" size={24} color={colors.brand} />
      )}
    </Pressable>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerRight: () => <HeaderPlusButton />,
      }}
      tabBar={props => <TabBar {...props} />}
    >
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="history" options={{ title: 'History' }} />
      <Tabs.Screen name="budgets" options={{ title: 'Budgets' }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
    </Tabs>
  );
}
