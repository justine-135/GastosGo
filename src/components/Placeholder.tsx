import { Text, View } from 'react-native';
import { createStyles } from './Placeholder.styles';
import { useThemeColors } from '../theme';

export function Placeholder({ label }: { label: string }) {
  const styles = createStyles(useThemeColors());
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}
