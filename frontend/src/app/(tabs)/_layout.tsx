import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useColorScheme } from 'react-native';

import { getColors } from '../../theme/colors';
import { useLanguage } from '../../contexts/LanguageContext';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const { language } = useLanguage();

  const colors = getColors(isDark);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.active,
        tabBarInactiveTintColor: colors.inactive,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 64,
          paddingTop: 7,
          paddingBottom: 7,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: language === 'fa' ? 'خانه' : 'Home',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={size}
              color={focused ? colors.active : colors.inactive}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="food/index"
        options={{
          title: language === 'fa' ? 'غذا' : 'Food',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'restaurant' : 'restaurant-outline'}
              size={size}
              color={focused ? colors.active : colors.inactive}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="weight/index"
        options={{
          title: language === 'fa' ? 'وزن' : 'Weight',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name="trending-up-outline"
              size={size}
              color={focused ? colors.active : colors.inactive}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="nutrition/index"
        options={{
          title: language === 'fa' ? 'تغذیه' : 'Nutrition',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name="pie-chart-outline"
              size={size}
              color={focused ? colors.active : colors.inactive}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="profile/index"
        options={{
          title: language === 'fa' ? 'پروفایل' : 'Profile',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'person' : 'person-outline'}
              size={size}
              color={focused ? colors.active : colors.inactive}
            />
          ),
        }}
      />
    </Tabs>
  );
}
