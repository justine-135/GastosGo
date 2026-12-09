import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Platform } from 'react-native';

jest.mock('expo-router', () => ({
  useFocusEffect: (cb: () => (() => void) | void) => {
    const { useEffect } = require('react');
    useEffect(() => { return cb(); }, []);
  },
  router: { push: jest.fn() },
}));

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  ImpactFeedbackStyle: { Medium: 'medium' },
}));

jest.mock('@expo/ui/swift-ui', () => ({
  Host: ({ children }: { children: React.ReactNode }) => children,
  NavigationStack: ({ children }: { children: React.ReactNode }) => children,
  List: ({ children }: { children: React.ReactNode }) => children,
  Section: ({ children }: { children: React.ReactNode; title?: string }) => children,
  SwipeActions: Object.assign(
    ({ children }: { children: React.ReactNode }) => children,
    {
      Actions: ({ children }: { children: React.ReactNode }) => children,
    },
  ),
  ContextMenu: Object.assign(
    ({ children }: { children: React.ReactNode }) => children,
    {
      Items: ({ children }: { children: React.ReactNode }) => children,
      Trigger: ({ children }: { children: React.ReactNode }) => children,
    },
  ),
  Button: ({ label, systemImage, onPress }: { label?: string; systemImage?: string; onPress: () => void }) => {
    const { Text, Pressable } = require('react-native');
    const testID = systemImage === 'plus' ? 'plus-btn' : undefined;
    return <Pressable testID={testID} onPress={onPress}><Text>{label ?? systemImage}</Text></Pressable>;
  },
  Toolbar: Object.assign(
    ({ children }: { children: React.ReactNode }) => children,
    {
      Content: ({ children }: { children: React.ReactNode }) => children,
    },
  ),
  ToolbarItem: ({ children }: { children: React.ReactNode }) => children,
  VStack: ({ children }: { children: React.ReactNode }) => children,
  HStack: ({ children }: { children: React.ReactNode }) => children,
  Spacer: () => null,
  Text: ({ children }: { children: React.ReactNode }) => {
    const { Text: RNText } = require('react-native');
    return <RNText>{children}</RNText>;
  },
}));

jest.mock('@expo/ui/swift-ui/modifiers', () => ({
  navigationTitle: () => ({}),
  foregroundStyle: () => ({}),
  font: () => ({}),
  frame: () => ({}),
  tint: () => ({}),
  preferredColorScheme: () => ({}),
  background: () => ({}),
  clipShape: () => ({}),
  monospacedDigit: () => ({}),
}));

jest.mock('../src/db', () => ({
  getDb: jest.fn(() => ({})),
}));

jest.mock('../src/db/expenses', () => ({
  listExpenses: jest.fn(() => []),
  softDeleteExpense: jest.fn(),
}));

jest.mock('../src/db/categories', () => ({
  listCategories: jest.fn(() => []),
}));

jest.mock('../src/utils/fmtPeso', () => ({
  fmtPeso: (amount: number) => `₱${amount}`,
  todayStr: () => '2026-11-25',
}));

jest.mock('../src/utils/fmtDate', () => ({
  fmtDate: (dateStr: string) => dateStr,
}));

jest.mock('../src/utils/groupByDate', () => ({
  groupByDate: jest.fn(() => []),
}));

import HistoryScreen from '../app/(tabs)/history';
import { router } from 'expo-router';

beforeEach(() => {
  Object.defineProperty(Platform, 'OS', { get: () => 'ios' });
  jest.clearAllMocks();
  (require('../src/db/expenses').listExpenses as jest.Mock).mockReturnValue([]);
  (require('../src/utils/groupByDate').groupByDate as jest.Mock).mockReturnValue([]);
});

describe('HistoryScreen iOS — empty state', () => {
  it('renders "No expenses yet" when there are no expenses', async () => {
    const { getByText } = await render(<HistoryScreen />);
    expect(getByText('No expenses yet')).toBeTruthy();
  });
});

describe('HistoryScreen iOS — header plus button', () => {
  it('pressing "+" navigates to /add-expense', async () => {
    const { getByTestId } = await render(<HistoryScreen />);
    fireEvent.press(getByTestId('plus-btn'));
    expect(router.push).toHaveBeenCalledWith('/add-expense');
  });
});
