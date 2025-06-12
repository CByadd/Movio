import React, { useEffect, useState } from 'react';
import {
  View,
  ActivityIndicator,
  TouchableOpacity,
  Text,
  Platform,
  StyleSheet,
} from 'react-native';
import { NavigationContainer,DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import LoginScreen from './screens/LoginScreen';
import HomeScreen from './screens/HomeScreen';
import ProfileScreen from './screens/ProfileScreen';
import DetailsScreen from './screens/DetailsScreen';
import { getToken } from './utils/storage';
import './global.css';

const Stack = createNativeStackNavigator();

const Tab = createBottomTabNavigator();



const MyTheme = {
  ...DefaultTheme,
  dark: true,
  colors: {
    ...DefaultTheme.colors,
    background: 'rgb(0, 0, 0)',
    primary: 'rgb(0, 0, 0)',
  },
};

function CustomTabBarButton({ children, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={styles.fabContainer}
    >
      <View style={styles.fabButton}>{children}</View>
    </TouchableOpacity>
  );
}

function MainTabs({ navigation }) {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" color={color} size={24} />
          ),
        }}
      />
      <Tab.Screen
        name="Add"
        component={HomeScreen} // same screen, or use a modal later
        options={{
          tabBarIcon: ({ focused }) => (
            <Ionicons name="add" size={30} color="white" />
          ),
          tabBarButton: (props) => (
            <CustomTabBarButton
              {...props}
            onPress={() =>
  navigation.navigate('Main', {
    screen: 'Home',
    params: { openModal: true },
  })
}

            />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" color={color} size={24} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const [user, setUser] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

useEffect(() => {
  getToken().then((token) => {
    setUser(token);  // You can rename 'user' to 'token' for clarity
    setLoading(false);
  });
}, []);


  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-black">
        <ActivityIndicator size="large" color="white" />
      </View>
    );
  }

  return (
    <NavigationContainer
    theme={MyTheme}
    
    >
      
      <Stack.Navigator screenOptions={{ headerShown: false }}>
    {user ? (
  <Stack.Screen name="Main" component={MainTabs} />
) : (
  <Stack.Screen   name="Login"
  component={LoginScreen}
  options={{ animationTypeForReplace: user ? 'push' : 'pop' }}/>
)}

        <Stack.Screen name="Details" component={DetailsScreen} />
      </Stack.Navigator>
      
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 12,
    left: 16,
    right: 16,
    elevation: 0,
    backgroundColor: '#1e1e1e',
    borderRadius: 20,
    height: 60,
    paddingBottom: Platform.OS === 'android' ? 10 : 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
  },
  fabContainer: {
    top: -30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fabButton: {
    width: 65,
    height: 65,
    borderRadius: 35,
    backgroundColor: '#4f46e5',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 5,
    elevation: 5,
  },
});
