import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppNavigator } from './src/navigation/AppNavigator';
import { messagingService, setNavigationRef, onNavigationReady } from './src/shared/services/MessagingService';
import { linking } from './src/navigation/linking';

function App() {
  const navigationRef = React.useRef<any>(null);

  useEffect(() => {
    messagingService.initialize();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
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
          <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
          <AppNavigator />
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default App;
