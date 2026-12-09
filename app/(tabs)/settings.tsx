import { Fragment, useCallback, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { getDb } from '../../src/db';
import { loadSettings, IncomeMode } from '../../src/db/settings';
import { useThemeColors, useAppearance } from '../../src/theme';
import { createStyles } from '../../src/screens/tabs/settings.styles';

const INCOME_MODE_LABELS: Record<IncomeMode, string> = {
  salary: 'Salary',
  mixed: 'Mixed',
  target: 'Target',
};

interface SettingsRow {
  icon: string;
  sfSymbol: string;
  iconBg: string;
  iconColor: string;
  title: string;
  subtitle: string;
  route: string;
}

function ListRow({ row }: { row: SettingsRow }) {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  return (
    <Pressable
      style={({ pressed }) => [
        styles.row,
        pressed && { backgroundColor: colors.grayLight },
      ]}
      onPress={() => router.push(row.route as any)}
    >
      <View style={[styles.iconSlot, { backgroundColor: row.iconBg }]}>
        <Feather name={row.icon as any} size={18} color={row.iconColor} />
      </View>
      <View style={styles.rowBody}>
        <Text style={styles.rowTitle}>{row.title}</Text>
        {row.subtitle ? <Text style={styles.rowSubtitle}>{row.subtitle}</Text> : null}
      </View>
      <Feather name="chevron-right" size={14} color={colors.gray2} />
    </Pressable>
  );
}

function UpcomingRow({ icon, iconBg, title }: { icon: string; iconBg: string; title: string }) {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  return (
    <View style={styles.row}>
      <View style={[styles.iconSlot, { backgroundColor: iconBg }]}>
        <Feather name={icon as any} size={18} color={colors.gray} />
      </View>
      <View style={styles.rowBody}>
        <Text style={[styles.rowTitle, { color: colors.gray }]}>{title}</Text>
      </View>
      <View style={styles.soonBadge}>
        <Text style={styles.soonBadgeText}>SOON</Text>
      </View>
    </View>
  );
}

function SettingsIOS({
  incomeMode,
  budgetCycleDay,
}: {
  incomeMode: IncomeMode;
  budgetCycleDay: number;
}) {
  const colors = useThemeColors();
  const {
    Host,
    Form,
    NavigationStack,
    Section,
    Label,
    LabeledContent,
    Text: SwiftText,
    Button,
    Picker,
  } = require('@expo/ui/swift-ui');
  const { foregroundStyle, navigationTitle, preferredColorScheme, pickerStyle, tag } = require('@expo/ui/swift-ui/modifiers');
  const { appearanceMode, resolvedScheme, setAppearanceMode } = useAppearance();

  return (
    <Host useViewportSizeMeasurement seedColor={colors.brand} style={{ flex: 1 }} modifiers={[preferredColorScheme(resolvedScheme)]}>
      <NavigationStack>
      <Form modifiers={[navigationTitle('Settings')]}>
        <Section title="Income & Budget">
          <LabeledContent label={
            <Label title="Income Mode" systemImage="arrow.up.right.circle.fill" />
          }>
            <Button
              label={INCOME_MODE_LABELS[incomeMode]}
              onPress={() => router.push('/settings/income-mode' as any)}
            />
          </LabeledContent>
          <LabeledContent label={
            <Label title="Budget Cycle" systemImage="calendar" />
          }>
            <Button
              label={`Day ${budgetCycleDay}`}
              onPress={() => router.push('/settings/budget-cycle' as any)}
            />
          </LabeledContent>
        </Section>

        <Section title="Appearance">
          <Picker
            selection={appearanceMode}
            onSelectionChange={setAppearanceMode}
            modifiers={[pickerStyle('segmented')]}
          >
            <SwiftText modifiers={[tag('light')]}>Light</SwiftText>
            <SwiftText modifiers={[tag('dark')]}>Dark</SwiftText>
            <SwiftText modifiers={[tag('system')]}>System</SwiftText>
          </Picker>
        </Section>

        <Section title="Data">
          <Button
            label="Recurring Rules"
            systemImage="repeat"
            onPress={() => router.push('/recurring-rules' as any)}
          />
          <Button
            label="Reset Current Cycle"
            systemImage="arrow.clockwise"
            onPress={() => router.push('/settings/reset-cycle' as any)}
          />
          <Button
            label="Recently Deleted"
            systemImage="trash.fill"
            onPress={() => router.push('/settings/recently-deleted' as any)}
          />
        </Section>

        <Section title="Upcoming">
          <LabeledContent label={
            <Label title="PIN & Biometric Lock" systemImage="lock.fill" />
          }>
            <SwiftText modifiers={[foregroundStyle({ type: 'hierarchical', style: 'secondary' })]}>
              SOON
            </SwiftText>
          </LabeledContent>
        </Section>

        <Section>
          <SwiftText>GastosGo</SwiftText>
          <SwiftText modifiers={[foregroundStyle({ type: 'hierarchical', style: 'secondary' })]}>
            Version 0.1.0
          </SwiftText>
        </Section>
      </Form>
      </NavigationStack>
    </Host>
  );
}

const APPEARANCE_VALUES = ['Light', 'Dark', 'System'] as const;
const APPEARANCE_MODES = ['light', 'dark', 'system'] as const;

export default function SettingsScreen() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const SegmentedControl = require('@react-native-segmented-control/segmented-control').default;
  const { appearanceMode, setAppearanceMode } = useAppearance();
  const [incomeMode, setIncomeMode] = useState<IncomeMode>('salary');
  const [budgetCycleDay, setBudgetCycleDay] = useState(1);

  useFocusEffect(
    useCallback(() => {
      const settings = loadSettings(getDb());
      setIncomeMode(settings.incomeMode);
      setBudgetCycleDay(settings.budgetCycleDay);
    }, []),
  );

  const incomeBudgetRows: SettingsRow[] = [
    {
      icon: 'trending-up',
      sfSymbol: 'arrow.up.right.circle.fill',
      iconBg: colors.brandBg,
      iconColor: colors.brand,
      title: 'Income Mode',
      subtitle: INCOME_MODE_LABELS[incomeMode],
      route: '/settings/income-mode',
    },
    {
      icon: 'calendar',
      sfSymbol: 'calendar',
      iconBg: colors.amberBg,
      iconColor: colors.amber,
      title: 'Budget Cycle',
      subtitle: `Day ${budgetCycleDay}`,
      route: '/settings/budget-cycle',
    },
  ];

  const recurringRow: SettingsRow = {
    icon: 'repeat',
    sfSymbol: 'repeat',
    iconBg: colors.greenBg,
    iconColor: colors.green,
    title: 'Recurring Rules',
    subtitle: '',
    route: '/recurring-rules',
  };

  const resetCycleRow: SettingsRow = {
    icon: 'refresh-cw',
    sfSymbol: 'arrow.clockwise',
    iconBg: colors.amberBg,
    iconColor: colors.amber,
    title: 'Reset Current Cycle',
    subtitle: '',
    route: '/settings/reset-cycle',
  };

  const dataRow: SettingsRow = {
    icon: 'trash-2',
    sfSymbol: 'trash.fill',
    iconBg: colors.redBg,
    iconColor: colors.red,
    title: 'Recently Deleted',
    subtitle: '',
    route: '/settings/recently-deleted',
  };

  if (Platform.OS === 'ios') {
    return <SettingsIOS incomeMode={incomeMode} budgetCycleDay={budgetCycleDay} />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.pageTitle}>Settings</Text>

      <Text style={styles.sectionLabel}>Income & Budget</Text>
      <View style={styles.card}>
        {incomeBudgetRows.map((settingsRow, index) => (
          <Fragment key={settingsRow.route}>
            {index > 0 && <View style={styles.rowSeparator} />}
            <ListRow row={settingsRow} />
          </Fragment>
        ))}
      </View>

      <Text style={styles.sectionLabel}>Appearance</Text>
      <View style={styles.card}>
        <View style={{ padding: 12 }}>
          <SegmentedControl
            values={APPEARANCE_VALUES}
            selectedIndex={APPEARANCE_MODES.indexOf(appearanceMode)}
            onChange={(event: any) => setAppearanceMode(APPEARANCE_MODES[event.nativeEvent.selectedSegmentIndex])}
            tintColor={colors.brand}
          />
        </View>
      </View>

      <Text style={styles.sectionLabel}>Data</Text>
      <View style={styles.card}>
        <ListRow row={recurringRow} />
        <View style={styles.rowSeparator} />
        <ListRow row={resetCycleRow} />
        <View style={styles.rowSeparator} />
        <ListRow row={dataRow} />
      </View>

      <Text style={styles.sectionLabel}>Upcoming</Text>
      <View style={styles.card}>
        <UpcomingRow icon="lock" iconBg={colors.grayLight} title="PIN & Biometric Lock" />
      </View>

      <View style={styles.footer}>
        <LinearGradient
          colors={[colors.brand, colors.brandSoft]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.footerLogo}
        >
          <Feather name="trending-up" size={22} color={colors.card} />
        </LinearGradient>
        <Text style={styles.footerAppName}>GastosGo</Text>
        <Text style={styles.footerVersion}>Version 0.1.0</Text>
      </View>
    </ScrollView>
  );
}
