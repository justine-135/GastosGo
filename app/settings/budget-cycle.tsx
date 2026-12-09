import { useCallback, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { getDb } from '../../src/db';
import { loadSettings, saveSettings } from '../../src/db/settings';
import { useThemeColors } from '../../src/theme';
import { createStyles } from '../../src/screens/settings/budget-cycle.styles';

const PRESET_DAYS = [1, 5, 10, 15, 20, 25];

interface BudgetCycleIOSProps {
  selectedDay: number;
  customText: string;
  onSelectPreset: (day: number) => void;
  onCustomChange: (text: string) => void;
}

function BudgetCycleIOS({ selectedDay, customText, onSelectPreset, onCustomChange }: BudgetCycleIOSProps) {
  const colors = useThemeColors();
  const { Host, Form, Section, Text: SwiftText, TextField, Button } = require('@expo/ui/swift-ui');
  const { useNativeState } = require('@expo/ui/swift-ui');
  const { tint } = require('@expo/ui/swift-ui/modifiers');

  const customState = useNativeState(customText);

  return (
    <Host useViewportSizeMeasurement seedColor={colors.brand} style={{ flex: 1 }}>
      <Form>
        <Section title="Cycle starts on day">
          {PRESET_DAYS.map((day) => (
            <Button
              key={day}
              label={`Day ${day}`}
              systemImage={selectedDay === day ? 'checkmark' : undefined}
              onPress={() => onSelectPreset(day)}
              modifiers={selectedDay === day ? [tint(colors.brand)] : []}
            />
          ))}
        </Section>

        <Section title="Custom day (1–28)">
          <TextField
            placeholder="e.g. 3"
            text={customState}
            onTextChange={onCustomChange}
          />
        </Section>
      </Form>
    </Host>
  );
}

export default function BudgetCycleScreen() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const [selectedDay, setSelectedDay] = useState(1);
  const [customText, setCustomText] = useState('');

  useFocusEffect(
    useCallback(() => {
      const currentDay = loadSettings(getDb()).budgetCycleDay;
      setSelectedDay(currentDay);
      if (!PRESET_DAYS.includes(currentDay)) {
        setCustomText(String(currentDay));
      }
    }, []),
  );

  function handleSelectPreset(day: number) {
    setSelectedDay(day);
    setCustomText('');
    saveSettings(getDb(), { budgetCycleDay: day });
  }

  function handleCustomChange(text: string) {
    setCustomText(text);
    const parsed = parseInt(text, 10);
    if (parsed >= 1 && parsed <= 28) {
      setSelectedDay(parsed);
      saveSettings(getDb(), { budgetCycleDay: parsed });
    }
  }

  if (Platform.OS === 'ios') {
    return (
      <BudgetCycleIOS
        selectedDay={selectedDay}
        customText={customText}
        onSelectPreset={handleSelectPreset}
        onCustomChange={handleCustomChange}
      />
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionLabel}>Cycle starts on day</Text>
        <View style={styles.card}>
          {PRESET_DAYS.map((day, index) => (
            <Pressable
              key={day}
              style={({ pressed }) => [
                styles.row,
                index > 0 && styles.rowBorder,
                pressed && { backgroundColor: colors.grayLight },
              ]}
              onPress={() => handleSelectPreset(day)}
            >
              <Text style={styles.rowLabel}>Day {day}</Text>
              {selectedDay === day && <Feather name="check" size={18} color={colors.brand} />}
            </Pressable>
          ))}
        </View>

        <Text style={styles.customLabel}>Custom day (1–28)</Text>
        <TextInput
          style={styles.customInput}
          value={customText}
          onChangeText={handleCustomChange}
          placeholder="e.g. 3"
          placeholderTextColor={colors.gray2}
          keyboardType="number-pad"
          maxLength={2}
        />
      </ScrollView>
    </View>
  );
}
