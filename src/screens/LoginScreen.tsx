import React, { useState } from 'react';
import { View, TextInput, Button, Text } from 'react-native';
import { login } from '../api/api';
import { useNavigation } from '@react-navigation/native';
import { theme } from '../components/Theme';

const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigation = useNavigation();

  const handleLogin = async () => {
    try {
      await login(email, password);
      navigation.goBack(); // Or navigate to checkout
    } catch (error) {
      alert('Login failed');
    }
  };

  return (
    <View style={theme.container}>
      <TextInput placeholder="Email" value={email} onChangeText={setEmail} />
      <TextInput placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
      <Button title="Login" onPress={handleLogin} color="#f90" />
      <Text onPress={() => navigation.navigate('Signup')}>Don't have an account? Signup</Text>
    </View>
  );
};

export default LoginScreen;