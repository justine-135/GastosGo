import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';

const mockBack = jest.fn();

jest.mock('expo-router', () => ({
  router: { back: (...args: any[]) => mockBack(...args) },
  useLocalSearchParams: () => ({ categoryId: 'cat-1' }),
  Stack: {
    Screen: ({ options }: any) => {
      const { View } = require('react-native');
      return options?.headerRight ? <View>{options.headerRight()}</View> : null;
    },
  },
}));

jest.mock('expo-haptics', () => ({
  selectionAsync: jest.fn(),
}));

jest.mock('../src/theme', () => ({
  useThemeColors: jest.fn(() => ({
    bg: '#F7F7F9', card: '#FFFFFF', navy: '#111827', gray: '#6B7280',
    gray2: '#D1D5DB', grayLight: '#F3F4F6', brand: '#4F6EF7', green: '#0D9488',
    red: '#EF4444', sep: 'rgba(0,0,0,0.07)',
  })),
  spacing: { screenHPad: 20, radiusCard: 16, radiusSm: 10, radiusPill: 100, radiusGapCard: 24, radiusIcon: 12, radiusIconSm: 10, statusBarHeight: 44, navBarHeight: 96, tabBarHeight: 83 },
  shadows: {},
  colors: {},
}));

jest.mock('../src/db', () => ({
  getDb: jest.fn(() => ({})),
}));

jest.mock('../src/db/categories', () => ({
  listCategories: jest.fn(() => [
    { id: 'cat-1', name: 'Food', icon: '🍔', color: '#FF6B35', monthly_budget: 3000, carryover_enabled: 0 },
  ]),
  updateCategoryBudget: jest.fn(),
}));

import BudgetEditScreen from '../app/budget-edit';
import { updateCategoryBudget } from '../src/db/categories';

describe('BudgetEditScreen', () => {
  beforeEach(() => {
    mockBack.mockClear();
    (updateCategoryBudget as jest.Mock).mockClear();
  });

  it('renders category name, monthly limit, and carryover toggle without crashing', async () => {
    const { getByText, getByDisplayValue } = await render(<BudgetEditScreen />);
    expect(getByText('Category Name')).toBeTruthy();
    expect(getByText('Monthly Limit')).toBeTruthy();
    expect(getByText('Budget Carryover')).toBeTruthy();
    expect(getByDisplayValue('Food')).toBeTruthy();
    expect(getByDisplayValue('3000')).toBeTruthy();
  });

  it('Save calls updateCategoryBudget and navigates back', async () => {
    const { getByText, getAllByRole } = await render(<BudgetEditScreen />);
    const [toggle] = getAllByRole('switch');
    expect(toggle.props.value).toBe(false);
    fireEvent.press(getByText('Save'));
    expect(updateCategoryBudget).toHaveBeenCalledWith({}, 'cat-1', 3000, false);
    expect(mockBack).toHaveBeenCalled();
  });
});
