import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppNavigator } from './src/navigation/AppNavigator';
import { messagingService, setNavigationRef, onNavigationReady } from './src/shared/services/MessagingService';
import { linking } from './src/navigation/linking';
import { ThemeProvider, useTheme } from './src/shared/theme/ThemeProvider';
import { CallManager } from './src/features/calls/components/CallManager';

const AppContent = () => {
  const { isDark } = useTheme();
  return (
    <>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} translucent backgroundColor="transparent" />
      <AppNavigator />
    </>
  );
};

function App() {
  const navigationRef = React.useRef<any>(null);

  useEffect(() => {
    messagingService.initialize();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <NavigationContainer 
            ref={(ref) => {
              if (ref) {
                navigationRef.current = ref;
                setNavigationRef(ref);
              }
            }} 
            linking={linking}
            onReady={onNavigationReady}
          >
            <CallManager />
            <AppContent />
          </NavigationContainer>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default App;
