import { BottomNav } from '@/components/BottomNav';
import { Tabs } from 'expo-router';
import React from 'react';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
      }}
      tabBar={(props) => <BottomNav {...props} />}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
        }}
      />
      <Tabs.Screen
        name="venues"
        options={{
          title: 'Venues',
        }}
      />
      <Tabs.Screen
        name="planner"
        options={{
          title: 'Planner',
        }}
      />
      <Tabs.Screen
        name="vendors"
        options={{
          title: 'Vendors',
        }}
      />
      <Tabs.Screen
        name="studio-3d"
        options={{
          title: '3D Studio',
          href: null,
          tabBarStyle: { display: 'none' }, // Hide bottom nav on 3D Studio
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          href: null, // Hide from tab bar
        }}
      />
    </Tabs>
  );
}
