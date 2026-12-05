import { StyleSheet } from 'react-native';
import { ThemeColors } from '../../theme/colors';
import { shadows, spacing } from '../../theme';

export const createStyles = (c: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: c.bg,
  },
  scrollContent: {
    paddingTop: spacing.navBarHeight + 16,
    paddingBottom: 32,
  },
  largeTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: c.navy,
    letterSpacing: -1,
    marginHorizontal: spacing.screenHPad,
  },
  monthLabel: {
    fontSize: 13,
    color: c.gray,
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
    backgroundColor: c.card,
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
    borderColor: c.brand,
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
    color: c.gray,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  summaryAmount: {
    fontSize: 26,
    fontWeight: '800',
    color: c.navy,
    fontVariant: ['tabular-nums'],
  },
  summaryAmountOver: {
    color: c.red,
  },
  summaryProgressTrack: {
    height: 6,
    borderRadius: spacing.radiusPill,
    backgroundColor: c.grayLight,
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
    color: c.gray,
  },
  cycleDayButton: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: c.brandBg,
  },
  cycleDayText: {
    fontSize: 13,
    fontWeight: '600',
    color: c.brand,
  },
  rowsCard: {
    marginHorizontal: spacing.screenHPad,
    borderRadius: spacing.radiusCard,
    backgroundColor: c.card,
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
    backgroundColor: c.sep,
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
    color: c.navy,
  },
  usedPercent: {
    fontSize: 13,
    color: c.gray,
    marginLeft: 6,
  },
  rowRight: {
    alignItems: 'flex-end',
    marginLeft: 12,
  },
  spentAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: c.navy,
    fontVariant: ['tabular-nums'],
  },
  ofAmount: {
    fontSize: 12,
    color: c.gray,
    fontVariant: ['tabular-nums'],
  },
  rowProgressTrack: {
    height: 6,
    borderRadius: spacing.radiusPill,
    backgroundColor: c.grayLight,
    overflow: 'hidden',
    marginTop: 6,
  },
  rowProgressFill: {
    height: 6,
    borderRadius: spacing.radiusPill,
  },
  helperText: {
    fontSize: 13,
    color: c.gray,
    textAlign: 'center',
    marginVertical: 12,
  },
  empty: {
    marginTop: 64,
    textAlign: 'center',
    color: c.gray,
    fontSize: 15,
  },
});
