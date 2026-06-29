import { Tabs } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useTheme } from '@/hooks/use-theme';

const iconMap = {
  index: 'gauge', statistics: 'chart-bar', timeline: 'clock-outline', calculator: 'calculator-variant-outline', settings: 'cog-outline',
} as const;

export default function TabsLayout() {
  const theme = useTheme();
  return (
    <Tabs screenOptions={({ route }) => ({
      headerShown: false,
      tabBarActiveTintColor: theme.primary,
      tabBarInactiveTintColor: theme.muted,
      tabBarStyle: { backgroundColor: theme.surface, borderTopColor: theme.divider, height: 70, paddingTop: 6, paddingBottom: 8 },
      tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name={iconMap[route.name as keyof typeof iconMap] ?? 'circle'} size={size} color={color} />,
    })}>
      <Tabs.Screen name="index" options={{ title: 'Today' }} />
      <Tabs.Screen name="statistics" options={{ title: 'Stats' }} />
      <Tabs.Screen name="timeline" options={{ title: 'Timeline' }} />
      <Tabs.Screen name="calculator" options={{ title: 'Savings' }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
    </Tabs>
  );
}
