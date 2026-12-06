import { Pressable, StyleSheet, Text, useColorScheme } from 'react-native';
import { useLanguage } from '../contexts/LanguageContext';

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();
  const isDark = useColorScheme() === 'dark';

  const colors = {
    background: isDark ? '#383149' : '#F0ECF7',
    text: isDark ? '#D8C8FF' : '#7C3AED',
  };

  const nextLanguage = language === 'fa' ? 'en' : 'fa';

  return (
    <Pressable
      onPress={() => setLanguage(nextLanguage)}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: colors.background },
        pressed && styles.pressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={
        language === 'fa' ? 'Switch to English' : 'تغییر زبان به فارسی'
      }
    >
      <Text style={[styles.label, { color: colors.text }]}>
        {language === 'fa' ? 'EN' : 'فارسی'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: 48,
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 13,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.65,
  },
});
