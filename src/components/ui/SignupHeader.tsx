import React from 'react';
import { StyleSheet, Text, useColorScheme, View, ViewStyle } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { BackButton } from './BackButton';

interface SignupHeaderProps {
  title: string;
  currentStep: number;
  totalSteps: number;
  onBack?: () => void;
  style?: ViewStyle;
  animated?: boolean;
}

export function SignupHeader({ 
  title, 
  currentStep, 
  totalSteps, 
  onBack, 
  style,
  animated = true 
}: SignupHeaderProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const textColor = isDark ? '#F8FAFC' : '#0F172A';
  const subtextColor = isDark ? '#94A3B8' : '#64748B';

  const Container = animated ? Animated.View : View;
  const animationProps = animated ? { entering: FadeInDown.delay(100).duration(400) } : {};

  return (
    <Container 
      style={[styles.header, style]}
      {...animationProps}
    >
      <BackButton onPress={onBack} />
      
      <View style={styles.titleContainer}>
        <Text style={[styles.headerTitle, { color: textColor }]}>{title}</Text>
        <Text style={[styles.stepIndicator, { color: subtextColor }]}>
          Step {currentStep} of {totalSteps}
        </Text>
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 24,
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
    marginRight: 44, // Balance the back button
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Montserrat_600SemiBold',
  },
  stepIndicator: {
    fontSize: 16,
    fontFamily: 'Montserrat_400Regular',
    marginTop: 2,
  },
});
