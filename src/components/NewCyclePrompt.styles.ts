import { StyleSheet } from 'react-native';
import { ThemeColors } from '../theme/colors';

export const createStyles = (colors: ThemeColors) => StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 24,
  },
  title: { fontSize: 22, fontWeight: '700', color: colors.navy, marginBottom: 4 },
  subtitle: { fontSize: 14, color: colors.gray, marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', color: colors.gray, marginBottom: 6, marginTop: 12 },
  input: {
    borderWidth: 1.5,
    borderColor: colors.sep,
    borderRadius: 10,
    padding: 14,
    fontSize: 17,
    backgroundColor: colors.grayLight,
    color: colors.navy,
  },
  confirm: {
    marginTop: 24,
    backgroundColor: colors.brand,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  confirmDisabled: { backgroundColor: colors.brandSoft },
  confirmLabel: { color: '#fff', fontSize: 17, fontWeight: '600' },
});
