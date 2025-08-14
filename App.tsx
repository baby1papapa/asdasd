import 'react-native-gesture-handler';
import React from 'react';
import { AuthProvider } from './src/contexts/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DailyDataProvider } from './src/contexts/DailyDataContext';

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <DailyDataProvider>  
          <AppNavigator />
        </DailyDataProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
