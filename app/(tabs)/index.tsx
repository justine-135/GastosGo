import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Animated, Platform, PlatformColor, Pressable, ScrollView, Text, TouchableOpacity, View, ViewStyle } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import * as Haptics from 'expo-haptics';
import {
  Button,
  ConfirmationDialog,
  Form,
  Host,
  HStack,
  NavigationStack,
  ProgressView,
  Section,
  Spacer,
  SwipeActions,
  Text as SwiftText,
  Toolbar,
  ToolbarItem,
  VStack,
} from '@expo/ui/swift-ui';
import { font, foregroundStyle, frame, buttonStyle, listRowSeparator, navigationTitle, preferredColorScheme, tint } from '@expo/ui/swift-ui/modifiers';
import { setOnExpenseSaved, notifyExpenseSaved } from '../../src/lib/expenseSavedBridge';
import { getDb } from '../../src/db';
import { listExpenses, softDeleteExpense, ExpenseRow } from '../../src/db/expenses';
import { listCategories, CategoryRow } from '../../src/db/categories';
import { loadSettings, AppSettings } from '../../src/db/settings';
import { getLatestCycleSnapshot } from '../../src/db/cycleSnapshots';
import { listUpcomingRules, RecurringRuleRow, markAsPaid, skipRule } from '../../src/db/recurringRules';
import { computeMissedCount } from '../../src/utils/computeNextDueDate';
import { cycleStartDate } from '../../src/utils/cycleDate';
import { computeGap, GapResult } from '../../src/utils/computeGap';
import { remainingSpendable, spendingCap, budgetedSpent } from '../../src/utils/computeSpendingCap';
import { fmtPeso, todayStr } from '../../src/utils/fmtPeso';
import { fmtDate } from '../../src/utils/fmtDate';
import { useThemeColors, useAppearance } from '../../src/theme';
import { createStyles } from '../../src/screens/tabs/index.styles';

interface HomeData {
  gap: GapResult;
  income: number;
  totalExpenses: number;
  spendable: number | null;
  cap: number;
  categories: CategoryRow[];
  expenses: ExpenseRow[];
  categoriesById: Record<string, CategoryRow>;
  settings: AppSettings;
  upcomingRules: RecurringRuleRow[];
}

function deriveIncome(settings: AppSettings): number {
  if (settings.incomeMode === 'salary') return settings.monthlySalary;
  if (settings.incomeMode === 'mixed') return settings.monthlySalary + settings.freelanceIncome;
  return settings.savingsTarget;
}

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

function useEnterAnimation(delay: number) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(16)).current;
  const scale = useRef(new Animated.Value(0.98)).current;
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 500, delay, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 500, delay, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 500, delay, useNativeDriver: true }),
    ]).start();
  }, [delay, opacity, translateY, scale]);

  return { opacity, transform: [{ translateY }, { scale }] };
}

function AndroidHomeScreen({ homeData, today, onDelete, onMarkAsPaid, onSkip }: {
  homeData: HomeData;
  today: string;
  onDelete: (expense: ExpenseRow) => void;
  onMarkAsPaid: (ruleId: string) => void;
  onSkip: (ruleId: string) => void;
}) {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const { gap, income, totalExpenses, spendable, cap, categories, expenses, categoriesById, upcomingRules } = homeData;
  const isOnTrack = gap.onTrack;
  const heroColor = isOnTrack ? colors.green : colors.red;
  const ringColor = isOnTrack ? colors.green : colors.red;

  const budgetedCategories = categories.filter(c => c.monthly_budget > 0);
  const categoryStatuses = budgetedSpent(expenses, categories);
  const recentExpenses = expenses.slice(0, 5);
  const spentSoFar = cap - (spendable ?? 0);
  const capPct = cap > 0 ? Math.min(1, spentSoFar / cap) : 0;
  const barFillColor = capPct >= 1 ? colors.red : capPct >= 0.75 ? colors.amber : colors.green;

  const gapAnim = useEnterAnimation(60);
  const capAnim = useEnterAnimation(120);
  const billsAnim = useEnterAnimation(180);

  function dueLabel(nextDueDate: string): { text: string; color: string } {
    if (nextDueDate < today) return { text: 'Overdue', color: colors.red };
    if (nextDueDate === today) return { text: 'Due today', color: colors.amber };
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().slice(0, 10);
    if (nextDueDate === tomorrowStr) return { text: 'Tomorrow', color: colors.navy };
    return { text: fmtDate(nextDueDate, today), color: colors.gray };
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.largeTitle}>Home</Text>
      <Animated.View style={[styles.gapCard, gapAnim]}>
        <View style={[styles.gapRing, { borderColor: ringColor }]} />
        <View style={[styles.gapDot, { backgroundColor: ringColor }]} />

        <Text style={styles.gapLabel}>SAVINGS GAP</Text>
        <Text style={[styles.gapAmount, { color: heroColor }]}>
          {gap.gap < 0 ? '−' : ''}{fmtPeso(Math.abs(gap.gap))}
        </Text>

        <View style={[styles.statusPill, { backgroundColor: isOnTrack ? colors.greenBg : colors.redBg }]}>
          <Text style={[styles.statusPillText, { color: isOnTrack ? colors.green : colors.red }]}>
            {isOnTrack ? '✓ On Track' : '⚠ At Risk'}
          </Text>
        </View>
        <Text style={styles.gapDescription}>
          {isOnTrack
            ? 'You are within your savings target this cycle.'
            : 'Your spending exceeds your savings target.'}
        </Text>

        <View style={styles.detailRows}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Income</Text>
            <Text style={styles.detailValue}>{fmtPeso(income)}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Spent</Text>
            <Text style={styles.detailValue}>{fmtPeso(totalExpenses)}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Expected Savings</Text>
            <Text style={styles.detailValue}>{fmtPeso(gap.expectedSavings)}</Text>
          </View>
        </View>
      </Animated.View>

      {spendable !== null && (
        <Animated.View style={[styles.capCard, capAnim]}>
          <View style={styles.capArc} />

          <View style={styles.capHeaderRow}>
            <Text style={styles.capCardLabel}>SPENDING CAP</Text>
            <Text style={styles.capHeaderMeta}>
              <Text style={styles.capHeaderMetaValue}>{fmtPeso(cap)}</Text>
              {' cap'}
            </Text>
          </View>

          <Text style={[styles.capAmount, spendable < 0 && { color: colors.red }]}>{fmtPeso(spendable)}</Text>
          <Text style={styles.capSubLabel}>remaining this cycle</Text>

          <View style={styles.capBarRow}>
            <ProgressBar pct={capPct} color={barFillColor} trackStyle={styles.progressTrack} fillStyle={styles.progressFill} />
            <Text style={styles.capBarPct}>{Math.round(capPct * 100)}%</Text>
          </View>

          {budgetedCategories.map((category, index) => {
            const statusEntry = categoryStatuses.find(s => s.categoryId === category.id);
            const spent = statusEntry?.spent ?? 0;
            const remaining = category.monthly_budget - spent;
            const catPct = category.monthly_budget > 0 ? Math.min(1, spent / category.monthly_budget) : 0;
            const catFill = catPct >= 1 ? colors.red : catPct >= 0.75 ? colors.amber : colors.green;
            return (
              <View key={category.id} style={[styles.catRow, index === 0 && styles.catRowFirst]}>
                <View style={[styles.catIconBox, { backgroundColor: `${category.color}18` }]}>
                  <Text style={styles.catEmoji}>{category.icon}</Text>
                </View>
                <View style={styles.catRowMain}>
                  <View style={styles.catRowTop}>
                    <Text style={styles.catName} numberOfLines={1}>{category.name}</Text>
                    <Text style={[styles.catRemaining, remaining < 0 && { color: colors.red }]}>
                      {fmtPeso(remaining)}
                    </Text>
                  </View>
                  <ProgressBar pct={catPct} color={catFill} trackStyle={styles.catBarTrack} fillStyle={styles.catBarFill} />
                </View>
              </View>
            );
          })}
        </Animated.View>
      )}

      <Animated.View style={[styles.billsCard, billsAnim]}>
        <View style={styles.billsHeader}>
          <Text style={styles.billsHeaderTitle}>Upcoming Bills</Text>
          <Pressable onPress={() => router.push('/recurring-rules')}>
            <Text style={styles.billsSeeAll}>See All</Text>
          </Pressable>
        </View>
        {upcomingRules.length === 0 ? (
          <Pressable style={styles.billsEmpty} onPress={() => router.push('/recurring-rules')}>
            <Text style={styles.billsEmptyEmoji}>🔁</Text>
            <Text style={styles.billsEmptyText}>No upcoming bills</Text>
            <Text style={styles.billsEmptyMeta}>Tap to manage recurring rules →</Text>
          </Pressable>
        ) : (
          upcomingRules.map((rule, index) => {
            const category = rule.category_id ? categoriesById[rule.category_id] : undefined;
            const iconBg = `${category?.color ?? '#8E8E93'}22`;
            const due = dueLabel(rule.next_due_date);
            const missedCount = computeMissedCount(rule.next_due_date, today, rule.recurrence_day, rule.frequency);
            return (
              <View key={rule.id} style={[styles.billRow, index > 0 && styles.billRowSep]}>
                <View style={[styles.billIcon, { backgroundColor: iconBg }]}>
                  <Text style={styles.expenseEmoji}>{category?.icon ?? '📦'}</Text>
                </View>
                <View style={styles.billMain}>
                  <Text style={styles.billName}>{rule.name}</Text>
                  <View style={styles.billMeta}>
                    <Text style={[styles.billDueLabel, { color: due.color }]}>{due.text}</Text>
                    {missedCount > 0 && (
                      <View style={styles.missedBadge}>
                        <Text style={styles.missedBadgeText}>{missedCount} missed</Text>
                      </View>
                    )}
                  </View>
                </View>
                <Text style={styles.billAmount}>{fmtPeso(rule.amount)}</Text>
                <View style={styles.billActions}>
                  <Pressable style={styles.billPayButton} onPress={() => onMarkAsPaid(rule.id)}>
                    <Text style={styles.billPayText}>Pay</Text>
                  </Pressable>
                  <Pressable style={styles.billSkipButton} onPress={() => onSkip(rule.id)}>
                    <Text style={styles.billSkipText}>Skip</Text>
                  </Pressable>
                </View>
              </View>
            );
          })
        )}
      </Animated.View>

      <Text style={styles.recentHeader}>Recent</Text>

      <View style={styles.recentCard}>
        {recentExpenses.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>📋</Text>
            <Text style={styles.emptyTitle}>No expenses yet</Text>
            <Text style={styles.emptyMeta}>Tap + to log one.</Text>
          </View>
        ) : (
          recentExpenses.map((expense, index) => {
            const category = expense.category_id ? categoriesById[expense.category_id] : undefined;
            const iconBg = `${category?.color ?? '#8E8E93'}22`;
            return (
              <TouchableOpacity
                key={expense.id}
                onLongPress={() => onDelete(expense)}
                activeOpacity={0.7}
              >
                <View style={[styles.expenseRow, index < recentExpenses.length - 1 && styles.expenseRowSep]}>
                  <View style={[styles.expenseIcon, { backgroundColor: iconBg }]}>
                    <Text style={styles.expenseEmoji}>{category?.icon ?? '📦'}</Text>
                  </View>
                  <View style={styles.expenseMain}>
                    <Text style={styles.expenseName}>{category?.name ?? 'Uncategorized'}</Text>
                    <Text style={styles.expenseMeta}>{fmtDate(expense.date, today)}</Text>
                  </View>
                  <Text style={styles.expenseAmount}>−{fmtPeso(expense.amount)}</Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </View>

      <View style={styles.bottomPad} />
    </ScrollView>
  );
}

function IOSHomeScreen({ homeData, today, onDeleteConfirmed, onMarkAsPaid, onSkip }: {
  homeData: HomeData;
  today: string;
  onDeleteConfirmed: (expense: ExpenseRow) => void;
  onMarkAsPaid: (ruleId: string) => void;
  onSkip: (ruleId: string) => void;
}) {
  const colors = useThemeColors();
  const { resolvedScheme } = useAppearance();
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const pendingExpense = homeData.expenses.find(e => e.id === pendingDeleteId) ?? null;

  const { gap, income, totalExpenses, spendable, cap, categories, expenses, categoriesById, upcomingRules } = homeData;
  const isOnTrack = gap.onTrack;
  const statusColor = isOnTrack ? colors.green : colors.red;

  const budgetedCategories = categories.filter(cat => cat.monthly_budget > 0);
  const categoryStatuses = budgetedSpent(expenses, categories);
  const recentExpenses = expenses.slice(0, 5);
  const spentSoFar = cap - (spendable ?? 0);
  const capPct = cap > 0 ? Math.min(1, spentSoFar / cap) : 0;
  const capBarColor = capPct >= 1 ? colors.red : capPct >= 0.75 ? colors.amber : colors.green;

  function dueLabel(nextDueDate: string): { text: string; color: string } {
    if (nextDueDate < today) return { text: 'Overdue', color: colors.red };
    if (nextDueDate === today) return { text: 'Due today', color: colors.amber };
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().slice(0, 10);
    if (nextDueDate === tomorrowStr) return { text: 'Tomorrow', color: colors.navy };
    return { text: fmtDate(nextDueDate, today), color: colors.gray };
  }

  return (
    <Host style={{ flex: 1 }} useViewportSizeMeasurement modifiers={[preferredColorScheme(resolvedScheme)]}>
      <ConfirmationDialog
        title="Delete Expense"
        isPresented={pendingDeleteId !== null}
        onIsPresentedChange={shown => { if (!shown) setPendingDeleteId(null); }}
      >
        <ConfirmationDialog.Message>
          <SwiftText>Move this expense to Recently Deleted?</SwiftText>
        </ConfirmationDialog.Message>
        <ConfirmationDialog.Actions>
          <Button
            label="Delete"
            role="destructive"
            onPress={() => {
              if (pendingExpense) onDeleteConfirmed(pendingExpense);
              setPendingDeleteId(null);
            }}
          />
          <Button label="Cancel" role="cancel" onPress={() => setPendingDeleteId(null)} />
        </ConfirmationDialog.Actions>
      </ConfirmationDialog>
      <NavigationStack>
        <Toolbar>
          <Form modifiers={[navigationTitle('Home')]}>
            <Section title="Savings Gap">
              <VStack alignment="leading" spacing={4}>
                <SwiftText modifiers={[foregroundStyle(statusColor), font({ size: 13, weight: 'semibold' })]}>
                  {isOnTrack ? '✓ On Track' : '⚠ At Risk'}
                </SwiftText>
                <SwiftText modifiers={[foregroundStyle(statusColor), font({ size: 40, weight: 'heavy' })]}>
                  {gap.gap < 0 ? '−' : ''}{fmtPeso(Math.abs(gap.gap))}
                </SwiftText>
                <SwiftText modifiers={[foregroundStyle({ type: 'hierarchical', style: 'secondary' }), font({ size: 13 })]}>
                  {isOnTrack
                    ? 'You are within your savings target this cycle.'
                    : 'Your spending exceeds your savings target.'}
                </SwiftText>
              </VStack>
              <HStack>
                <SwiftText modifiers={[foregroundStyle({ type: 'hierarchical', style: 'secondary' }), font({ size: 13 })]}>Income</SwiftText>
                <SwiftText modifiers={[foregroundStyle(PlatformColor('label')), font({ size: 14, weight: 'semibold' })]}>
                  {fmtPeso(income)}
                </SwiftText>
              </HStack>
              <HStack>
                <SwiftText modifiers={[foregroundStyle({ type: 'hierarchical', style: 'secondary' }), font({ size: 13 })]}>Spent</SwiftText>
                <SwiftText modifiers={[foregroundStyle(PlatformColor('label')), font({ size: 14, weight: 'semibold' })]}>
                  {fmtPeso(totalExpenses)}
                </SwiftText>
              </HStack>
              <HStack>
                <SwiftText modifiers={[foregroundStyle({ type: 'hierarchical', style: 'secondary' }), font({ size: 13 })]}>Expected Savings</SwiftText>
                <SwiftText modifiers={[foregroundStyle(PlatformColor('label')), font({ size: 14, weight: 'semibold' })]}>
                  {fmtPeso(gap.expectedSavings)}
                </SwiftText>
              </HStack>
            </Section>

            {spendable !== null && (
              <Section title="Spending Cap">
                <VStack alignment="leading" spacing={8}>
                  <HStack alignment="center" spacing={0}>
                    <VStack alignment="leading" spacing={2} modifiers={[frame({ maxWidth: Infinity, alignment: 'leading' })]}>
                      <SwiftText modifiers={[foregroundStyle(spendable < 0 ? colors.red : (PlatformColor('label') as any)), font({ size: 30, weight: 'heavy' })]}>
                        {fmtPeso(spendable)}
                      </SwiftText>
                      <SwiftText modifiers={[foregroundStyle({ type: 'hierarchical', style: 'secondary' }), font({ size: 13 })]}>
                        remaining this cycle
                      </SwiftText>
                    </VStack>
                    <VStack alignment="trailing" spacing={2}>
                      <SwiftText modifiers={[foregroundStyle(PlatformColor('label') as any), font({ size: 13, weight: 'medium' })]}>
                        {fmtPeso(cap)}
                      </SwiftText>
                      <SwiftText modifiers={[foregroundStyle({ type: 'hierarchical', style: 'secondary' }), font({ size: 11 })]}>
                        cap
                      </SwiftText>
                    </VStack>
                  </HStack>
                  <ProgressView value={capPct} modifiers={[tint(capBarColor), frame({ maxWidth: Infinity })]} />
                </VStack>
                {budgetedCategories.map(category => {
                  const statusEntry = categoryStatuses.find(s => s.categoryId === category.id);
                  const spent = statusEntry?.spent ?? 0;
                  const remaining = category.monthly_budget - spent;
                  const catPct = category.monthly_budget > 0 ? Math.min(1, spent / category.monthly_budget) : 0;
                  const catFill = catPct >= 1 ? colors.red : catPct >= 0.75 ? colors.amber : colors.green;
                  return (
                    <VStack key={category.id} alignment="leading" spacing={4}>
                      <HStack alignment="center" spacing={6}>
                        <SwiftText modifiers={[font({ size: 15 })]}>{category.icon}</SwiftText>
                        <SwiftText modifiers={[foregroundStyle(PlatformColor('label')), font({ size: 13, weight: 'medium' }), frame({ maxWidth: Infinity, alignment: 'leading' })]}>{category.name}</SwiftText>
                        <SwiftText modifiers={[foregroundStyle(remaining < 0 ? colors.red : PlatformColor('label') as any), font({ size: 13, weight: 'semibold' })]}>
                          {fmtPeso(remaining)}
                        </SwiftText>
                      </HStack>
                      <ProgressView value={catPct} modifiers={[tint(catFill), frame({ maxWidth: Infinity })]} />
                    </VStack>
                  );
                })}
              </Section>
            )}

            <Section
              header={
                <HStack>
                  <SwiftText modifiers={[foregroundStyle({ type: 'hierarchical', style: 'secondary' }), font({ size: 12, weight: 'semibold' })]}>UPCOMING BILLS</SwiftText>
                  <Spacer />
                  <Button
                    label="See All"
                    onPress={() => router.push('/recurring-rules')}
                    modifiers={[buttonStyle('borderless'), tint(colors.brand)]}
                  />
                </HStack>
              }
            >
              {upcomingRules.length === 0 ? (
                <VStack alignment="center" spacing={4} modifiers={[frame({ maxWidth: Infinity })]}>
                  <SwiftText modifiers={[font({ size: 28 })]}>🔁</SwiftText>
                  <SwiftText modifiers={[foregroundStyle(PlatformColor('label')), font({ size: 15, weight: 'semibold' })]}>No upcoming bills</SwiftText>
                  <SwiftText modifiers={[foregroundStyle({ type: 'hierarchical', style: 'secondary' }), font({ size: 13 })]}>
                    Tap to manage recurring rules →
                  </SwiftText>
                </VStack>
              ) : (
                upcomingRules.map(rule => {
                  const category = rule.category_id ? categoriesById[rule.category_id] : undefined;
                  const due = dueLabel(rule.next_due_date);
                  const missedCount = computeMissedCount(rule.next_due_date, today, rule.recurrence_day, rule.frequency);
                  return (
                    <HStack key={rule.id} alignment="center" spacing={8}>
                      <SwiftText modifiers={[font({ size: 20 })]}>{category?.icon ?? '📦'}</SwiftText>
                      <VStack alignment="leading" spacing={2} modifiers={[frame({ maxWidth: Infinity })]}>
                        <SwiftText modifiers={[foregroundStyle(PlatformColor('label')), font({ size: 14, weight: 'medium' })]}>{rule.name}</SwiftText>
                        <HStack spacing={6}>
                          <SwiftText modifiers={[foregroundStyle(due.color), font({ size: 12, weight: 'medium' })]}>{due.text}</SwiftText>
                          {missedCount > 0 && (
                            <SwiftText modifiers={[foregroundStyle(colors.red), font({ size: 10, weight: 'bold' })]}>
                              {missedCount} missed
                            </SwiftText>
                          )}
                        </HStack>
                      </VStack>
                      <SwiftText modifiers={[foregroundStyle(PlatformColor('label')), font({ size: 14, weight: 'semibold' })]}>{fmtPeso(rule.amount)}</SwiftText>
                      <Button
                        label="Pay"
                        onPress={() => onMarkAsPaid(rule.id)}
                        modifiers={[buttonStyle('bordered'), tint(colors.brand)]}
                      />
                      <Button
                        label="Skip"
                        onPress={() => onSkip(rule.id)}
                        modifiers={[buttonStyle('bordered')]}
                      />
                    </HStack>
                  );
                })
              )}
            </Section>

            <Section
              header={
                <HStack>
                  <SwiftText modifiers={[foregroundStyle({ type: 'hierarchical', style: 'secondary' }), font({ size: 12, weight: 'semibold' })]}>RECENT</SwiftText>
                  <Spacer />
                  {recentExpenses.length > 0 && (
                    <Button
                      label="See All"
                      onPress={() => router.push('/history')}
                      modifiers={[buttonStyle('borderless'), tint(colors.brand)]}
                    />
                  )}
                </HStack>
              }
            >
              {recentExpenses.length === 0 ? (
                <VStack alignment="center" spacing={8} modifiers={[frame({ maxWidth: Infinity })]}>
                  <SwiftText modifiers={[font({ size: 40 })]}>📋</SwiftText>
                  <SwiftText modifiers={[foregroundStyle(PlatformColor('label')), font({ size: 18, weight: 'bold' })]}>No expenses yet</SwiftText>
                  <SwiftText modifiers={[foregroundStyle({ type: 'hierarchical', style: 'secondary' }), font({ size: 14 })]}>Tap + to log one</SwiftText>
                </VStack>
              ) : (
                recentExpenses.map(expense => {
                  const category = expense.category_id ? categoriesById[expense.category_id] : undefined;
                  return (
                    <SwipeActions key={expense.id}>
                      <SwipeActions.Actions edge="trailing">
                        <Button
                          label="Delete"
                          systemImage="trash"
                          role="destructive"
                          onPress={() => setPendingDeleteId(expense.id)}
                        />
                      </SwipeActions.Actions>
                      <HStack alignment="center" spacing={12} modifiers={[frame({ maxWidth: Infinity })]}>
                        <SwiftText modifiers={[font({ size: 20 })]}>{category?.icon ?? '📦'}</SwiftText>
                        <VStack alignment="leading" spacing={2} modifiers={[frame({ maxWidth: Infinity })]}>
                          <SwiftText modifiers={[foregroundStyle(PlatformColor('label')), font({ size: 15, weight: 'medium' })]}>
                            {category?.name ?? 'Uncategorized'}
                          </SwiftText>
                          <SwiftText modifiers={[foregroundStyle({ type: 'hierarchical', style: 'secondary' }), font({ size: 12 })]}>
                            {fmtDate(expense.date, today)}
                          </SwiftText>
                        </VStack>
                        <SwiftText modifiers={[foregroundStyle(PlatformColor('label')), font({ size: 15, weight: 'semibold' })]}>
                          −{fmtPeso(expense.amount)}
                        </SwiftText>
                      </HStack>
                    </SwipeActions>
                  );
                })
              )}
            </Section>
          </Form>
          <Toolbar.Content>
            <ToolbarItem placement="topBarTrailing">
              <Button
                systemImage="plus"
                label="Add Expense"
                onPress={() => router.push('/add-expense')}
                modifiers={[tint(colors.brand)]}
              />
            </ToolbarItem>
          </Toolbar.Content>
        </Toolbar>
      </NavigationStack>
    </Host>
  );
}

export default function HomeScreen() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const [homeData, setHomeData] = useState<HomeData | null>(null);

  const reload = useCallback(() => {
    const db = getDb();
    const settings = loadSettings(db);
    const today = todayStr();
    const since = cycleStartDate(today, settings.budgetCycleDay);
    const loaded = listExpenses(db, since);
    const allCategories = listCategories(db);
    const byId: Record<string, CategoryRow> = {};
    for (const category of allCategories) byId[category.id] = category;
    const snapshot = getLatestCycleSnapshot(db);
    const totalExpenses = loaded.reduce((sum, e) => sum + e.amount, 0);
    const gapInput = snapshot
      ? {
          incomeMode: snapshot.income_mode,
          monthlySalary: snapshot.monthly_salary,
          freelanceIncome: snapshot.freelance_income,
          expectedSavings: snapshot.expected_savings,
          savingsTarget: snapshot.savings_target,
          totalExpenses,
        }
      : { ...settings, totalExpenses };
    const gap = computeGap(gapInput);
    const hasBudgetedCategories = allCategories.some(c => c.monthly_budget > 0);
    const spendable = hasBudgetedCategories
      ? remainingSpendable(allCategories, loaded, settings.budgetCycleDay)
      : null;
    const capTotal = spendingCap(allCategories);
    const upcomingRules = listUpcomingRules(db, today);
    setHomeData({
      gap,
      income: deriveIncome(settings),
      totalExpenses,
      spendable,
      cap: capTotal,
      categories: allCategories,
      expenses: loaded,
      categoriesById: byId,
      settings,
      upcomingRules,
    });
  }, []);

  useFocusEffect(reload);

  useEffect(() => {
    setOnExpenseSaved(reload);
    return () => setOnExpenseSaved(null);
  }, [reload]);

  const today = todayStr();

  if (!homeData) return <View style={styles.container} />;

  function handleDeleteConfirmed(expense: ExpenseRow) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    softDeleteExpense(getDb(), expense.id);
    reload();
  }

  function handleDeleteAndroid(expense: ExpenseRow) {
    Alert.alert('Delete Expense', 'Move this expense to Recently Deleted?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          softDeleteExpense(getDb(), expense.id);
          reload();
        },
      },
    ]);
  }

  function handleMarkAsPaid(ruleId: string) {
    markAsPaid(getDb(), ruleId);
    reload();
    notifyExpenseSaved();
  }

  function handleSkip(ruleId: string) {
    skipRule(getDb(), ruleId);
    reload();
  }

  if (Platform.OS === 'ios') {
    return (
      <IOSHomeScreen
        homeData={homeData}
        today={today}
        onDeleteConfirmed={handleDeleteConfirmed}
        onMarkAsPaid={handleMarkAsPaid}
        onSkip={handleSkip}
      />
    );
  }

  return (
    <AndroidHomeScreen
      homeData={homeData}
      today={today}
      onDelete={handleDeleteAndroid}
      onMarkAsPaid={handleMarkAsPaid}
      onSkip={handleSkip}
    />
  );
}