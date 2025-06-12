import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  Image,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { clearUser } from '../utils/storage';

export default function ProfileScreen() {
  const navigation = useNavigation();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1200,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleLogout = async () => {
    await clearUser();
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };
  

  return (
    <View className="flex-1">
      {/* Transparent StatusBar */}
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      <LinearGradient
        colors={['#0f0f0f', '#1a1a1a', '#000000']}
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaView className="flex-1">
        <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
          <View className="flex-1 justify-center items-center px-4">
            <BlurView intensity={60} tint="dark" className="w-full p-6 rounded-3xl bg-white/10">
              <View className="items-center">
                <Image
                  source={{ uri: 'https://i.pravatar.cc/150' }}
                  className="w-24 h-24 rounded-full mb-4"
                />
                <Text className="text-white text-xl font-semibold mb-1">Srini Vash</Text>
                <Text className="text-gray-300 mb-4">srini@example.com</Text>
                <View className="border-t border-white/20 w-full my-2" />
                <Text className="text-gray-400 text-sm text-center">
                  “Striving for clean UI & powerful code.”
                </Text>
              </View>
            </BlurView>
          </View>

          <View className="p-6">
            <TouchableOpacity
              onPress={handleLogout}
              className="bg-red-600 p-4 rounded-2xl shadow-md"
            >
              <Text className="text-white text-center font-semibold text-lg">Logout</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}
