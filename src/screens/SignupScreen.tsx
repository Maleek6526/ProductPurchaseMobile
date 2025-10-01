import React, { useState } from 'react';
import { View, TextInput, Button } from 'react-native';
import { signup } from '../api/api';
import { useNavigation } from '@react-navigation/native';
import { theme } from '../components/Theme';

const SignupScreen = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigation = useNavigation();

  const handleSignup = async () => {
    try {
      await signup(name, email, password);
      navigation.goBack();
    } catch (error) {
      alert('Signup failed');
    }
  };

  return (
    <View style={theme.container}>
      <TextInput placeholder="Name" value={name} onChangeText={setName} />
      <TextInput placeholder="Email" value={email} onChangeText={setEmail} />
      <TextInput placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
      <Button title="Signup" onPress={handleSignup} color="#f90" />
    </View>
  );
};

export default SignupScreen;