import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Platform } from 'react-native';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  router: { push: (...args: any[]) => mockPush(...args) },
  useFocusEffect: (cb: () => (() => void) | void) => {
    const { useEffect } = require('react');
    useEffect(() => { return cb(); }, []);
  },
}));

jest.mock('@expo/ui/swift-ui', () => ({
  Host: ({ children }: { children: React.ReactNode }) => children,
  Form: ({ children }: { children: React.ReactNode }) => children,
  Section: ({ children }: { children: React.ReactNode; title?: string }) => children,
  VStack: ({ children }: { children: React.ReactNode }) => children,
  HStack: ({ children }: { children: React.ReactNode }) => children,
  ProgressView: ({ children }: { children?: React.ReactNode }) => children ?? null,
  NavigationStack: ({ children }: { children: React.ReactNode }) => children,
  Toolbar: Object.assign(
    ({ children }: { children: React.ReactNode }) => children,
    {
      Content: ({ children }: { children: React.ReactNode }) => children,
    },
  ),
  ToolbarItem: ({ children }: { children: React.ReactNode }) => children,
  Button: ({ label, onPress, children, systemImage }: { label?: string; onPress?: () => void; children?: React.ReactNode; systemImage?: string }) => {
    const { Text, Pressable } = require('react-native');
    if (label) return <Pressable onPress={onPress}><Text>{label}</Text></Pressable>;
    if (systemImage) return <Pressable testID={`toolbar-btn-${systemImage}`} onPress={onPress}><Text>{systemImage}</Text></Pressable>;
    return <Pressable onPress={onPress}>{children}</Pressable>;
  },
  Text: ({ children }: { children: React.ReactNode }) => {
    const { Text } = require('react-native');
    return <Text>{children}</Text>;
  },
}));

jest.mock('@expo/ui/swift-ui/modifiers', () => ({
  tint: () => ({}),
  preferredColorScheme: () => ({}),
  foregroundStyle: () => ({}),
  font: () => ({}),
  frame: () => ({}),
  listRowSeparator: () => ({}),
  navigationTitle: () => ({}),
}));

jest.mock('../src/db', () => ({
  getDb: jest.fn(() => ({})),
}));

jest.mock('../src/db/categories', () => ({
  listCategories: jest.fn(() => [
    { id: 'cat-1', name: 'Food', icon: '🍔', color: '#FF6B35', monthly_budget: 3000 },
    { id: 'cat-2', name: 'Transport', icon: '🚌', color: '#4CAF50', monthly_budget: 1500 },
  ]),
}));

jest.mock('../src/db/expenses', () => ({
  listExpenses: jest.fn(() => []),
}));

jest.mock('../src/db/settings', () => ({
  loadSettings: jest.fn(() => ({ budgetCycleDay: 1 })),
}));

jest.mock('../src/utils/computeSpendingCap', () => ({
  spendingCap: jest.fn(() => 4500),
  budgetedSpent: jest.fn(() => [
    { categoryId: 'cat-1', spent: 1200 },
    { categoryId: 'cat-2', spent: 400 },
  ]),
}));

jest.mock('../src/utils/fmtPeso', () => ({
  fmtPeso: (amount: number) => `₱${amount}`,
}));

Object.defineProperty(Platform, 'OS', { get: () => 'ios' });

import BudgetsScreen from '../app/(tabs)/budgets';

describe('BudgetsScreen (iOS)', () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it('header "+" press calls router.push to /add-expense', async () => {
    const { getByText } = await render(<BudgetsScreen />);
    fireEvent.press(getByText('Add Expense'));
    expect(mockPush).toHaveBeenCalledWith('/add-expense');
  });

  it('tapping a category row navigates to /budget-edit with the correct categoryId', async () => {
    const { getByText } = await render(<BudgetsScreen />);

    fireEvent.press(getByText('Food'));
    expect(mockPush).toHaveBeenCalledWith({ pathname: '/budget-edit', params: { categoryId: 'cat-1' } });

    fireEvent.press(getByText('Transport'));
    expect(mockPush).toHaveBeenCalledWith({ pathname: '/budget-edit', params: { categoryId: 'cat-2' } });
  });
});
