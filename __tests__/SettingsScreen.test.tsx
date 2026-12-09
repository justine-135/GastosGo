import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  router: { push: (...args: any[]) => mockPush(...args) },
  useFocusEffect: (cb: () => (() => void) | void) => {
    const { useEffect } = require('react');
    useEffect(() => { return cb(); }, []);
  },
}));

jest.mock('expo-linear-gradient', () => ({
  LinearGradient: (props: any) => {
    const { View } = require('react-native');
    return <View {...props} />;
  },
}));

jest.mock('@expo/vector-icons', () => ({
  Feather: (props: any) => {
    const { Text } = require('react-native');
    return <Text testID={`icon-${props.name}`}>{props.name}</Text>;
  },
}));

jest.mock('../src/db', () => ({
  getDb: jest.fn(() => ({})),
}));

jest.mock('../src/db/settings', () => ({
  loadSettings: jest.fn(() => ({ incomeMode: 'salary', budgetCycleDay: 15 })),
  IncomeMode: {},
}));

const mockSetAppearanceMode = jest.fn();
let mockAppearanceMode = 'system';

jest.mock('../src/theme', () => ({
  useAppearance: jest.fn(() => ({
    appearanceMode: mockAppearanceMode,
    resolvedScheme: 'light',
    setAppearanceMode: mockSetAppearanceMode,
    themeColors: {},
  })),
  useThemeColors: jest.fn(() => ({})),
  colors: {},
}));

jest.mock('@react-native-segmented-control/segmented-control', () => ({
  default: ({ values, selectedIndex, onChange, testID }: any) => {
    const { View, Text, Pressable } = require('react-native');
    return (
      <View testID={testID ?? 'segmented-control'}>
        {values.map((value: string, index: number) => (
          <Pressable
            key={value}
            testID={`segment-${value}`}
            accessibilityState={{ selected: index === selectedIndex }}
            onPress={() => onChange({ nativeEvent: { selectedSegmentIndex: index } })}
          >
            <Text>{value}</Text>
          </Pressable>
        ))}
      </View>
    );
  },
}));

import { Platform } from 'react-native';
import SettingsScreen from '../app/(tabs)/settings';
import { loadSettings } from '../src/db/settings';

describe('SettingsScreen', () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockSetAppearanceMode.mockClear();
    mockAppearanceMode = 'system';
    Object.defineProperty(Platform, 'OS', { get: () => 'android' });
  });

  it('renders all three section headers', async () => {
    const { getByText } = await render(<SettingsScreen />);

    expect(getByText('Income & Budget')).toBeTruthy();
    expect(getByText('Data')).toBeTruthy();
    expect(getByText('Upcoming')).toBeTruthy();
  });

  it('renders Income & Budget section with two rows', async () => {
    const { getByText } = await render(<SettingsScreen />);

    expect(getByText('Income Mode')).toBeTruthy();
    expect(getByText('Salary')).toBeTruthy();
    expect(getByText('Budget Cycle')).toBeTruthy();
    expect(getByText('Day 15')).toBeTruthy();
  });

  it('renders Data section with three rows', async () => {
    const { getByText } = await render(<SettingsScreen />);

    expect(getByText('Recurring Rules')).toBeTruthy();
    expect(getByText('Reset Current Cycle')).toBeTruthy();
    expect(getByText('Recently Deleted')).toBeTruthy();
  });

  it('renders Upcoming section with one row', async () => {
    const { getByText } = await render(<SettingsScreen />);

    expect(getByText('PIN & Biometric Lock')).toBeTruthy();
    expect(getByText('SOON')).toBeTruthy();
  });

  it('Appearance section renders with Light, Dark, System options', async () => {
    const { getByText } = await render(<SettingsScreen />);

    expect(getByText('Appearance')).toBeTruthy();
    expect(getByText('Light')).toBeTruthy();
    expect(getByText('Dark')).toBeTruthy();
    expect(getByText('System')).toBeTruthy();
  });

  it('selecting Dark calls setAppearanceMode with dark', async () => {
    const { getByTestId } = await render(<SettingsScreen />);

    await fireEvent.press(getByTestId('segment-Dark'));
    expect(mockSetAppearanceMode).toHaveBeenCalledWith('dark');
  });

  it('on mount with stored appearanceMode dark, selectedIndex is 1', async () => {
    mockAppearanceMode = 'dark';

    const { getByTestId } = await render(<SettingsScreen />);
    const darkSegment = getByTestId('segment-Dark');
    expect(darkSegment.props.accessibilityState.selected).toBe(true);
  });

  it('selecting System calls setAppearanceMode with system', async () => {
    const { getByTestId } = await render(<SettingsScreen />);

    await fireEvent.press(getByTestId('segment-System'));
    expect(mockSetAppearanceMode).toHaveBeenCalledWith('system');
  });

  it('selecting Light calls setAppearanceMode with light', async () => {
    mockAppearanceMode = 'dark';
    const { getByTestId } = await render(<SettingsScreen />);

    await fireEvent.press(getByTestId('segment-Light'));
    expect(mockSetAppearanceMode).toHaveBeenCalledWith('light');
  });

  it('marks only the stored appearance segment as selected', async () => {
    mockAppearanceMode = 'light';
    const { getByTestId } = await render(<SettingsScreen />);

    expect(getByTestId('segment-Light').props.accessibilityState.selected).toBe(true);
    expect(getByTestId('segment-Dark').props.accessibilityState.selected).toBe(false);
    expect(getByTestId('segment-System').props.accessibilityState.selected).toBe(false);
  });

  it('renders the footer with app name and version', async () => {
    const { getByText } = await render(<SettingsScreen />);

    expect(getByText('GastosGo')).toBeTruthy();
    expect(getByText('Version 0.1.0')).toBeTruthy();
  });

  it.each([
    ['mixed', 'Mixed'],
    ['target', 'Target'],
  ])('shows %s income mode as %s', async (storedMode, expectedLabel) => {
    (loadSettings as jest.Mock).mockReturnValueOnce({ incomeMode: storedMode, budgetCycleDay: 1 });
    const { getByText } = await render(<SettingsScreen />);

    expect(getByText(expectedLabel)).toBeTruthy();
    expect(getByText('Day 1')).toBeTruthy();
  });

  it('navigates to correct route on row press', async () => {
    const { getByText } = await render(<SettingsScreen />);

    await fireEvent.press(getByText('Income Mode'));
    expect(mockPush).toHaveBeenCalledWith('/settings/income-mode');

    await fireEvent.press(getByText('Budget Cycle'));
    expect(mockPush).toHaveBeenCalledWith('/settings/budget-cycle');

    await fireEvent.press(getByText('Recurring Rules'));
    expect(mockPush).toHaveBeenCalledWith('/recurring-rules');

    await fireEvent.press(getByText('Reset Current Cycle'));
    expect(mockPush).toHaveBeenCalledWith('/settings/reset-cycle');

    await fireEvent.press(getByText('Recently Deleted'));
    expect(mockPush).toHaveBeenCalledWith('/settings/recently-deleted');
  });
});
