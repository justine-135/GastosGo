import { BottomSheet, Button, Form, Host, LabeledContent, Section, TextField, useNativeState } from '@expo/ui/swift-ui';
import { buttonStyle, disabled, tint } from '@expo/ui/swift-ui/modifiers';
import { IncomeMode } from '../db/settings';
import { lightColors } from '../theme/colors';

interface Props {
  salary: string;
  setSalary: (newValue: string) => void;
  freelance: string;
  setFreelance: (newValue: string) => void;
  expectedSavings: string;
  setExpectedSavings: (newValue: string) => void;
  savingsTarget: string;
  setSavingsTarget: (newValue: string) => void;
  incomeMode: IncomeMode;
  isTarget: boolean;
  canConfirm: boolean;
  valuesChanged: boolean;
  onConfirm: () => void;
  onDismiss: () => void;
}

export default function NewCyclePromptIOS({
  salary, setSalary,
  freelance, setFreelance,
  expectedSavings, setExpectedSavings,
  savingsTarget, setSavingsTarget,
  incomeMode, isTarget,
  canConfirm, valuesChanged,
  onConfirm,
  onDismiss,
}: Props) {
  const salaryState = useNativeState(salary);
  const freelanceState = useNativeState(freelance);
  const expectedSavingsState = useNativeState(expectedSavings);
  const savingsTargetState = useNativeState(savingsTarget);

  return (
    <BottomSheet isPresented fitToContents onIsPresentedChange={(presented) => { if (!presented) onDismiss(); }}>
      <Host useViewportSizeMeasurement>
        <Form>
          <Section title="New cycle started">
            {!isTarget && (
              <>
                <LabeledContent label="Monthly salary (₱)">
                  <TextField placeholder="0" text={salaryState} onTextChange={setSalary} />
                </LabeledContent>
                {incomeMode === 'mixed' && (
                  <LabeledContent label="Freelance income (₱)">
                    <TextField placeholder="0" text={freelanceState} onTextChange={setFreelance} />
                  </LabeledContent>
                )}
                <LabeledContent label="Expected savings (₱)">
                  <TextField placeholder="0" text={expectedSavingsState} onTextChange={setExpectedSavings} />
                </LabeledContent>
              </>
            )}
            {isTarget && (
              <LabeledContent label="Savings target (₱)">
                <TextField placeholder="0" text={savingsTargetState} onTextChange={setSavingsTarget} />
              </LabeledContent>
            )}
          </Section>
          <Section>
            <Button
              label={valuesChanged ? 'Save changes' : 'Looks good'}
              onPress={onConfirm}
              modifiers={[
                buttonStyle('borderedProminent'),
                tint(lightColors.brand),
                disabled(!canConfirm),
              ]}
            />
          </Section>
        </Form>
      </Host>
    </BottomSheet>
  );
}
