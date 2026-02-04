import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Building2, CalendarDays, Home, Users } from 'lucide-react-native';
import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type TabConfig = {
  name: string;
  label: string;
  icon: React.FC<{ size: number; color: string; strokeWidth: number }>;
};

const tabs: TabConfig[] = [
  { name: 'index', label: 'Home', icon: Home },
  { name: 'venues', label: 'Venues', icon: Building2 },
  { name: 'planner', label: 'Planner', icon: CalendarDays },
  { name: 'vendors', label: 'Vendors', icon: Users },
];

// Screens where the bottom nav should be hidden
const HIDDEN_ON_SCREENS = ['studio-3d', 'explore'];

export function BottomNav({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  // Get the current route name
  const currentRouteName = state.routes[state.index]?.name;

  // Hide the bottom nav on certain screens
  if (HIDDEN_ON_SCREENS.includes(currentRouteName)) {
    return null;
  }

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 20) }]}>
      <View style={styles.navBar}>
        {tabs.map((tab, index) => {
          const isFocused = state.index === index;
          const IconComponent = tab.icon;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: state.routes[index].key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(state.routes[index].name);
            }
          };

          return (
            <TouchableOpacity
              key={tab.name}
              style={[styles.navItem, isFocused && styles.navItemActive]}
              onPress={onPress}
              activeOpacity={0.7}
            >
              <IconComponent 
                size={22} 
                color={isFocused ? '#1C1917' : '#A8A29E'} 
                strokeWidth={isFocused ? 2.5 : 1.5} 
              />
              <Text style={[styles.navLabel, isFocused && styles.navLabelActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 100,
    paddingVertical: 12,
    paddingHorizontal: 8,
    width: '100%',
    borderWidth: 1,
    borderColor: '#E7E5E4',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  navItem: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 4,
  },
  navItemActive: {
    // Subtle active state
  },
  navLabel: {
    fontSize: 11,
    fontFamily: 'Montserrat_400Regular',
    color: '#A8A29E',
    marginTop: 2,
  },
  navLabelActive: {
    color: '#1C1917',
    fontFamily: 'Montserrat_600SemiBold',
  },
});
