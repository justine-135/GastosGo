import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Alert, Platform } from 'react-native';

jest.mock('expo-router', () => ({
  useFocusEffect: (cb: () => (() => void) | void) => {
    const { useEffect } = require('react');
    useEffect(() => { return cb(); }, []);
  },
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
  Button: ({ label, onPress }: { label?: string; systemImage?: string; onPress: () => void }) => {
    const { Text, Pressable } = require('react-native');
    return <Pressable onPress={onPress}><Text>{label}</Text></Pressable>;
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
  listExpenses: jest.fn(() => [
    {
      id: 'exp-1',
      amount: 150,
      merchant: 'Coffee Shop',
      payment_method: 'Cash',
      date: '2026-11-25',
      category_id: 'cat-1',
    },
  ]),
  softDeleteExpense: jest.fn(),
}));

jest.mock('../src/db/categories', () => ({
  listCategories: jest.fn(() => [
    { id: 'cat-1', name: 'Food', icon: '🍔', color: '#FF6B35' },
  ]),
}));

jest.mock('../src/utils/fmtPeso', () => ({
  fmtPeso: (amount: number) => `₱${amount}`,
  todayStr: () => '2026-11-25',
}));

jest.mock('../src/utils/fmtDate', () => ({
  fmtDate: (dateStr: string) => dateStr,
}));

jest.mock('../src/utils/groupByDate', () => ({
  groupByDate: (expenses: any[]) => [{ date: '2026-11-25', expenses }],
}));

import HistoryScreen from '../app/(tabs)/history';
import { softDeleteExpense } from '../src/db/expenses';
import * as Haptics from 'expo-haptics';

describe('History expense interactions', () => {
  beforeEach(() => {
    (softDeleteExpense as jest.Mock).mockClear();
    (Haptics.impactAsync as jest.Mock).mockClear();
  });

  describe('Android — Alert fallback', () => {
    beforeEach(() => {
      Object.defineProperty(Platform, 'OS', { get: () => 'android' });
    });

    it('shows Alert with Delete and Cancel on expense press', async () => {
      const alertSpy = jest.spyOn(Alert, 'alert');
      const { getByText } = await render(<HistoryScreen />);

      fireEvent.press(getByText('Coffee Shop'));

      expect(alertSpy).toHaveBeenCalledTimes(1);
      const [title, , buttons] = alertSpy.mock.calls[0];
      expect(title).toContain('Coffee Shop');
      expect(title).toContain('₱150');
      expect(buttons![0].text).toBe('Delete');
      expect(buttons![0].style).toBe('destructive');
      expect(buttons![1].text).toBe('Cancel');
      alertSpy.mockRestore();
    });

    it('calls softDeleteExpense when Delete is confirmed', async () => {
      const alertSpy = jest.spyOn(Alert, 'alert');
      const { getByText } = await render(<HistoryScreen />);

      fireEvent.press(getByText('Coffee Shop'));

      const [, , buttons] = alertSpy.mock.calls[0];
      buttons![0].onPress!();

      expect(Haptics.impactAsync).toHaveBeenCalledWith('medium');
      expect(softDeleteExpense).toHaveBeenCalledWith({}, 'exp-1');
      alertSpy.mockRestore();
    });
  });

  describe('iOS — SwipeActions and ContextMenu Delete buttons', () => {
    beforeEach(() => {
      Object.defineProperty(Platform, 'OS', { get: () => 'ios' });
    });

    it('calls softDeleteExpense when any Delete button is pressed', async () => {
      const { getAllByText } = await render(<HistoryScreen />);

      fireEvent.press(getAllByText('Delete')[0]);

      expect(Haptics.impactAsync).toHaveBeenCalledWith('medium');
      expect(softDeleteExpense).toHaveBeenCalledWith({}, 'exp-1');
    });
  });
});
