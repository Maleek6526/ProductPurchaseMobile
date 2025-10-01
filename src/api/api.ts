import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://192.168.0.185:5000/api'; // For Android emulator; use localhost:5000 for iOS or your IP

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const login = async (email: string, password: string) => {
  const res = await api.post('/auth/login', { email, password });
  await AsyncStorage.setItem('token', res.data.token);
  return res.data;
};

export const signup = async (name: string, email: string, password: string) => {
  const res = await api.post('/auth/signup', { name, email, password });
  await AsyncStorage.setItem('token', res.data.token);
  return res.data;
};

export const getProducts = async (search?: string) => {
  const res = await api.get('/products', { params: { search } });
  return res.data;
};

export const getProductById = async (id: string) => {
  const res = await api.get(`/products/${id}`);
  return res.data;
};

export const createOrder = async (products: any[], totalAmount: number) => {
  const res = await api.post('/orders', { products, totalAmount });
  return res.data;
};

export const initializePayment = async (email: string, amount: number, orderId: string) => {
  const res = await api.post('/payments/initialize', { email, amount, orderId });
  return res.data;
};

export const verifyPayment = async (reference: string) => {
  const res = await api.get(`/payments/verify/${reference}`);
  return res.data;
};

export const updateOrderPayment = async (reference: string, status: string) => {
  const res = await api.put('/orders/payment', { reference, status });
  return res.data;
};