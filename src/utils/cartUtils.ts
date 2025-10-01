import AsyncStorage from '@react-native-async-storage/async-storage';

export const getCart = async () => {
  const cart = await AsyncStorage.getItem('cart');
  return cart ? JSON.parse(cart) : [];
};

export const addToCart = async (product: any, quantity: number = 1) => {
  let cart = await getCart();
  const existing = cart.find((item: any) => item.product._id === product._id);
  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({ product, quantity });
  }
  await AsyncStorage.setItem('cart', JSON.stringify(cart));
  return cart;
};

export const removeFromCart = async (id: string) => {
  let cart = await getCart();
  cart = cart.filter((item: any) => item.product._id !== id);
  await AsyncStorage.setItem('cart', JSON.stringify(cart));
  return cart;
};

export const clearCart = async () => {
  await AsyncStorage.removeItem('cart');
};