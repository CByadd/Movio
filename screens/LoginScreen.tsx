import React, { useState } from 'react';
import {
  TextInput,
  Text,
  View,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ImageBackground,
} from 'react-native';
import { storeToken } from '../utils/storage';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigation = useNavigation();

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      return Alert.alert('Error', 'Please enter both email and password.');
    }

    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (data.token) {
        await storeToken(data.token);
        navigation.replace('Main');
      } else {
        Alert.alert('Login Failed', data.error || 'Invalid response');
      }
    } catch (err) {
      Alert.alert('Error', 'Unable to login. Check your connection or server.');
      console.error('Login Error:', err);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      <ImageBackground
        source={{ uri: 'https://images.unsplash.com/photo-1600267165783-17a9502d3532?auto=format&fit=crop&w=1350&q=80' }}
        className="flex-1"
        blurRadius={8}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1 justify-center px-6"
        >
          <BlurView intensity={60} tint="dark" className="rounded-2xl p-6">
            <Text className="text-white text-3xl font-bold mb-6 text-center">Welcome Back</Text>

            <TextInput
              placeholder="Email"
              placeholderTextColor="#aaa"
              className="bg-white/10 border border-white/20 text-white rounded-xl px-4 py-3 mb-4"
              keyboardType="email-address"
              autoCapitalize="none"
              onChangeText={setEmail}
              value={email}
            />

            <TextInput
              placeholder="Password"
              placeholderTextColor="#aaa"
              className="bg-white/10 border border-white/20 text-white rounded-xl px-4 py-3 mb-6"
              secureTextEntry
              onChangeText={setPassword}
              value={password}
            />

            <TouchableOpacity
              onPress={handleLogin}
              className="bg-white/20 border border-white/30 py-3 rounded-xl"
            >
              <Text className="text-white text-center font-semibold">Login</Text>
            </TouchableOpacity>
          </BlurView>
        </KeyboardAvoidingView>
      </ImageBackground>
    </SafeAreaView>
  );
}
