import React, { useRef } from 'react';
import { View, Text, Pressable, Animated, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Feather } from '@expo/vector-icons';
import { SymbolView } from 'expo-symbols';
import type { SFSymbol } from 'sf-symbols-typescript';
import { type BottomTabBarProps, type BottomTabViewRoute } from 'expo-router/build/layouts/Tabs';
import { useThemeColors, typography } from '../theme';
import { createStyles } from './TabBar.styles';

const TAB_ROUTES: Array<{
  name: string;
  label: string;
  icon: React.ComponentProps<typeof Feather>['name'];
  sfSymbol: SFSymbol;
  sfSymbolActive: SFSymbol;
}> = [
  { name: 'index', label: 'Home', icon: 'home', sfSymbol: 'house', sfSymbolActive: 'house.fill' },
  { name: 'history', label: 'History', icon: 'clock', sfSymbol: 'clock', sfSymbolActive: 'clock.fill' },
  { name: 'budgets', label: 'Budgets', icon: 'pie-chart', sfSymbol: 'chart.pie', sfSymbolActive: 'chart.pie.fill' },
  { name: 'settings', label: 'Settings', icon: 'settings', sfSymbol: 'gearshape', sfSymbolActive: 'gearshape.fill' },
];

function TabItem({
  label,
  icon,
  sfSymbol,
  sfSymbolActive,
  isActive,
  onPress,
}: {
  label: string;
  icon: React.ComponentProps<typeof Feather>['name'];
  sfSymbol: SFSymbol;
  sfSymbolActive: SFSymbol;
  isActive: boolean;
  onPress: () => void;
}) {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const scale = useRef(new Animated.Value(1)).current;
  const iconColor = isActive ? colors.brand : colors.gray2;

  function handlePressIn() {
    Animated.timing(scale, { toValue: 0.9, duration: 100, useNativeDriver: true }).start();
  }

  function handlePressOut() {
    Animated.timing(scale, { toValue: 1, duration: 100, useNativeDriver: true }).start();
  }

  return (
    <Pressable
      style={styles.tabItem}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: isActive }}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        {Platform.OS === 'ios' ? (
          <SymbolView
            key={isActive ? `${sfSymbolActive}-active` : sfSymbol}
            name={isActive ? sfSymbolActive : sfSymbol}
            tintColor={iconColor}
            size={24}
            animationSpec={isActive ? { effect: { type: 'bounce' } } : undefined}
          />
        ) : (
          <Feather name={icon} size={24} color={iconColor} />
        )}
      </Animated.View>
      <Text
        style={[typography.tabLabel, isActive ? styles.tabLabelActive : styles.tabLabel]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const colors = useThemeColors();
  const styles = createStyles(colors);

  function isRouteActive(routeName: string) {
    return state.routes[state.index].name === routeName;
  }

  function handleTabPress(routeName: string) {
    const targetRoute = state.routes.find((route: BottomTabViewRoute) => route.name === routeName);
    if (!targetRoute) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigateToTab(targetRoute.key);
  }

  return (
    <View style={styles.container}>
      <BlurView intensity={20} tint="light" style={styles.blurFill} />
      {TAB_ROUTES.map(tab => (
        <TabItem
          key={tab.name}
          label={tab.label}
          icon={tab.icon}
          sfSymbol={tab.sfSymbol}
          sfSymbolActive={tab.sfSymbolActive}
          isActive={isRouteActive(tab.name)}
          onPress={() => handleTabPress(tab.name)}
        />
      ))}
    </View>
  );
}
