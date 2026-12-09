import React from 'react';
import { Alert, Platform } from 'react-native';
import { render, fireEvent, screen } from '@testing-library/react-native';

const mockBack = jest.fn();

jest.mock('expo-router', () => ({
  router: { back: (...args: any[]) => mockBack(...args) },
  useFocusEffect: (callback: () => (() => void) | void) => {
    const { useEffect } = require('react');
    useEffect(() => callback(), []);
  },
}));

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  ImpactFeedbackStyle: { Medium: 'medium' },
}));

jest.mock('../src/db', () => ({
  getDb: jest.fn(() => ({ marker: 'db' })),
}));

jest.mock('../src/db/settings', () => ({
  loadSettings: jest.fn(),
  IncomeMode: {},
}));

jest.mock('../src/db/cycleSnapshots', () => ({
  getLatestCycleSnapshot: jest.fn(),
  resetCurrentCycle: jest.fn(),
  softDeleteCycleExpenses: jest.fn(),
}));

jest.mock('../src/db/expenses', () => ({
  listExpenses: jest.fn(),
}));

jest.mock('../src/utils/cycleDate', () => ({
  cycleStartDate: jest.fn(() => '2026-12-01'),
}));

jest.mock('../src/theme', () => ({
  useThemeColors: jest.fn(() => ({})),
}));

import ResetCycleScreen from '../app/settings/reset-cycle';
import { loadSettings } from '../src/db/settings';
import {
  getLatestCycleSnapshot,
  resetCurrentCycle,
  softDeleteCycleExpenses,
} from '../src/db/cycleSnapshots';
import { listExpenses } from '../src/db/expenses';

const baseSettings = {
  incomeMode: 'salary',
  budgetCycleDay: 1,
  monthlySalary: 30000,
  freelanceIncome: 0,
  expectedSavings: 5000,
  savingsTarget: 0,
};

function pressAlertButton(label: string) {
  const alertCall = (Alert.alert as jest.Mock).mock.calls.at(-1);
  const button = alertCall[2].find((candidate: { text: string }) => candidate.text === label);
  button.onPress?.();
}

describe('ResetCycleScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    Object.defineProperty(Platform, 'OS', { get: () => 'android' });
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    (loadSettings as jest.Mock).mockReturnValue(baseSettings);
    (getLatestCycleSnapshot as jest.Mock).mockReturnValue(null);
    (listExpenses as jest.Mock).mockReturnValue([]);
  });

  it('salary mode shows salary and expected savings but not freelance or target', async () => {
    await render(<ResetCycleScreen />);

    expect(screen.getByText('Monthly Salary')).toBeTruthy();
    expect(screen.getByText('Expected Savings')).toBeTruthy();
    expect(screen.queryByText('Freelance / Other')).toBeNull();
    expect(screen.queryByText('Savings Target')).toBeNull();
  });

  it('mixed mode also shows freelance', async () => {
    (loadSettings as jest.Mock).mockReturnValue({ ...baseSettings, incomeMode: 'mixed' });
    await render(<ResetCycleScreen />);

    expect(screen.getByText('Freelance / Other')).toBeTruthy();
  });

  it('target mode shows only savings target', async () => {
    (loadSettings as jest.Mock).mockReturnValue({ ...baseSettings, incomeMode: 'target', savingsTarget: 8000 });
    await render(<ResetCycleScreen />);

    expect(screen.getByText('Savings Target')).toBeTruthy();
    expect(screen.queryByText('Monthly Salary')).toBeNull();
    expect(screen.queryByText('Expected Savings')).toBeNull();
  });

  it('prefills inputs from settings when no snapshot exists', async () => {
    await render(<ResetCycleScreen />);

    expect(screen.getByDisplayValue('30000')).toBeTruthy();
    expect(screen.getByDisplayValue('5000')).toBeTruthy();
  });

  it('prefers the latest snapshot over settings', async () => {
    (getLatestCycleSnapshot as jest.Mock).mockReturnValue({
      monthly_salary: 42000,
      freelance_income: 0,
      expected_savings: 7000,
      savings_target: 0,
    });
    await render(<ResetCycleScreen />);

    expect(screen.getByDisplayValue('42000')).toBeTruthy();
    expect(screen.getByDisplayValue('7000')).toBeTruthy();
  });

  it('Review Changes shows a confirmation with old and new figures', async () => {
    (getLatestCycleSnapshot as jest.Mock).mockReturnValue({
      monthly_salary: 20000,
      freelance_income: 0,
      expected_savings: 1000,
      savings_target: 0,
    });
    await render(<ResetCycleScreen />);

    await fireEvent.changeText(screen.getByDisplayValue('20000'), '35000');
    await fireEvent.press(screen.getByText('Review Changes'));

    const [title, message] = (Alert.alert as jest.Mock).mock.calls[0];
    expect(title).toBe('Apply Reset?');
    expect(message).toContain('Current figures:');
    expect(message).toContain('20,000');
    expect(message).toContain('35,000');
  });

  it('cancelling the confirmation does not reset the cycle', async () => {
    await render(<ResetCycleScreen />);

    await fireEvent.press(screen.getByText('Review Changes'));
    pressAlertButton('Cancel');

    expect(resetCurrentCycle).not.toHaveBeenCalled();
    expect(screen.getByText('Update figures for this cycle')).toBeTruthy();
  });

  it('Apply Reset saves the edited figures without wiping expenses and moves to the expenses step', async () => {
    await render(<ResetCycleScreen />);

    await fireEvent.changeText(screen.getByDisplayValue('30000'), '33000');
    await fireEvent.press(screen.getByText('Review Changes'));
    await React.act(async () => pressAlertButton('Apply Reset'));

    expect(resetCurrentCycle).toHaveBeenCalledWith(
      { marker: 'db' },
      {
        cycleStartDate: '2026-12-01',
        incomeMode: 'salary',
        monthlySalary: 33000,
        freelanceIncome: 0,
        expectedSavings: 5000,
        savingsTarget: 0,
        wipeExpenses: false,
      },
    );
    expect(screen.getByText('Income figures updated')).toBeTruthy();
    expect(screen.getByText('No expenses logged this cycle.')).toBeTruthy();
    expect(screen.queryByText('Clear Expenses')).toBeNull();
  });

  describe('expenses step', () => {
    const cycleExpenses = [
      { id: 'a', date: '2026-12-02', amount: 100 },
      { id: 'b', date: '2026-12-03', amount: 250 },
    ];

    async function openExpensesStep() {
      (listExpenses as jest.Mock).mockReturnValue(cycleExpenses);
      await render(<ResetCycleScreen />);
      await fireEvent.press(screen.getByText('Review Changes'));
      await React.act(async () => pressAlertButton('Apply Reset'));
    }

    it('lists current cycle expenses with count and total', async () => {
      await openExpensesStep();

      expect(listExpenses).toHaveBeenCalledWith({ marker: 'db' }, '2026-12-01');
      expect(screen.getByText('2026-12-02')).toBeTruthy();
      expect(screen.getByText('2026-12-03')).toBeTruthy();
      expect(screen.getByText(/You have 2 expenses/)).toBeTruthy();
    });

    it('Clear Expenses confirms, soft-deletes the cycle expenses and goes back', async () => {
      await openExpensesStep();

      await fireEvent.press(screen.getByText('Clear Expenses'));
      const [title, message] = (Alert.alert as jest.Mock).mock.calls.at(-1);
      expect(title).toBe('Clear All Expenses?');
      expect(message).toContain('2 expenses');
      expect(message).toContain('Recently Deleted');

      pressAlertButton('Clear Expenses');
      expect(softDeleteCycleExpenses).toHaveBeenCalledWith({ marker: 'db' }, '2026-12-01');
      expect(mockBack).toHaveBeenCalledTimes(1);
    });

    it('cancelling Clear Expenses keeps the expenses', async () => {
      await openExpensesStep();

      await fireEvent.press(screen.getByText('Clear Expenses'));
      pressAlertButton('Cancel');

      expect(softDeleteCycleExpenses).not.toHaveBeenCalled();
      expect(mockBack).not.toHaveBeenCalled();
    });

    it('Done goes back without deleting anything', async () => {
      await openExpensesStep();

      await fireEvent.press(screen.getByText('Done'));

      expect(mockBack).toHaveBeenCalledTimes(1);
      expect(softDeleteCycleExpenses).not.toHaveBeenCalled();
    });

    it('uses singular wording for one expense', async () => {
      (listExpenses as jest.Mock).mockReturnValue([cycleExpenses[0]]);
      await render(<ResetCycleScreen />);
      await fireEvent.press(screen.getByText('Review Changes'));
      await React.act(async () => pressAlertButton('Apply Reset'));

      expect(screen.getByText(/You have 1 expense \(/)).toBeTruthy();
    });
  });
});
