import { StyleSheet } from 'react-native';
import { ThemeColors } from '../../theme/colors';
import { spacing } from '../../theme';

export const createStyles = (colors: ThemeColors) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.bg,
    },
    listContent: {
      paddingTop: spacing.navBarHeight + 16,
    },
    largeHeader: {
      paddingHorizontal: 20,
      paddingBottom: 12,
    },
    largeTitle: {
      fontSize: 28,
      fontWeight: '800',
      fontFamily: 'Inter_800ExtraBold',
      color: colors.navy,
      letterSpacing: -1,
    },
    monthLabel: {
      fontSize: 13,
      fontFamily: 'Inter_400Regular',
      color: colors.gray,
      marginTop: 2,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 12,
      gap: 14,
    },
    rowPressed: {
      backgroundColor: colors.grayLight,
      transform: [{ scale: 0.98 }],
    },
    categoryTile: {
      width: 44,
      height: 44,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
    },
    categoryEmoji: {
      fontSize: 20,
    },
    rowMain: {
      flex: 1,
      gap: 2,
    },
    merchant: {
      fontSize: 16,
      fontFamily: 'Inter_500Medium',
      color: colors.navy,
      letterSpacing: -0.2,
    },
    meta: {
      fontSize: 12,
      fontFamily: 'Inter_400Regular',
      color: colors.gray,
    },
    amount: {
      fontSize: 16,
      fontFamily: 'Inter_700Bold',
      color: colors.navy,
      letterSpacing: -0.4,
      fontVariant: ['tabular-nums'],
    },
    emptyContainer: {
      padding: 60,
      paddingHorizontal: 40,
      alignItems: 'center',
    },
    emptyIcon: {
      fontSize: 48,
      marginBottom: 12,
    },
    emptyTitle: {
      fontSize: 18,
      fontWeight: '700',
      fontFamily: 'Inter_700Bold',
      color: colors.navy,
      marginBottom: 4,
    },
    emptySub: {
      fontSize: 14,
      fontFamily: 'Inter_400Regular',
      color: colors.gray,
      lineHeight: 22,
    },
  });
};
