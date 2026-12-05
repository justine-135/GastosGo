import { StyleSheet } from 'react-native';
import { ThemeColors } from '../theme/colors';
import { shadows, spacing } from '../theme';

export const createStyles = (c: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: c.bg,
  },
  scrollContent: {
    paddingHorizontal: spacing.screenHPad,
    paddingTop: 24,
    paddingBottom: 48,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: c.gray,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 8,
  },
  nameWrap: {
    borderRadius: spacing.radiusSm,
    backgroundColor: c.grayLight,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 20,
  },
  nameWrapFocused: {
    backgroundColor: c.card,
    borderWidth: 2,
    borderColor: c.brand,
    ...shadows.sm,
  },
  nameInput: {
    fontSize: 16,
    fontWeight: '500',
    color: c.navy,
    padding: 0,
  },
  limitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: spacing.radiusSm,
    backgroundColor: c.grayLight,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 6,
  },
  limitPrefix: {
    fontSize: 20,
    fontWeight: '300',
    color: c.gray,
    marginRight: 6,
  },
  limitInput: {
    flex: 1,
    fontSize: 20,
    fontWeight: '500',
    color: c.navy,
    fontVariant: ['tabular-nums'],
    padding: 0,
  },
  limitHint: {
    fontSize: 12,
    color: c.gray,
    marginBottom: 28,
  },
  carryoverCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: c.card,
    borderRadius: spacing.radiusCard,
    paddingHorizontal: spacing.screenHPad,
    paddingVertical: 16,
    ...shadows.sm,
  },
  carryoverTextGroup: {
    flex: 1,
    marginRight: 16,
  },
  carryoverTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: c.navy,
  },
  carryoverDesc: {
    fontSize: 13,
    color: c.gray,
    marginTop: 2,
  },
  headerActionText: {
    color: colors.brand,
    fontSize: 17,
    fontWeight: '600',
  },
});
