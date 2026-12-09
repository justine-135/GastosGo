import { useCallback, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { getDb } from '../../src/db';
import { loadSettings, IncomeMode } from '../../src/db/settings';
import { getLatestCycleSnapshot, resetCurrentCycle, softDeleteCycleExpenses } from '../../src/db/cycleSnapshots';
import { listExpenses, ExpenseRow } from '../../src/db/expenses';
import { cycleStartDate } from '../../src/utils/cycleDate';
import { todayStr, fmtPeso } from '../../src/utils/fmtPeso';
import { useThemeColors } from '../../src/theme';
import { createStyles } from '../../src/screens/settings/reset-cycle.styles';

type Step = 'form' | 'expenses';

const parseAmount = (text: string) => Number(text.replace(/[^0-9.]/g, '')) || 0;

export default function ResetCycleScreen() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const [step, setStep] = useState<Step>('form');
  const [incomeMode, setIncomeMode] = useState<IncomeMode>('salary');
  const [cycleStart, setCycleStart] = useState('');
  const [salary, setSalary] = useState('');
  const [freelance, setFreelance] = useState('');
  const [expectedSavings, setExpectedSavings] = useState('');
  const [savingsTarget, setSavingsTarget] = useState('');
  const [currentCycleExpenses, setCurrentCycleExpenses] = useState<ExpenseRow[]>([]);

  useFocusEffect(
    useCallback(() => {
      const db = getDb();
      const settings = loadSettings(db);
      const start = cycleStartDate(todayStr(), settings.budgetCycleDay);
      const snapshot = getLatestCycleSnapshot(db);
      setCycleStart(start);
      setIncomeMode(settings.incomeMode);
      setSalary(String(snapshot?.monthly_salary ?? settings.monthlySalary));
      setFreelance(String(snapshot?.freelance_income ?? settings.freelanceIncome));
      setExpectedSavings(String(snapshot?.expected_savings ?? settings.expectedSavings));
      setSavingsTarget(String(snapshot?.savings_target ?? settings.savingsTarget));
      setStep('form');
    }, []),
  );

  const isTarget = incomeMode === 'target';

  function loadCurrentCycleExpenses(start: string) {
    setCurrentCycleExpenses(listExpenses(getDb(), start));
  }

  function applyReset() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    resetCurrentCycle(getDb(), {
      cycleStartDate: cycleStart,
      incomeMode,
      monthlySalary: parseAmount(salary),
      freelanceIncome: parseAmount(freelance),
      expectedSavings: parseAmount(expectedSavings),
      savingsTarget: parseAmount(savingsTarget),
      wipeExpenses: false,
    });
    loadCurrentCycleExpenses(cycleStart);
    setStep('expenses');
  }

  function clearExpenses() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    softDeleteCycleExpenses(getDb(), cycleStart);
    router.back();
  }

  function handleReviewChanges() {
    const snapshot = getLatestCycleSnapshot(getDb());
    const oldSalary = snapshot?.monthly_salary ?? 0;
    const oldFreelance = snapshot?.freelance_income ?? 0;
    const oldExpectedSavings = snapshot?.expected_savings ?? 0;
    const oldSavingsTarget = snapshot?.savings_target ?? 0;
    const oldSummary = isTarget
      ? `Savings Target: ${fmtPeso(oldSavingsTarget)}`
      : `Salary: ${fmtPeso(oldSalary)}${incomeMode === 'mixed' ? `\nFreelance: ${fmtPeso(oldFreelance)}` : ''}\nExpected Savings: ${fmtPeso(oldExpectedSavings)}`;
    const newSummary = isTarget
      ? `Savings Target: ${fmtPeso(parseAmount(savingsTarget))}`
      : `Salary: ${fmtPeso(parseAmount(salary))}${incomeMode === 'mixed' ? `\nFreelance: ${fmtPeso(parseAmount(freelance))}` : ''}\nExpected Savings: ${fmtPeso(parseAmount(expectedSavings))}`;

    Alert.alert(
      'Apply Reset?',
      `Current figures:\n${oldSummary}\n\nNew figures:\n${newSummary}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Apply Reset',
          style: 'destructive',
          onPress: applyReset,
        },
      ],
    );
  }

  const expenseTotal = currentCycleExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  function handleClearExpenses() {
    Alert.alert(
      'Clear All Expenses?',
      `This will send ${currentCycleExpenses.length} expense${currentCycleExpenses.length === 1 ? '' : 's'} (${fmtPeso(expenseTotal)}) to Recently Deleted. You can restore them within 30 days.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Expenses',
          style: 'destructive',
          onPress: clearExpenses,
        },
      ],
    );
  }

  if (Platform.OS === 'ios') {
    return (
      <ResetCycleIOS
        step={step}
        incomeMode={incomeMode}
        salary={salary}
        freelance={freelance}
        expectedSavings={expectedSavings}
        savingsTarget={savingsTarget}
        currentCycleExpenses={currentCycleExpenses}
        expenseTotal={expenseTotal}
        onSalaryChange={setSalary}
        onFreelanceChange={setFreelance}
        onExpectedSavingsChange={setExpectedSavings}
        onSavingsTargetChange={setSavingsTarget}
        onApplyReset={applyReset}
        onClearExpenses={clearExpenses}
        onDone={() => router.back()}
      />
    );
  }

  if (step === 'expenses') {
    return (
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.sectionLabel}>Income figures updated</Text>
          <Text style={styles.expenseCountText}>
            {currentCycleExpenses.length === 0
              ? 'No expenses logged this cycle.'
              : `You have ${currentCycleExpenses.length} expense${currentCycleExpenses.length === 1 ? '' : 's'} (${fmtPeso(expenseTotal)}) logged this cycle. Clear them too?`}
          </Text>
          {currentCycleExpenses.length > 0 && (
            <View style={styles.card}>
              {currentCycleExpenses.map((expense, index) => (
                <View key={expense.id} style={[styles.fieldRow, index === 0 && styles.fieldRowFirst]}>
                  <Text style={styles.fieldLabel}>{expense.date}</Text>
                  <Text style={styles.currencyPrefix}>{fmtPeso(expense.amount)}</Text>
                </View>
              ))}
            </View>
          )}
          {currentCycleExpenses.length > 0 && (
            <Pressable style={styles.destructiveButton} onPress={handleClearExpenses}>
              <Text style={styles.destructiveButtonLabel}>Clear Expenses</Text>
            </Pressable>
          )}
          <Pressable style={styles.skipButton} onPress={() => router.back()}>
            <Text style={styles.skipButtonLabel}>Done</Text>
          </Pressable>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionLabel}>Update figures for this cycle</Text>
        <View style={styles.card}>
          {!isTarget && (
            <>
              <View style={[styles.fieldRow, styles.fieldRowFirst]}>
                <Text style={styles.fieldLabel}>Monthly Salary</Text>
                <View style={styles.inputWrapper}>
                  <Text style={styles.currencyPrefix}>₱</Text>
                  <TextInput
                    style={styles.amountInput}
                    keyboardType="numeric"
                    value={salary}
                    onChangeText={setSalary}
                    placeholder="0"
                  />
                </View>
              </View>
              {incomeMode === 'mixed' && (
                <View style={styles.fieldRow}>
                  <Text style={styles.fieldLabel}>Freelance / Other</Text>
                  <View style={styles.inputWrapper}>
                    <Text style={styles.currencyPrefix}>₱</Text>
                    <TextInput
                      style={styles.amountInput}
                      keyboardType="numeric"
                      value={freelance}
                      onChangeText={setFreelance}
                      placeholder="0"
                    />
                  </View>
                </View>
              )}
              <View style={styles.fieldRow}>
                <Text style={styles.fieldLabel}>Expected Savings</Text>
                <View style={styles.inputWrapper}>
                  <Text style={styles.currencyPrefix}>₱</Text>
                  <TextInput
                    style={styles.amountInput}
                    keyboardType="numeric"
                    value={expectedSavings}
                    onChangeText={setExpectedSavings}
                    placeholder="0"
                  />
                </View>
              </View>
            </>
          )}
          {isTarget && (
            <View style={[styles.fieldRow, styles.fieldRowFirst]}>
              <Text style={styles.fieldLabel}>Savings Target</Text>
              <View style={styles.inputWrapper}>
                <Text style={styles.currencyPrefix}>₱</Text>
                <TextInput
                  style={styles.amountInput}
                  keyboardType="numeric"
                  value={savingsTarget}
                  onChangeText={setSavingsTarget}
                  placeholder="0"
                />
              </View>
            </View>
          )}
        </View>
        <Pressable style={styles.destructiveButton} onPress={handleReviewChanges}>
          <Text style={styles.destructiveButtonLabel}>Review Changes</Text>
        </Pressable>
        <Text style={styles.warningText}>
          Changes apply to the current cycle only. Past cycles are unaffected.
        </Text>
      </ScrollView>
    </View>
  );
}

interface ResetCycleIOSProps {
  step: Step;
  incomeMode: IncomeMode;
  salary: string;
  freelance: string;
  expectedSavings: string;
  savingsTarget: string;
  currentCycleExpenses: ExpenseRow[];
  expenseTotal: number;
  onSalaryChange: (v: string) => void;
  onFreelanceChange: (v: string) => void;
  onExpectedSavingsChange: (v: string) => void;
  onSavingsTargetChange: (v: string) => void;
  onApplyReset: () => void;
  onClearExpenses: () => void;
  onDone: () => void;
}

function ResetCycleIOS({
  step,
  incomeMode,
  salary,
  freelance,
  expectedSavings,
  savingsTarget,
  currentCycleExpenses,
  expenseTotal,
  onSalaryChange,
  onFreelanceChange,
  onExpectedSavingsChange,
  onSavingsTargetChange,
  onApplyReset,
  onClearExpenses,
  onDone,
}: ResetCycleIOSProps) {
  const colors = useThemeColors();
  const {
    Host,
    Form,
    Section,
    List,
    Text: SwiftText,
    TextField,
    Button,
    ConfirmationDialog,
  } = require('@expo/ui/swift-ui');
  const { useNativeState } = require('@expo/ui/swift-ui');
  const { foregroundStyle } = require('@expo/ui/swift-ui/modifiers');

  const [showApplyDialog, setShowApplyDialog] = useState(false);
  const [showClearDialog, setShowClearDialog] = useState(false);

  const salaryState = useNativeState(salary);
  const freelanceState = useNativeState(freelance);
  const expectedSavingsState = useNativeState(expectedSavings);
  const savingsTargetState = useNativeState(savingsTarget);

  const isTarget = incomeMode === 'target';

  if (step === 'expenses') {
    return (
      <Host useViewportSizeMeasurement seedColor={colors.brand} style={{ flex: 1 }}>
        <Form>
          <Section title="Income figures updated">
            <SwiftText>
              {currentCycleExpenses.length === 0
                ? 'No expenses logged this cycle.'
                : `You have ${currentCycleExpenses.length} expense${currentCycleExpenses.length === 1 ? '' : 's'} (${fmtPeso(expenseTotal)}) logged this cycle. Clear them too?`}
            </SwiftText>
          </Section>

          {currentCycleExpenses.length > 0 && (
            <Section>
              {currentCycleExpenses.map((expense) => (
                <SwiftText key={expense.id}>{`${expense.date}  ${fmtPeso(expense.amount)}`}</SwiftText>
              ))}
            </Section>
          )}

          {currentCycleExpenses.length > 0 && (
            <Section>
              <ConfirmationDialog
                title="Clear All Expenses?"
                isPresented={showClearDialog}
                onIsPresentedChange={setShowClearDialog}
              >
                <ConfirmationDialog.Trigger>
                  <Button
                    role="destructive"
                    label="Clear Expenses"
                    onPress={() => setShowClearDialog(true)}
                  />
                </ConfirmationDialog.Trigger>
                <ConfirmationDialog.Message>
                  <SwiftText>
                    {`This will send ${currentCycleExpenses.length} expense${currentCycleExpenses.length === 1 ? '' : 's'} (${fmtPeso(expenseTotal)}) to Recently Deleted. You can restore them within 30 days.`}
                  </SwiftText>
                </ConfirmationDialog.Message>
                <ConfirmationDialog.Actions>
                  <Button role="destructive" label="Clear Expenses" onPress={onClearExpenses} />
                  <Button role="cancel" label="Cancel" />
                </ConfirmationDialog.Actions>
              </ConfirmationDialog>
            </Section>
          )}

          <Section>
            <Button label="Done" onPress={onDone} />
          </Section>
        </Form>
      </Host>
    );
  }

  return (
    <Host useViewportSizeMeasurement seedColor={colors.brand} style={{ flex: 1 }}>
      <Form>
        <Section title="Update figures for this cycle">
          {!isTarget && (
            <>
              <TextField
                placeholder="Monthly Salary"
                text={salaryState}
                onTextChange={onSalaryChange}
              />
              {incomeMode === 'mixed' && (
                <TextField
                  placeholder="Freelance / Other"
                  text={freelanceState}
                  onTextChange={onFreelanceChange}
                />
              )}
              <TextField
                placeholder="Expected Savings"
                text={expectedSavingsState}
                onTextChange={onExpectedSavingsChange}
              />
            </>
          )}
          {isTarget && (
            <TextField
              placeholder="Savings Target"
              text={savingsTargetState}
              onTextChange={onSavingsTargetChange}
            />
          )}
        </Section>

        <Section footer={<SwiftText>Changes apply to the current cycle only. Past cycles are unaffected.</SwiftText>}>
          <ConfirmationDialog
            title="Apply Reset?"
            isPresented={showApplyDialog}
            onIsPresentedChange={setShowApplyDialog}
          >
            <ConfirmationDialog.Trigger>
              <Button
                role="destructive"
                label="Review Changes"
                onPress={() => setShowApplyDialog(true)}
              />
            </ConfirmationDialog.Trigger>
            <ConfirmationDialog.Actions>
              <Button role="destructive" label="Apply Reset" onPress={onApplyReset} />
              <Button role="cancel" label="Cancel" />
            </ConfirmationDialog.Actions>
          </ConfirmationDialog>
        </Section>
      </Form>
    </Host>
  );
}
