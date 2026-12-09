import { useCallback, useState } from 'react';
import { Alert, Platform, PlatformColor, Pressable, SectionList, Text, View } from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Host, HStack, Spacer, List, Section, SwipeActions, Button, ContextMenu, NavigationStack, Toolbar, ToolbarItem, VStack, Text as SwiftText } from '@expo/ui/swift-ui';
import { navigationTitle, foregroundStyle, font, frame, tint, preferredColorScheme, background, clipShape, monospacedDigit } from '@expo/ui/swift-ui/modifiers';
import { useThemeColors, useAppearance } from '../../src/theme';
import { getDb } from '../../src/db';
import { listExpenses, softDeleteExpense, ExpenseRow } from '../../src/db/expenses';
import { listCategories, CategoryRow } from '../../src/db/categories';
import { fmtPeso, todayStr } from '../../src/utils/fmtPeso';
import { fmtDate } from '../../src/utils/fmtDate';
import { groupByDate } from '../../src/utils/groupByDate';
import { createStyles } from '../../src/screens/tabs/history.styles';

type SectionData = { title: string; data: ExpenseRow[] };

export default function HistoryScreen() {
  const colors = useThemeColors();
  const { resolvedScheme } = useAppearance();
  const styles = createStyles(colors);
  const [sections, setSections] = useState<SectionData[]>([]);
  const [categoriesById, setCategoriesById] = useState<Record<string, CategoryRow>>({});

  const today = todayStr();
  const currentMonthLabel = new Date().toLocaleDateString('en-PH', { month: 'long', year: 'numeric' });

  useFocusEffect(
    useCallback(() => {
      const db = getDb();
      const rawSections = groupByDate(listExpenses(db));
      setSections(rawSections.map((section) => ({ title: section.date, data: section.expenses })));
      const categoryList = listCategories(db);
      const byId: Record<string, CategoryRow> = {};
      for (const category of categoryList) {
        byId[category.id] = category;
      }
      setCategoriesById(byId);
    }, []),
  );

  function handleExpenseDelete(expense: ExpenseRow) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const db = getDb();
    softDeleteExpense(db, expense.id);
    const rawSections = groupByDate(listExpenses(db));
    setSections(rawSections.map((section) => ({ title: section.date, data: section.expenses })));
  }

  function handleExpensePressAndroid(expense: ExpenseRow) {
    const title = `${expense.merchant ?? expense.payment_method} — ${fmtPeso(expense.amount)}`;
    Alert.alert(title, undefined, [
      { text: 'Delete', style: 'destructive', onPress: () => handleExpenseDelete(expense) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

  if (Platform.OS === 'ios') {
    return (
      <Host style={{ flex: 1 }} useViewportSizeMeasurement modifiers={[preferredColorScheme(resolvedScheme)]}>
        <NavigationStack>
          <Toolbar>
            <List modifiers={[navigationTitle('History')]}>
              {sections.length === 0 ? (
                <Section>
                  <VStack alignment="center" spacing={8} modifiers={[frame({ maxWidth: Infinity })]}>
                    <SwiftText modifiers={[font({ size: 40 })]}>📋</SwiftText>
                    <SwiftText modifiers={[foregroundStyle(PlatformColor('label') as any), font({ size: 18, weight: 'bold' })]}>No expenses yet</SwiftText>
                    <SwiftText modifiers={[foregroundStyle({ type: 'hierarchical', style: 'secondary' }), font({ size: 14 })]}>Tap + to log one</SwiftText>
                  </VStack>
                </Section>
              ) : (
                sections.map((section) => {
                  return (
                    <Section key={section.title}>{section.data.map((expense) => {
                        const category = expense.category_id ? categoriesById[expense.category_id] : null;
                        return (
                        <SwipeActions key={expense.id}>
                          <SwipeActions.Actions edge="trailing">
                            <Button label="Delete" systemImage="trash" role="destructive" onPress={() => handleExpenseDelete(expense)} />
                          </SwipeActions.Actions>
                          <ContextMenu>
                            <ContextMenu.Items>
                              <Button label="Delete" systemImage="trash" role="destructive" onPress={() => handleExpenseDelete(expense)} />
                            </ContextMenu.Items>
                            <ContextMenu.Trigger>
                              <HStack spacing={14}>
                                <SwiftText
                                  modifiers={[
                                    font({ size: 20 }),
                                    frame({ width: 44, height: 44 }),
                                    background(`${category?.color ?? '#6B7280'}1F`),
                                    clipShape('roundedRectangle', 14),
                                  ]}
                                >
                                  {category?.icon ?? '📦'}
                                </SwiftText>
                                <VStack alignment="leading" spacing={2}>
                                  <SwiftText modifiers={[font({ size: 16, weight: 'medium' })]}>
                                    {expense.merchant ?? expense.payment_method}
                                  </SwiftText>
                                  <SwiftText modifiers={[font({ size: 12 }), foregroundStyle({ type: 'hierarchical', style: 'secondary' })]}>
                                    {`${expense.payment_method} · ${fmtDate(expense.date, today)}`}
                                  </SwiftText>
                                </VStack>
                                <Spacer />
                                <SwiftText modifiers={[font({ size: 16, weight: 'bold' }), monospacedDigit()]}>
                                  {fmtPeso(expense.amount)}
                                </SwiftText>
                              </HStack>
                            </ContextMenu.Trigger>
                          </ContextMenu>
                        </SwipeActions>
                        );
                      })}
                    </Section>
                  );
                })
              )}
            </List>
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

  return (
    <View style={styles.container}>
      <SectionList
        sections={sections}
        keyExtractor={(expense) => expense.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.largeHeader}>
            <Text style={styles.largeTitle}>History</Text>
            <Text style={styles.monthLabel}>{currentMonthLabel}</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyTitle}>No expenses yet</Text>
            <Text style={styles.emptySub}>Tap + to log one.</Text>
          </View>
        }
        renderItem={({ item: expense }) => {
          const category = expense.category_id ? categoriesById[expense.category_id] : null;
          return (
          <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            onPress={() => handleExpensePressAndroid(expense)}
          >
            <View
              style={[
                styles.categoryTile,
                { backgroundColor: `${category?.color ?? '#6B7280'}1F` },
              ]}
            >
              <Text style={styles.categoryEmoji}>
                {category?.icon ?? '📦'}
              </Text>
            </View>
            <View style={styles.rowMain}>
              <Text style={styles.merchant} numberOfLines={1}>
                {expense.merchant ?? expense.payment_method}
              </Text>
              <Text style={styles.meta} numberOfLines={1}>
                {expense.payment_method} · {fmtDate(expense.date, today)}
              </Text>
            </View>
            <Text style={styles.amount}>{fmtPeso(expense.amount)}</Text>
          </Pressable>
        );
        }}
      />
    </View>
  );
}
