import { StyleSheet } from 'react-native';
import { ThemeColors } from '../../theme/colors';
import { shadows, spacing } from '../../theme';

export const createStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scrollContent: {
    paddingTop: spacing.navBarHeight + 16,
    paddingBottom: 32,
  },
  largeTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.navy,
    letterSpacing: -1,
    marginHorizontal: spacing.screenHPad,
  },
  monthLabel: {
    fontSize: 13,
    color: colors.gray,
    marginHorizontal: spacing.screenHPad,
    marginTop: 2,
    marginBottom: 8,
  },
  summaryCard: {
    marginHorizontal: spacing.screenHPad,
    marginBottom: 16,
    borderRadius: spacing.radiusCard,
    padding: 16,
    paddingHorizontal: 20,
    backgroundColor: colors.card,
    overflow: 'hidden',
    ...shadows.sm,
  },
  summaryRing: {
    position: 'absolute',
    top: -60,
    right: -60,
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 22,
    borderColor: colors.brand,
    opacity: 0.09,
  },
  summaryColumns: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryColLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.gray,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  summaryAmount: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.navy,
    fontVariant: ['tabular-nums'],
  },
  summaryAmountOver: {
    color: colors.red,
  },
  summaryProgressTrack: {
    height: 6,
    borderRadius: spacing.radiusPill,
    backgroundColor: colors.grayLight,
    overflow: 'hidden',
  },
  summaryProgressFill: {
    height: 6,
    borderRadius: spacing.radiusPill,
  },
  cycleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.screenHPad,
    paddingVertical: 12,
    marginHorizontal: spacing.screenHPad,
    marginBottom: 8,
  },
  cycleLabel: {
    flex: 1,
    fontSize: 13,
    color: colors.gray,
  },
  cycleDayButton: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: colors.brandBg,
  },
  cycleDayText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.brand,
  },
  rowsCard: {
    marginHorizontal: spacing.screenHPad,
    borderRadius: spacing.radiusCard,
    backgroundColor: colors.card,
    overflow: 'hidden',
    ...shadows.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  rowSeparator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.sep,
    marginLeft: 20 + 36 + 12,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: spacing.radiusIconSm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconEmoji: {
    fontSize: 16,
  },
  rowMain: {
    flex: 1,
  },
  rowTopLine: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  categoryName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
  },
  usedPercent: {
    fontSize: 13,
    color: colors.gray,
    marginLeft: 6,
  },
  rowRight: {
    alignItems: 'flex-end',
    marginLeft: 12,
  },
  spentAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.navy,
    fontVariant: ['tabular-nums'],
  },
  ofAmount: {
    fontSize: 12,
    color: colors.gray,
    fontVariant: ['tabular-nums'],
  },
  rowProgressTrack: {
    height: 6,
    borderRadius: spacing.radiusPill,
    backgroundColor: colors.grayLight,
    overflow: 'hidden',
    marginTop: 6,
  },
  rowProgressFill: {
    height: 6,
    borderRadius: spacing.radiusPill,
  },
  helperText: {
    fontSize: 13,
    color: colors.gray,
    textAlign: 'center',
    marginVertical: 12,
  },
  empty: {
    marginTop: 64,
    textAlign: 'center',
    color: colors.gray,
    fontSize: 15,
  },
});
