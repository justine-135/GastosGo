import { useMemo, useRef, useState } from 'react';
import { Platform, ScrollView, Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { getDb } from '../db';
import { insertExpense } from '../db/expenses';
import { listCategories } from '../db/categories';
import { fmtDate } from '../utils/fmtDate';
import { todayStr } from '../utils/fmtPeso';
import { lightColors as colors } from '../theme/colors';
import { useThemeColors } from '../theme';
import { notifyExpenseSaved } from '../lib/expenseSavedBridge';

const PAYMENT_METHODS = ['Cash', 'GCash', 'Card', 'Others'];

export function AddExpenseSheet() {
  if (Platform.OS === 'ios') {
    return <AddExpenseSheetiOS />;
  }
  return <AddExpenseSheetAndroid />;
}

function AddExpenseSheetiOS() {
  const {
    Host,
    Form,
    Section,
    TextField,
    Picker,
    DatePicker,
    Button,
    Text: SwiftText,
    NavigationStack,
    NavigationLink,
    NavigationDestination,
    Toolbar,
    ToolbarItem,
    useNativeState,
  } = require('@expo/ui/swift-ui');
  const {
    buttonStyle,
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

  const amountState = useNativeState('');
  const notesState = useNativeState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [date, setDate] = useState(new Date());
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [categoryName, setCategoryName] = useState<string | null>(null);
  const [navPath, setNavPath] = useState<string[]>([]);
  const isSaving = useRef(false);

  const amount = Number(amountState.value);
  const canSave = amount > 0 && categoryId !== null;

  function save() {
    if (!canSave || isSaving.current) return;
    isSaving.current = true;
    insertExpense(getDb(), {
      amount,
      categoryId,
      paymentMethod,
      date: date.toISOString().slice(0, 10),
      notes: notesState.value.trim() || undefined,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    notifyExpenseSaved();
    router.back();
  }

  return (
    <Host style={{ flex: 1 }} seedColor={colors.brand}>
      <NavigationStack path={navPath} onPathChange={setNavPath}>
        <Toolbar modifiers={[navigationTitle('Add Expense'), navigationBarTitleDisplayMode('inline')]}>
        <Form>
          <Section>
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

          <Section>
            <DatePicker
              title="Date"
              selection={date}
              onDateChange={setDate}
              displayedComponents={['date']}
            />
          </Section>

          <Section>
            <TextField
              text={notesState}
              placeholder="Notes (optional)"
              modifiers={[autocorrectionDisabled()]}
            />
          </Section>

        </Form>
        <Toolbar.Content>
          <ToolbarItem placement="cancellationAction">
            <Button label="Cancel" role="cancel" onPress={() => router.back()} />
          </ToolbarItem>
          <ToolbarItem placement="confirmationAction">
            <Button label="Save" onPress={save} modifiers={[disabled(!canSave)]} />
          </ToolbarItem>
        </Toolbar.Content>
        </Toolbar>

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

function AddExpenseSheetAndroid() {
  const SegmentedControl = require('@react-native-segmented-control/segmented-control').default;
  const { Animated, Dimensions, Keyboard, TextInput } = require('react-native');
  const { useRef } = require('react');
  const DateTimePicker = require('@react-native-community/datetimepicker').default;
  const { createStyles } = require('../screens/add-expense.styles');

  const colors = useThemeColors();
  const styles = createStyles(colors);
  const router = useRouter();
  const isSaving = useRef(false);

  const [amountText, setAmountText] = useState('');
  const [amountFocused, setAmountFocused] = useState(false);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [categoryName, setCategoryName] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [date, setDate] = useState(todayStr());
  const [showPicker, setShowPicker] = useState(false);
  const [notesFocused, setNotesFocused] = useState(false);
  const [notes, setNotes] = useState('');
  const [view, setView] = useState<'form' | 'category-picker'>('form');

  const SCREEN_WIDTH = Dimensions.get('window').width;
  const slideX = useRef(new Animated.Value(0)).current;
  const categories = useMemo(() => listCategories(getDb()), []);

  const amount = Number(amountText);
  const canSave = amount > 0 && categoryId !== null;

  function openCategoryPicker() {
    setView('category-picker');
    Animated.timing(slideX, { toValue: -SCREEN_WIDTH, duration: 250, useNativeDriver: true }).start();
  }

  function closeToForm() {
    Animated.timing(slideX, { toValue: 0, duration: 250, useNativeDriver: true }).start(() => {
      setView('form');
    });
  }

  function pickCategory(id: string, name: string) {
    setCategoryId(id);
    setCategoryName(name);
    closeToForm();
  }

  function save() {
    if (!canSave || isSaving.current) return;
    isSaving.current = true;
    insertExpense(getDb(), {
      amount,
      categoryId,
      paymentMethod,
      date,
      notes: notes.trim() || undefined,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    notifyExpenseSaved();
    router.back();
  }

  return (
    <View style={styles.slideViewport}>
      <Animated.View style={[styles.slideTrack, { transform: [{ translateX: slideX }] }]}>
        <View style={[styles.slidePage, { width: SCREEN_WIDTH }]}>
          <View style={styles.header}>
            <Pressable onPress={() => router.back()} hitSlop={8} accessibilityRole="button" style={styles.headerAction}>
              <Text style={styles.headerActionText}>Cancel</Text>
            </Pressable>
            <Text style={styles.title}>Add Expense</Text>
            <Pressable
              onPress={save}
              disabled={!canSave}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityState={{ disabled: !canSave }}
              style={styles.headerAction}
            >
              <Text style={[styles.headerActionText, styles.headerSaveText, !canSave && styles.headerSaveDisabled]}>Save</Text>
            </Pressable>
          </View>
          <Pressable style={styles.sheetContent} onPress={Keyboard.dismiss}>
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
              <Text style={styles.label}>Date</Text>
              <Pressable style={styles.inputWrap} onPress={() => setShowPicker(true)}>
                <Text style={styles.dateText}>{fmtDate(date, todayStr())}</Text>
              </Pressable>
              {showPicker && (
                <DateTimePicker
                  value={new Date(date)}
                  mode="date"
                  onChange={(_event: any, selectedDate?: Date) => {
                    setShowPicker(false);
                    if (selectedDate) setDate(selectedDate.toISOString().slice(0, 10));
                  }}
                />
              )}
            </View>
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Notes</Text>
              <View style={[styles.inputWrap, notesFocused && styles.inputWrapFocused, { paddingVertical: 12 }]}>
                <TextInput
                  style={styles.notesInput}
                  placeholder="Optional"
                  placeholderTextColor={colors.gray2}
                  value={notes}
                  onChangeText={setNotes}
                  onFocus={() => setNotesFocused(true)}
                  onBlur={() => setNotesFocused(false)}
                />
              </View>
            </View>
          </Pressable>
        </View>
        <View style={[styles.slidePage, { width: SCREEN_WIDTH }]}>
          <Pressable onPress={() => router.back()} hitSlop={8}>
            <View style={styles.handle} />
          </Pressable>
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
