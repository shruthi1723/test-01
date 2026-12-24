import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import DashboardScreen from '../screens/DashboardScreen';
import PracticeHomeScreen from '../screens/PracticeHomeScreen';
import PacedReadingScreen from '../screens/PacedReadingScreen';
import EasyOnsetScreen from '../screens/EasyOnsetScreen';
import SlowSpeechScreen from '../screens/SlowSpeechScreen';
import PhoneCallPracticeScreen from '../screens/PhoneCallPracticeScreen';
import ProgressTrackingScreen from '../screens/ProgressTrackingScreen';
import theme from '../theme/theme';

const Stack = createNativeStackNavigator();

/**
 * AppStack (Prompt 5)
 * Authenticated native stack for FluentSteps practice modules.
 */
export default function AppStack() {
  return (
    <Stack.Navigator
      initialRouteName="Dashboard"
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.colors.background,
        },
        headerShadowVisible: false,
        headerTintColor: theme.colors.text,
        headerTitleStyle: {
          fontWeight: theme.fontWeights.semibold,
          fontSize: theme.fontSizes.lg,
        },
        contentStyle: {
          backgroundColor: theme.colors.background,
        },
      }}
    >
      <Stack.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="PracticeHome"
        component={PracticeHomeScreen}
        options={{ title: 'Practice Modules' }}
      />
      <Stack.Screen
        name="PacedReading"
        component={PacedReadingScreen}
        options={{ title: 'Paced Reading' }}
      />
      <Stack.Screen
        name="EasyOnset"
        component={EasyOnsetScreen}
        options={{ title: 'Easy-Onset Practice' }}
      />
      <Stack.Screen
        name="SlowSpeech"
        component={SlowSpeechScreen}
        options={{ title: 'Slow-Speech Practice' }}
      />
      <Stack.Screen
        name="PhoneCallPractice"
        component={PhoneCallPracticeScreen}
        options={{ title: 'Phone-Call Practice' }}
      />
      <Stack.Screen
        name="ProgressTracking"
        component={ProgressTrackingScreen}
        options={{ title: 'Progress Tracking' }}
      />
    </Stack.Navigator>
  );
}
