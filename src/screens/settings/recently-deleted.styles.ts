import { StyleSheet } from 'react-native';
import { ThemeColors } from '../../theme/colors';
import { shadows } from '../../theme/shadows';
import { spacing } from '../../theme/spacing';

export const createStyles = (c: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: c.bg,
  },
  scrollContent: {
    paddingTop: spacing.navBarHeight + 16,
    paddingBottom: 40,
  },
  infoText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: c.gray,
    paddingVertical: 16,
    paddingHorizontal: spacing.screenHPad,
  },
  card: {
    backgroundColor: c.card,
    borderRadius: spacing.radiusCard,
    marginHorizontal: spacing.screenHPad,
    marginBottom: 16,
    overflow: 'hidden',
    ...shadows.sm,
  },
  expenseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: spacing.screenHPad,
    gap: 12,
    borderTopWidth: 0.5,
    borderTopColor: c.sep,
  },
  expenseRowFirst: {
    borderTopWidth: 0,
  },
  expenseBody: {
    flex: 1,
  },
  expenseName: {
    fontSize: 15,
    fontWeight: '500',
    fontFamily: 'Inter_500Medium',
    color: c.navy,
  },
  expenseMeta: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: c.gray,
    marginTop: 1,
  },
  expenseAmount: {
    fontSize: 15,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
    color: c.gray,
    fontVariant: ['tabular-nums'],
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  restoreButton: {
    paddingVertical: 7,
    paddingHorizontal: 13,
    backgroundColor: c.brandBg,
    borderRadius: spacing.radiusIconSm,
  },
  restoreLabel: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
    color: c.brand,
  },
  deleteButton: {
    paddingVertical: 7,
    paddingHorizontal: 13,
    backgroundColor: c.redBg,
    borderRadius: spacing.radiusIconSm,
  },
  deleteLabel: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
    color: c.red,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: c.gray,
    textAlign: 'center',
    paddingVertical: 40,
    paddingHorizontal: spacing.screenHPad,
  },
});
