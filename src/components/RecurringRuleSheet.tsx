import { useEffect, useMemo, useState } from 'react';
import { Platform, ScrollView, Text, View, Pressable, Keyboard, Animated, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { getDb } from '../db';
import {
  getRule,
  insertRule,
  updateRule,
  deleteRule,
  deactivateRule,
  activateRule,
} from '../db/recurringRules';
import { listCategories } from '../db/categories';
import { lightColors as colors } from '../theme/colors';

const PAYMENT_METHODS = ['Cash', 'GCash', 'Card', 'Others'];
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHLY_DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

interface RecurringRuleSheetProps {
  editRuleId?: string;
}

export function RecurringRuleSheet({ editRuleId }: RecurringRuleSheetProps) {
  if (Platform.OS === 'ios') {
    return <RecurringRuleSheetiOS editRuleId={editRuleId} />;
  }
  return <RecurringRuleSheetAndroid editRuleId={editRuleId} />;
}

function RecurringRuleSheetiOS({ editRuleId }: RecurringRuleSheetProps) {
  const {
    Host,
    Form,
    Section,
    TextField,
    Picker,
    Button,
    Text: SwiftText,
    NavigationStack,
    NavigationLink,
    NavigationDestination,
    ConfirmationDialog,
    useNativeState,
  } = require('@expo/ui/swift-ui');
  const {
    buttonStyle,
    tint,
    disabled,
    pickerStyle,
    tag,
    keyboardType,
    autocorrectionDisabled,
    navigationTitle,
    navigationBarTitleDisplayMode,
  } = require('@expo/ui/swift-ui/modifiers');

  const router = useRouter();
  const categories = useMemo(() => listCategories(getDb()), []);
  const editRule = useMemo(
    () => (editRuleId ? getRule(getDb(), editRuleId) : undefined),
    [editRuleId],
  );

  const ruleNameState = useNativeState('');
  const amountState = useNativeState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [frequency, setFrequency] = useState<'monthly' | 'weekly'>('monthly');
  const [recurrenceDay, setRecurrenceDay] = useState(1);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [categoryName, setCategoryName] = useState<string | null>(null);
  const [navPath, setNavPath] = useState<string[]>([]);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showPauseDialog, setShowPauseDialog] = useState(false);

  useEffect(() => {
    if (editRule) {
      ruleNameState.set(editRule.name);
      amountState.set(String(editRule.amount));
      setCategoryId(editRule.category_id);
      const matchedCategory = categories.find(c => c.id === editRule.category_id);
      setCategoryName(matchedCategory ? `${matchedCategory.icon}  ${matchedCategory.name}` : null);
      setPaymentMethod(editRule.payment_method);
      setFrequency(editRule.frequency);
      setRecurrenceDay(editRule.recurrence_day);
    }
  }, [editRule, categories]);

  const amount = Number(amountState.value);
  const canSave = amount > 0 && categoryId !== null && ruleNameState.value.trim().length > 0;

  function handleSave() {
    if (!canSave) return;
    const db = getDb();
    if (editRule) {
      updateRule(db, editRule.id, {
        name: ruleNameState.value.trim(),
        amount,
        categoryId: categoryId!,
        frequency,
        recurrenceDay,
        paymentMethod,
      });
    } else {
      insertRule(db, {
        name: ruleNameState.value.trim(),
        amount,
        categoryId: categoryId!,
        frequency,
        recurrenceDay,
        paymentMethod,
      });
    }
    router.back();
  }

  function confirmDelete() {
    if (!editRule) return;
    deleteRule(getDb(), editRule.id);
    router.back();
  }

  function confirmToggleActive() {
    if (!editRule) return;
    const db = getDb();
    if (editRule.is_active) {
      deactivateRule(db, editRule.id);
    } else {
      activateRule(db, editRule.id);
    }
    router.back();
  }

  const dayPickerValue = frequency === 'monthly' ? recurrenceDay : recurrenceDay;

  return (
    <Host style={{ flex: 1 }} seedColor={colors.brand}>
      <NavigationStack path={navPath} onPathChange={setNavPath}>
        <Form modifiers={[navigationTitle(editRule ? 'Edit Rule' : 'New Rule'), navigationBarTitleDisplayMode('inline')]}>
          <Section title="Details">
            <TextField
              text={ruleNameState}
              placeholder="Name (e.g. Netflix)"
              modifiers={[autocorrectionDisabled()]}
            />
            <TextField
              text={amountState}
              placeholder="Amount"
              modifiers={[keyboardType('decimal-pad'), autocorrectionDisabled()]}
            />
            <NavigationLink value="category-picker">
              <SwiftText>{categoryName ?? 'Category'}</SwiftText>
            </NavigationLink>
          </Section>

          <Section title="Payment Method">
            <Picker
              selection={paymentMethod}
              onSelectionChange={setPaymentMethod}
              modifiers={[pickerStyle('segmented')]}
            >
              {PAYMENT_METHODS.map((method) => (
                <SwiftText key={method} modifiers={[tag(method)]}>{method}</SwiftText>
              ))}
            </Picker>
          </Section>

          <Section title="Frequency">
            <Picker
              selection={frequency}
              onSelectionChange={(value: 'monthly' | 'weekly') => {
                setFrequency(value);
                setRecurrenceDay(value === 'monthly' ? 1 : 0);
              }}
              modifiers={[pickerStyle('segmented')]}
            >
              <SwiftText modifiers={[tag('monthly')]}>Monthly</SwiftText>
              <SwiftText modifiers={[tag('weekly')]}>Weekly</SwiftText>
            </Picker>
          </Section>

          {frequency === 'weekly' ? (
            <Section title="Day of Week">
              <Picker
                selection={recurrenceDay}
                onSelectionChange={setRecurrenceDay}
                modifiers={[pickerStyle('segmented')]}
              >
                {DAY_NAMES.map((dayName, index) => (
                  <SwiftText key={dayName} modifiers={[tag(index)]}>{dayName}</SwiftText>
                ))}
              </Picker>
            </Section>
          ) : (
            <Section title="Day of Month">
              <Picker
                selection={recurrenceDay}
                onSelectionChange={setRecurrenceDay}
                modifiers={[pickerStyle('wheel')]}
              >
                {MONTHLY_DAYS.map((dayNum) => (
                  <SwiftText key={dayNum} modifiers={[tag(dayNum)]}>{String(dayNum)}</SwiftText>
                ))}
              </Picker>
            </Section>
          )}

          <Section>
            <Button
              label="Save"
              onPress={handleSave}
              modifiers={[
                buttonStyle('borderedProminent'),
                tint(colors.brand),
                disabled(!canSave),
              ]}
            />
          </Section>

          {editRule && (
            <>
              <Section>
                <ConfirmationDialog
                  title={editRule.is_active ? 'Pause Rule' : 'Resume Rule'}
                  isPresented={showPauseDialog}
                  onIsPresentedChange={setShowPauseDialog}
                >
                  <ConfirmationDialog.Trigger>
                    <Button
                      label={editRule.is_active ? 'Pause Rule' : 'Resume Rule'}
                      onPress={() => setShowPauseDialog(true)}
                      modifiers={[buttonStyle('bordered')]}
                    />
                  </ConfirmationDialog.Trigger>
                  <ConfirmationDialog.Message>
                    <SwiftText>
                      {editRule.is_active
                        ? 'The rule will be paused and no longer trigger reminders.'
                        : 'The rule will resume triggering reminders.'}
                    </SwiftText>
                  </ConfirmationDialog.Message>
                  <ConfirmationDialog.Actions>
                    <Button
                      label={editRule.is_active ? 'Pause' : 'Resume'}
                      role="destructive"
                      onPress={confirmToggleActive}
                    />
                    <Button label="Cancel" role="cancel" onPress={() => setShowPauseDialog(false)} />
                  </ConfirmationDialog.Actions>
                </ConfirmationDialog>
              </Section>

              <Section>
                <ConfirmationDialog
                  title="Delete Rule"
                  isPresented={showDeleteDialog}
                  onIsPresentedChange={setShowDeleteDialog}
                >
                  <ConfirmationDialog.Trigger>
                    <Button
                      label="Delete Rule"
                      role="destructive"
                      onPress={() => setShowDeleteDialog(true)}
                      modifiers={[buttonStyle('bordered')]}
                    />
                  </ConfirmationDialog.Trigger>
                  <ConfirmationDialog.Message>
                    <SwiftText>This will permanently remove this recurring rule. Expenses already logged will remain.</SwiftText>
                  </ConfirmationDialog.Message>
                  <ConfirmationDialog.Actions>
                    <Button label="Delete" role="destructive" onPress={confirmDelete} />
                    <Button label="Cancel" role="cancel" onPress={() => setShowDeleteDialog(false)} />
                  </ConfirmationDialog.Actions>
                </ConfirmationDialog>
              </Section>
            </>
          )}
        </Form>

        <NavigationDestination value="category-picker">
          <Form modifiers={[navigationTitle('Category')]}>
            <Section>
              {categories.map((category) => (
                <Button
                  key={category.id}
                  label={`${category.icon}  ${category.name}`}
                  onPress={() => {
                    setCategoryId(category.id);
                    setCategoryName(`${category.icon}  ${category.name}`);
                    setNavPath([]);
                  }}
                  modifiers={[buttonStyle('borderless')]}
                />
              ))}
            </Section>
          </Form>
        </NavigationDestination>
      </NavigationStack>
    </Host>
  );
}

function RecurringRuleSheetAndroid({ editRuleId }: RecurringRuleSheetProps) {
  const SegmentedControl = require('@react-native-segmented-control/segmented-control').default;
  const { useRef } = require('react');
  const { LinearGradient } = require('expo-linear-gradient');
  const Haptics = require('expo-haptics');
  const { Alert, TextInput } = require('react-native');
  const { createStyles } = require('../screens/recurring-rule-sheet.styles');
  const styles = createStyles(colors);

  const router = useRouter();
  const saveScale = useRef(new Animated.Value(1)).current;
  const slideX = useRef(new Animated.Value(0)).current;

  const categories = useMemo(() => listCategories(getDb()), []);
  const editRule = useMemo(
    () => (editRuleId ? getRule(getDb(), editRuleId) : undefined),
    [editRuleId],
  );

  const [ruleName, setRuleName] = useState('');
  const [nameFocused, setNameFocused] = useState(false);
  const [amountText, setAmountText] = useState('');
  const [amountFocused, setAmountFocused] = useState(false);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [categoryName, setCategoryName] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [frequency, setFrequency] = useState<'monthly' | 'weekly'>('monthly');
  const [recurrenceDay, setRecurrenceDay] = useState(1);
  const [sheetView, setSheetView] = useState<'form' | 'category-picker'>('form');

  const SCREEN_WIDTH = Dimensions.get('window').width;
  const amount = Number(amountText);
  const canSave = amount > 0 && categoryId !== null && ruleName.trim().length > 0;

  useEffect(() => {
    if (editRule) {
      setRuleName(editRule.name);
      setAmountText(String(editRule.amount));
      setCategoryId(editRule.category_id);
      const matchedCategory = categories.find(c => c.id === editRule.category_id);
      setCategoryName(matchedCategory?.name ?? null);
      setPaymentMethod(editRule.payment_method);
      setFrequency(editRule.frequency);
      setRecurrenceDay(editRule.recurrence_day);
    }
  }, [editRule, categories]);

  function openCategoryPicker() {
    setSheetView('category-picker');
    Animated.timing(slideX, { toValue: -SCREEN_WIDTH, duration: 250, useNativeDriver: true }).start();
  }

  function closeToForm() {
    Animated.timing(slideX, { toValue: 0, duration: 250, useNativeDriver: true }).start(() => {
      setSheetView('form');
    });
  }

  function pickCategory(id: string, name: string) {
    setCategoryId(id);
    setCategoryName(name);
    closeToForm();
  }

  function handleSave() {
    if (!canSave) return;
    const db = getDb();
    if (editRule) {
      updateRule(db, editRule.id, {
        name: ruleName.trim(),
        amount,
        categoryId: categoryId!,
        frequency,
        recurrenceDay,
        paymentMethod,
      });
    } else {
      insertRule(db, {
        name: ruleName.trim(),
        amount,
        categoryId: categoryId!,
        frequency,
        recurrenceDay,
        paymentMethod,
      });
    }
    router.back();
  }

  function handleDelete() {
    if (!editRule) return;
    Alert.alert('Delete Rule', 'This will permanently remove this recurring rule. Expenses already logged will remain.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteRule(getDb(), editRule.id);
          router.back();
        },
      },
    ]);
  }

  function handleToggleActive() {
    if (!editRule) return;
    const db = getDb();
    if (editRule.is_active) {
      deactivateRule(db, editRule.id);
    } else {
      activateRule(db, editRule.id);
    }
    router.back();
  }

  return (
    <View style={styles.slideViewport}>
      <Animated.View style={[styles.slideTrack, { transform: [{ translateX: slideX }] }]}>
        <View style={[styles.slidePage, { width: SCREEN_WIDTH }]}>
          <View style={styles.header}>
            <Text style={styles.title}>{editRule ? 'Edit Rule' : 'New Rule'}</Text>
          </View>
          <ScrollView style={styles.sheetContent} keyboardShouldPersistTaps="handled">
            <Pressable onPress={Keyboard.dismiss}>
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Name</Text>
                <View style={[styles.inputWrap, nameFocused && styles.inputWrapFocused]}>
                  <TextInput
                    style={styles.nameInput}
                    placeholder="e.g. Netflix, Electricity"
                    placeholderTextColor={colors.gray2}
                    value={ruleName}
                    onChangeText={setRuleName}
                    onFocus={() => setNameFocused(true)}
                    onBlur={() => setNameFocused(false)}
                  />
                </View>
              </View>
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Amount</Text>
                <View style={[styles.inputWrap, amountFocused && styles.inputWrapFocused]}>
                  <Text style={styles.amountPrefix}>₱</Text>
                  <TextInput
                    style={styles.amountInput}
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor={colors.gray2}
                    value={amountText}
                    onChangeText={setAmountText}
                    onFocus={() => setAmountFocused(true)}
                    onBlur={() => setAmountFocused(false)}
                  />
                </View>
              </View>
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Category</Text>
                <Pressable style={styles.inputWrap} onPress={openCategoryPicker}>
                  {categoryName ? (
                    <Text style={styles.categoryName}>{categoryName}</Text>
                  ) : (
                    <Text style={styles.categoryPlaceholder}>Select category</Text>
                  )}
                  <Feather name="chevron-right" size={16} color={colors.gray} />
                </Pressable>
              </View>
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Payment Method</Text>
                <SegmentedControl
                  values={PAYMENT_METHODS}
                  selectedIndex={PAYMENT_METHODS.indexOf(paymentMethod)}
                  onChange={(event: any) => { Haptics.selectionAsync(); setPaymentMethod(PAYMENT_METHODS[event.nativeEvent.selectedSegmentIndex]); }}
                  tintColor={colors.brand}
                />
              </View>
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Frequency</Text>
                <SegmentedControl
                  values={['Monthly', 'Weekly']}
                  selectedIndex={frequency === 'monthly' ? 0 : 1}
                  onChange={(event: any) => {
                    Haptics.selectionAsync();
                    const newFreq = event.nativeEvent.selectedSegmentIndex === 0 ? 'monthly' : 'weekly';
                    setFrequency(newFreq);
                    setRecurrenceDay(newFreq === 'monthly' ? 1 : 0);
                  }}
                  tintColor={colors.brand}
                />
              </View>
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>{frequency === 'monthly' ? 'Day of Month' : 'Day of Week'}</Text>
                {frequency === 'weekly' ? (
                  <SegmentedControl
                    values={DAY_NAMES}
                    selectedIndex={recurrenceDay}
                    onChange={(event: any) => { Haptics.selectionAsync(); setRecurrenceDay(event.nativeEvent.selectedSegmentIndex); }}
                    tintColor={colors.brand}
                  />
                ) : (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={styles.dayScrollRow}>
                      {MONTHLY_DAYS.map((dayNum) => {
                        const selected = dayNum === recurrenceDay;
                        return (
                          <Pressable
                            key={dayNum}
                            style={[styles.dayChip, selected && styles.dayChipActive]}
                            onPress={() => setRecurrenceDay(dayNum)}
                          >
                            <Text style={selected ? styles.dayChipTextActive : styles.dayChipText}>{dayNum}</Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </ScrollView>
                )}
              </View>
              <Animated.View style={{ transform: [{ scale: saveScale }] }}>
                <Pressable
                  style={[styles.saveButton, !canSave && styles.saveButtonDisabled]}
                  disabled={!canSave}
                  onPress={handleSave}
                  onPressIn={() => Animated.timing(saveScale, { toValue: 0.97, duration: 120, useNativeDriver: true }).start()}
                  onPressOut={() => Animated.timing(saveScale, { toValue: 1, duration: 120, useNativeDriver: true }).start()}
                >
                  <LinearGradient
                    colors={['#7389F9', '#4F6EF7']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.saveGradient}
                  >
                    <Text style={styles.saveText}>Save</Text>
                  </LinearGradient>
                </Pressable>
              </Animated.View>
              {editRule && (
                <>
                  <Pressable style={styles.dangerButton} onPress={handleToggleActive}>
                    <Text style={styles.pauseText}>
                      {editRule.is_active ? 'Pause Rule' : 'Resume Rule'}
                    </Text>
                  </Pressable>
                  <Pressable style={styles.dangerButton} onPress={handleDelete}>
                    <Text style={styles.dangerText}>Delete Rule</Text>
                  </Pressable>
                </>
              )}
            </Pressable>
          </ScrollView>
        </View>
        <View style={[styles.slidePage, { width: SCREEN_WIDTH }]}>
          <View style={styles.categoryPickerHeader}>
            <Text style={styles.categoryPickerHeaderTitle}>Category</Text>
          </View>
          <ScrollView contentContainerStyle={styles.categoryPickerList}>
            {categories.map((category, index) => {
              const selected = category.id === categoryId;
              return (
                <View key={category.id}>
                  {index > 0 && <View style={styles.categoryPickerSeparator} />}
                  <Pressable style={styles.categoryPickerRow} onPress={() => pickCategory(category.id, category.name)}>
                    <View style={[styles.categoryPickerIconBox, { backgroundColor: `${category.color}22` }]}>
                      <Text style={styles.categoryPickerEmoji}>{category.icon}</Text>
                    </View>
                    <Text style={styles.categoryPickerName}>{category.name}</Text>
                    {selected && <Feather name="check" size={16} color={colors.brand} />}
                  </Pressable>
                </View>
              );
            })}
          </ScrollView>
        </View>
      </Animated.View>
    </View>
  );
}
