import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Platform, PlatformColor, ScrollView, Text, TouchableOpacity, View, ViewStyle } from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import { Host, Form, Section, Button, ProgressView, NavigationStack, Toolbar, ToolbarItem, HStack, VStack, Text as SwiftText } from '@expo/ui/swift-ui';
import { tint, foregroundStyle, font, frame, listRowSeparator, navigationTitle, preferredColorScheme } from '@expo/ui/swift-ui/modifiers';
import { getDb } from '../../src/db';
import { listCategories, CategoryRow } from '../../src/db/categories';
import { listExpenses } from '../../src/db/expenses';
import { loadSettings } from '../../src/db/settings';
import { spendingCap, budgetedSpent, CategoryBudgetStatus } from '../../src/utils/computeSpendingCap';
import { fmtPeso } from '../../src/utils/fmtPeso';
import { useThemeColors, useAppearance } from '../../src/theme';
import { createStyles } from '../../src/screens/tabs/budgets.styles';

function ProgressBar({ pct, color, trackStyle, fillStyle }: { pct: number; color: string; trackStyle: ViewStyle; fillStyle: ViewStyle }) {
  const widthAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(widthAnim, { toValue: pct * 100, duration: 500, useNativeDriver: false }).start();
  }, [pct, widthAnim]);

  return (
    <View style={trackStyle}>
      <Animated.View
        style={[fillStyle, { width: widthAnim.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }), backgroundColor: color }]}
      />
    </View>
  );
}

function progressColor(ratio: number, colors: ReturnType<typeof useThemeColors>): string {
  if (ratio > 0.85) return colors.red;
  if (ratio > 0.6) return colors.amber;
  return colors.green;
}

function currentMonthLabel(): string {
  return new Date().toLocaleDateString('en-PH', { month: 'long', year: 'numeric' });
}

export default function BudgetsScreen() {
  const colors = useThemeColors();
  const { resolvedScheme } = useAppearance();
  const styles = createStyles(colors);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [statusById, setStatusById] = useState<Record<string, CategoryBudgetStatus>>({});
  const [cap, setCap] = useState(0);
  const [cycleStartDay, setCycleStartDay] = useState(1);

  const reload = useCallback(() => {
    const db = getDb();
    const loadedCategories = listCategories(db);
    const expenses = listExpenses(db);
    const settings = loadSettings(db);
    const day = settings.budgetCycleDay;

    setCategories(loadedCategories);
    setCycleStartDay(day);
    setCap(spendingCap(loadedCategories));

    const statuses = budgetedSpent(expenses, loadedCategories, day);
    const byId: Record<string, CategoryBudgetStatus> = {};
    for (const status of statuses) byId[status.categoryId] = status;
    setStatusById(byId);
  }, []);

  useFocusEffect(reload);

  const totalSpent = Object.values(statusById).reduce((sum, status) => sum + status.spent, 0);
  const summaryRatio = cap > 0 ? Math.min(totalSpent / cap, 1) : 0;

  if (Platform.OS !== 'ios') {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.largeTitle}>Budgets</Text>
        <Text style={styles.monthLabel}>{currentMonthLabel()}</Text>

        <View style={styles.summaryCard}>
          <View style={styles.summaryRing} />
          <View style={styles.summaryHeaderRow}>
            <Text style={styles.summaryLabel}>OVERVIEW</Text>
            {cap > 0 && (
              <Text style={styles.summaryHeaderMeta}>
                <Text style={styles.summaryHeaderMetaValue}>{fmtPeso(cap)}</Text>
                {' cap'}
              </Text>
            )}
          </View>

          <Text style={[styles.summaryAmount, totalSpent > cap && cap > 0 ? styles.summaryAmountOver : undefined]}>
            {fmtPeso(totalSpent)}
          </Text>
          <Text style={styles.summarySubLabel}>spent this cycle</Text>

          <View style={styles.summaryBarRow}>
            <ProgressBar pct={summaryRatio} color={progressColor(summaryRatio, colors)} trackStyle={styles.summaryProgressTrack} fillStyle={styles.summaryProgressFill} />
            <Text style={styles.summaryBarPct}>{Math.round(summaryRatio * 100)}%</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.cycleRow} onPress={() => router.push('/settings/budget-cycle')}>
          <Text style={styles.cycleLabel}>Budget Cycle Start Day</Text>
          <View style={styles.cycleDayButton}>
            <Text style={styles.cycleDayText}>{cycleStartDay}</Text>
          </View>
        </TouchableOpacity>

        {categories.length === 0 ? (
          <Text style={styles.empty}>No categories found.</Text>
        ) : (
          <View style={styles.rowsCard}>
            {categories.map((category, index) => {
              const status = statusById[category.id];
              const hasLimit = category.monthly_budget > 0;
              const spent = status?.spent ?? 0;
              const fillRatio = hasLimit ? Math.min(spent / category.monthly_budget, 1) : 0;
              const usedPct = hasLimit ? Math.round(fillRatio * 100) : 0;

              return (
                <View key={category.id}>
                  {index > 0 && <View style={styles.rowSeparator} />}
                  <TouchableOpacity
                    activeOpacity={0.7}
                    style={styles.row}
                    onPress={() => router.push({ pathname: '/budget-edit', params: { categoryId: category.id } })}
                  >
                    <View style={[styles.iconBox, { backgroundColor: `${category.color}22` }]}>
                      <Text style={styles.iconEmoji}>{category.icon}</Text>
                    </View>
                    <View style={styles.rowMain}>
                      <View style={styles.rowTopLine}>
                        <Text style={styles.categoryName}>{category.name}</Text>
                        {hasLimit && <Text style={styles.usedPercent}>{usedPct}% used</Text>}
                      </View>
                      {hasLimit && (
                        <ProgressBar pct={fillRatio} color={progressColor(fillRatio, colors)} trackStyle={styles.rowProgressTrack} fillStyle={styles.rowProgressFill} />
                      )}
                    </View>
                    <View style={styles.rowRight}>
                      <Text style={styles.spentAmount}>{fmtPeso(spent)}</Text>
                      {hasLimit && <Text style={styles.ofAmount}>of {fmtPeso(category.monthly_budget)}</Text>}
                    </View>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}

        <Text style={styles.helperText}>Tap a category to edit its limit</Text>
      </ScrollView>
    );
  }

  return (
    <Host style={{ flex: 1 }} useViewportSizeMeasurement modifiers={[preferredColorScheme(resolvedScheme)]}>
      <NavigationStack>
        <Toolbar>
          <Form modifiers={[navigationTitle('Budgets')]}>
            <Section title="Overview">
              <HStack alignment="center" spacing={0}>
                <VStack alignment="leading" spacing={2} modifiers={[frame({ maxWidth: Infinity, alignment: 'leading' })]}>
                  <SwiftText modifiers={[foregroundStyle(totalSpent > cap && cap > 0 ? progressColor(summaryRatio, colors) : (PlatformColor('label') as any)), font({ size: 30, weight: 'heavy' })]}>
                    {fmtPeso(totalSpent)}
                  </SwiftText>
                  <SwiftText modifiers={[foregroundStyle({ type: 'hierarchical', style: 'secondary' }), font({ size: 13 })]}>
                    spent this cycle
                  </SwiftText>
                </VStack>
                {cap > 0 && (
                  <VStack alignment="trailing" spacing={2}>
                    <SwiftText modifiers={[foregroundStyle(PlatformColor('label') as any), font({ size: 13, weight: 'medium' })]}>
                      {fmtPeso(cap)}
                    </SwiftText>
                    <SwiftText modifiers={[foregroundStyle({ type: 'hierarchical', style: 'secondary' }), font({ size: 11 })]}>
                      cap
                    </SwiftText>
                  </VStack>
                )}
              </HStack>
              <ProgressView
                value={summaryRatio}
                modifiers={[tint(progressColor(summaryRatio, colors)), frame({ maxWidth: Infinity })]}
              >
                <SwiftText modifiers={[foregroundStyle({ type: 'hierarchical', style: 'secondary' }), font({ textStyle: 'caption' })]}>
                  {currentMonthLabel()}
                </SwiftText>
              </ProgressView>
            </Section>

            <Section title="Budget Cycle">
              <Button
                label={`Start Day Â· ${cycleStartDay}`}
                onPress={() => router.push('/settings/budget-cycle')}
                modifiers={[foregroundStyle(PlatformColor('label') as any)]}
              />
            </Section>

            {categories.length === 0 ? (
              <Section>
                <SwiftText modifiers={[foregroundStyle({ type: 'hierarchical', style: 'secondary' })]}>
                  No categories found.
                </SwiftText>
              </Section>
            ) : (
              <Section
                title="Categories"
                footer={
                  <SwiftText modifiers={[foregroundStyle({ type: 'hierarchical', style: 'tertiary' })]}>
                    Tap a category to edit its limit
                  </SwiftText>
                }
              >
                {categories.map((category) => {
                  const status = statusById[category.id];
                  const hasLimit = category.monthly_budget > 0;
                  const spent = status?.spent ?? 0;
                  const fillRatio = hasLimit ? Math.min(spent / category.monthly_budget, 1) : 0;

                  return (
                    <Button
                      key={category.id}
                      onPress={() => router.push({ pathname: '/budget-edit', params: { categoryId: category.id } })}
                      modifiers={[foregroundStyle(PlatformColor('label') as any), listRowSeparator('hidden')]}
                    >
                      <VStack alignment="leading" spacing={4}>
                        <HStack spacing={6}>
                          <SwiftText>{category.icon}</SwiftText>
                          <SwiftText modifiers={[frame({ maxWidth: Infinity, alignment: 'leading' })]}>{category.name}</SwiftText>
                          <SwiftText modifiers={[foregroundStyle({ type: 'hierarchical', style: 'secondary' })]}>
                            {fmtPeso(spent)}{hasLimit ? ` of ${fmtPeso(category.monthly_budget)}` : ''}
                          </SwiftText>
                        </HStack>
                        {hasLimit && (
                          <ProgressView
                            value={fillRatio}
                            modifiers={[tint(progressColor(fillRatio, colors)), frame({ maxWidth: Infinity })]}
                          />
                        )}
                      </VStack>
                    </Button>
                  );
                })}
              </Section>
            )}
          </Form>
          <Toolbar.Content>
            <ToolbarItem placement="topBarTrailing">
              <Button systemImage="plus" label="Add Expense" onPress={() => router.push('/add-expense')} modifiers={[tint(colors.brand)]} />
            </ToolbarItem>
          </Toolbar.Content>
        </Toolbar>
      </NavigationStack>
    </Host>
  );
}