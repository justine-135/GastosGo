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
