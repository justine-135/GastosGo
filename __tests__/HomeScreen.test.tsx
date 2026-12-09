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

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  ImpactFeedbackStyle: { Medium: 'medium' },
}));

jest.mock('@expo/ui/swift-ui', () => ({
  Host: ({ children }: { children: React.ReactNode }) => children,
  Form: ({ children }: { children: React.ReactNode }) => children,
  Section: ({ children, header }: { children: React.ReactNode; title?: string; header?: React.ReactNode }) => <>{header}{children}</>,
  VStack: ({ children }: { children: React.ReactNode }) => children,
  HStack: ({ children }: { children: React.ReactNode }) => children,
  ProgressView: () => null,
  Spacer: () => null,
  NavigationStack: ({ children }: { children: React.ReactNode }) => children,
  Toolbar: Object.assign(
    ({ children }: { children: React.ReactNode }) => children,
    { Content: ({ children }: { children: React.ReactNode }) => children },
  ),
  ToolbarItem: ({ children }: { children: React.ReactNode }) => children,
  Button: ({ label, onPress }: { label: string; onPress: () => void }) => {
    const { Text, Pressable } = require('react-native');
    return <Pressable onPress={onPress}><Text>{label}</Text></Pressable>;
  },
  SwipeActions: Object.assign(
    ({ children }: { children: React.ReactNode }) => children,
    { Actions: ({ children }: { children: React.ReactNode }) => null },
  ),
  ConfirmationDialog: Object.assign(
    ({ children }: { children: React.ReactNode }) => children,
    {
      Message: ({ children }: { children: React.ReactNode }) => null,
      Actions: ({ children }: { children: React.ReactNode }) => null,
    },
  ),
  Text: ({ children }: { children: React.ReactNode }) => {
    const { Text } = require('react-native');
    return <Text>{children}</Text>;
  },
}));

jest.mock('@expo/ui/swift-ui/modifiers', () => ({
  font: () => ({}),
  foregroundStyle: () => ({}),
  frame: () => ({}),
  buttonStyle: () => ({}),
  listRowSeparator: () => ({}),
  tint: () => ({}),
  preferredColorScheme: () => ({}),
  navigationTitle: () => ({}),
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

jest.mock('../src/db/settings', () => ({
  loadSettings: jest.fn(() => ({
    incomeMode: 'salary',
    monthlySalary: 50000,
    freelanceIncome: 0,
    savingsTarget: 10000,
    budgetCycleDay: 1,
  })),
}));

jest.mock('../src/db/cycleSnapshots', () => ({
  getLatestCycleSnapshot: jest.fn(() => null),
}));

jest.mock('../src/db/recurringRules', () => ({
  listUpcomingRules: jest.fn(() => []),
  markAsPaid: jest.fn(),
  skipRule: jest.fn(),
}));

jest.mock('../src/utils/computeGap', () => ({
  computeGap: jest.fn(() => ({ gap: 5000, onTrack: true, expectedSavings: 10000 })),
}));

jest.mock('../src/utils/computeSpendingCap', () => ({
  remainingSpendable: jest.fn(() => 8000),
  spendingCap: jest.fn(() => 10000),
  budgetedSpent: jest.fn(() => []),
}));

jest.mock('../src/utils/computeNextDueDate', () => ({
  computeMissedCount: jest.fn(() => 0),
}));

jest.mock('../src/utils/cycleDate', () => ({
  cycleStartDate: jest.fn(() => '2026-12-01'),
}));

jest.mock('../src/utils/fmtPeso', () => ({
  fmtPeso: (amount: number) => `₱${amount}`,
  todayStr: () => '2026-12-04',
}));

jest.mock('../src/utils/fmtDate', () => ({
  fmtDate: (dateStr: string) => dateStr,
}));

jest.mock('../src/lib/expenseSavedBridge', () => ({
  setOnExpenseSaved: jest.fn(),
  notifyExpenseSaved: jest.fn(),
}));

import HomeScreen from '../app/(tabs)/index';
import { listExpenses } from '../src/db/expenses';

describe('HomeScreen (iOS)', () => {
  beforeEach(() => {
    Object.defineProperty(Platform, 'OS', { get: () => 'ios' });
    mockPush.mockClear();
    (listExpenses as jest.Mock).mockReturnValue([]);
  });

  it('header "+" press calls router.push("/add-expense")', async () => {
    const { getByText } = await render(<HomeScreen />);
    fireEvent.press(getByText('Add Expense'));
    expect(mockPush).toHaveBeenCalledWith('/add-expense');
  });

  it('Upcoming Bills "See All" press calls router.push("/recurring-rules")', async () => {
    const { getAllByText } = await render(<HomeScreen />);
    const seeAllButtons = getAllByText('See All');
    fireEvent.press(seeAllButtons[0]);
    expect(mockPush).toHaveBeenCalledWith('/recurring-rules');
  });

  it('Recent "See All" is present and navigates to history when there are expenses', async () => {
    (listExpenses as jest.Mock).mockReturnValue([
      { id: 'exp-1', amount: 150, date: '2026-12-04', category_id: null },
    ]);
    const { getAllByText } = await render(<HomeScreen />);
    const seeAllButtons = getAllByText('See All');
    const recentSeeAll = seeAllButtons[seeAllButtons.length - 1];
    fireEvent.press(recentSeeAll);
    expect(mockPush).toHaveBeenCalledWith('/history');
  });

  it('Recent "See All" is absent when there are no expenses', async () => {
    (listExpenses as jest.Mock).mockReturnValue([]);
    const { queryAllByText } = await render(<HomeScreen />);
    const seeAllButtons = queryAllByText('See All');
    expect(seeAllButtons).toHaveLength(1);
  });

  it('Savings Gap section has no Income row', async () => {
    const { queryByText } = await render(<HomeScreen />);
    expect(queryByText('Income')).toBeNull();
    expect(queryByText('Spent')).not.toBeNull();
  });
});
