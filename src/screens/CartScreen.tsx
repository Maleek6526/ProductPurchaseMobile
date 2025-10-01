import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { RootStackParamList } from '../../App';
import { theme } from '../components/Theme';

interface CartItem {
  product: {
    _id: string;
    name: string;
    price: number;
    images: string[];
  };
  quantity: number;
}

const CartScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    const loadCart = async () => {
      try {
        const cartData = await AsyncStorage.getItem('cart');
        if (cartData) {
          setCart(JSON.parse(cartData));
        }
      } catch (error) {
        console.error('Error loading cart:', error);
      }
    };
    loadCart();
  }, []);

  const totalAmount = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const renderCartItem = ({ item }: { item: CartItem }) => (
    <View style={styles.cartItem}>
      <Text style={styles.itemName}>{item.product.name}</Text>
      <Text style={styles.itemPrice}>₦{item.product.price.toLocaleString()} x {item.quantity}</Text>
      <Text style={styles.itemTotal}>Total: ₦{(item.product.price * item.quantity).toLocaleString()}</Text>
    </View>
  );

  return (
    <View style={theme.container}>
      {cart.length === 0 ? (
        <Text style={styles.emptyText}>Your cart is empty</Text>
      ) : (
        <>
          <FlatList
            data={cart}
            renderItem={renderCartItem}
            keyExtractor={(item) => item.product._id}
            contentContainerStyle={styles.cartList}
          />
          <Text style={styles.totalText}>Total: ₦{totalAmount.toLocaleString()}</Text>
          <TouchableOpacity
            style={styles.checkoutButton}
            onPress={() => navigation.navigate('Checkout', { cart, totalAmount })}
          >
            <Text style={styles.checkoutText}>Proceed to Checkout</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  cartItem: {
    backgroundColor: 'white',
    padding: wp('4%'),
    marginVertical: hp('1%'),
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  itemName: {
    fontSize: wp('4%'),
    fontWeight: 'bold',
  },
  itemPrice: {
    fontSize: wp('3.5%'),
    color: '#666',
    marginVertical: hp('1%'),
  },
  itemTotal: {
    fontSize: wp('3.5%'),
    color: '#f90',
  },
  totalText: {
    fontSize: wp('5%'),
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: hp('2%'),
  },
  checkoutButton: {
    backgroundColor: '#f90',
    padding: wp('4%'),
    borderRadius: 8,
    alignItems: 'center',
    marginTop: hp('2%'),
  },
  checkoutText: {
    color: 'white',
    fontSize: wp('4%'),
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: hp('5%'),
    color: '#666',
    fontSize: wp('4%'),
  },
  cartList: {
    paddingBottom: hp('10%'),
  },
});

export default CartScreen;
