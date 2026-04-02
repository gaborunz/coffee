// App.js
import React, { useContext } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createStackNavigator } from "@react-navigation/stack";
import { Feather } from "@expo/vector-icons";
import { ActivityIndicator, View } from "react-native";
import { AppContext, AppProvider } from "./context";
import LoginScreen from "./screens/LoginScreen";
import RegisterScreen from "./screens/RegisterScreen";
import ShopsScreen from "./screens/ShopsScreen";
import MenuScreen from "./screens/MenuScreen";
import CartScreen from "./screens/CartScreen";
import ProfileScreen from "./screens/ProfileScreen";
import PurchaseScreen from "./screens/PurchaseScreen";
import OrderHistoryScreen from "./screens/OrderHistoryScreen";
import OrderTrackingScreen from "./screens/OrderTrackingScreen";

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();
const ICONS = { Shops: "map-pin", Menu: "coffee", Cart: "shopping-bag", Profile: "user" };

function TabNavigator() {
  const { theme, cartCount } = useContext(AppContext);
  return (
    <Tab.Navigator screenOptions={({ route }) => ({
      headerShown: false,
      tabBarStyle: { backgroundColor: theme.tab, borderTopColor: theme.border, height: 62, paddingBottom: 8, paddingTop: 6 },
      tabBarActiveTintColor: theme.accent, 
      tabBarInactiveTintColor: theme.sub,
      tabBarLabelStyle: { fontFamily: "serif", fontSize: 11 },
      tabBarIcon: ({ color, size }) => <Feather name={ICONS[route.name]} size={size} color={color} />,
    })}>
      <Tab.Screen name="Shops" component={ShopsScreen} />
      <Tab.Screen name="Menu" component={MenuScreen} />
      <Tab.Screen 
        name="Cart" 
        component={CartScreen} 
        options={{ 
          tabBarBadge: cartCount > 0 ? cartCount : undefined, 
          tabBarBadgeStyle: { backgroundColor: theme.accent, fontSize: 10, minWidth: 18, height: 18 } 
        }} 
      />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function LoadingScreen() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#121212' }}>
      <ActivityIndicator size="large" color="#BB86FC" />
    </View>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} options={{ animation: 'fade' }} />
      <Stack.Screen name="Register" component={RegisterScreen} options={{ animation: 'fade' }} />
    </Stack.Navigator>
  );
}

function AppStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="MainTabs" component={TabNavigator} />
      <Stack.Screen name="Purchase" component={PurchaseScreen} />
      <Stack.Screen name="OrderHistory" component={OrderHistoryScreen} />
      <Stack.Screen name="OrderTracking" component={OrderTrackingScreen} options={{ animation: 'fade' }} />
    </Stack.Navigator>
  );
}

function AppContent() {
  const { dbReady, isAuthenticated, navResetKey } = useContext(AppContext);
  
  if (!dbReady) return <LoadingScreen />;

  // The key prop forces the NavigationContainer to completely remount
  // when navResetKey changes (on logout), resetting all navigation state
  return (
    <NavigationContainer key={navResetKey}>
      {isAuthenticated ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
}

export default function App() {
  return <AppProvider><AppContent /></AppProvider>;
}