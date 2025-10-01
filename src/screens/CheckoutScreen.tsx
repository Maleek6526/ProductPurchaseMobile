import React, { useEffect, useState } from 'react';
import { View, Text, Button, Alert } from 'react-native';
import { Paystack } from 'react-native-paystack-webview';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createOrder, initializePayment, verifyPayment, updateOrderPayment, clearCart } from '../api/api'; // Note: clearCart from utils
import { useNavigation, useRoute } from '@react-navigation/native';
import { theme } from '../components/Theme';
import { clearCart as utilsClearCart } from '../utils/cartUtils';

const CheckoutScreen = () => {
  const route = useRoute();
  const { cart, totalAmount } = route.params as { cart: any[], totalAmount: number };
  const [email, setEmail] = useState(''); // Prompt for email
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = await AsyncStorage.getItem('token');
    setIsAuthenticated(!!token);
  };

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      navigation.navigate('Login');
      return;
    }
    if (!email) {
      Alert.alert('Enter email');
      return;
    }

    try {
      const order = await createOrder(cart.map(item => ({ product: item.product._id, quantity: item.quantity })), totalAmount);
      const paymentData = await initializePayment(email, totalAmount, order._id);
      // Paystack WebView will handle the rest
      // See below
    } catch (error) {
      Alert.alert('Error initializing payment');
    }
  };

  const handlePaymentSuccess = async (ref: any) => {
    try {
      const verification = await verifyPayment(ref.transactionRef.reference);
      if (verification.status === 'success') {
        await updateOrderPayment(ref.transactionRef.reference, 'paid');
        await utilsClearCart();
        Alert.alert('Payment successful!');
        navigation.navigate('Home');
      } else {
        Alert.alert('Payment failed');
      }
    } catch (error) {
      Alert.alert('Verification failed');
    }
  };

  return (
    <View style={theme.container}>
      <Text>Total: ₦{totalAmount}</Text>
      <TextInput placeholder="Your Email" value={email} onChangeText={setEmail} />
      {isAuthenticated ? (
        <Paystack
          paystackKey={process.env.PAYSTACK_PUBLIC_KEY} // Use from .env or hardcode test key
          billingEmail={email}
          amount={totalAmount}
          onCancel={() => Alert.alert('Payment cancelled')}
          onSuccess={handlePaymentSuccess}
          autoStart={false} // Trigger manually if needed
        >
          {() => <Button title="Pay Now" onPress={handleCheckout} color="#f90" />}
        </Paystack>
      ) : (
        <Button title="Login to Checkout" onPress={() => navigation.navigate('Login')} color="#f90" />
      )}
    </View>
  );
};

export default CheckoutScreen;