import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ErrorBoundary } from 'react-error-boundary';
import HomeScreen from './src/screens/HomeScreen';
import ProductDetailScreen from './src/screens/ProductDetailScreen';
import CartScreen from './src/screens/CartScreen'; // Placeholder

const Stack = createNativeStackNavigator();

function ErrorFallback({ error }: { error: Error }) {
  return (
    <View style={styles.container}>
      <Text>Error: {error.message}</Text>
    </View>
  );
}

const App = () => {
  return (
    <NavigationContainer>
      <ErrorBoundary FallbackComponent={ErrorFallback}>
        <Stack.Navigator initialRouteName="Home">
          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={{ title: 'Jumia-like Ecommerce' }}
          />
          <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
          <Stack.Screen name="Cart" component={CartScreen} />
        </Stack.Navigator>
      </ErrorBoundary>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'white' },
});

export default App;