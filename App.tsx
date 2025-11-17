import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, ActivityIndicator } from 'react-native';
import './firebaseConfig';
import OnboardingIntroScreen from './screens/OnboardingIntroScreen';
import OnboardingFeaturesScreen from './screens/OnboardingFeaturesScreen';
import RegistrationScreen from './screens/RegistrationScreen';
import LoginScreen from './screens/LoginScreen';
import OTPVerificationScreen from './screens/OTPVerificationScreen';
import RegistrationBasicDetailsScreen from './screens/RegistrationBasicDetailsScreen';
import RegistrationProfileSetupScreen from './screens/RegistrationProfileSetupScreen';
import RegistrationLocationScreen from './screens/RegistrationLocationScreen';
import RegistrationPhotoScreen from './screens/RegistrationPhotoScreen';
import RegistrationBasicInfoScreen from './screens/RegistrationBasicInfoScreen';
import RegistrationPhotoUploadScreen from './screens/RegistrationPhotoUploadScreen';
import RegistrationPreferencesScreen from './screens/RegistrationPreferencesScreen';
import RegistrationBioScreen from './screens/RegistrationBioScreen';
import RegistrationFinalReviewScreen from './screens/RegistrationFinalReviewScreen';
import VerificationUploadScreen from './screens/VerificationUploadScreen';
import VerificationPendingScreen from './screens/VerificationPendingScreen';
import HomeScreen from './screens/HomeScreen';
import TestPaymentScreen from './screens/TestPaymentScreen';
import PaymentSuccessScreen from './screens/PaymentSuccessScreen';
import PaymentFailedScreen from './screens/PaymentFailedScreen';
import SplashScreen from './screens/SplashScreen';
import SearchScreen from './screens/SearchScreen';
import SettingsScreen from './screens/SettingsScreen';
import DetailsScreen from './screens/DetailsScreen';
import ProfileDetailsScreen from './screens/ProfileDetailsScreen';
import ChatScreen from './screens/ChatScreen';
import ChatListScreen from './screens/ChatListScreen';
import MatchesScreen from './screens/MatchesScreen';
import TopPicksScreen from './screens/TopPicksScreen';
import ProfileViewersScreen from './screens/ProfileViewersScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  // Temporarily disable font loading until fonts are added
  // To enable fonts: Download NotoSansTelugu fonts and place in assets/fonts/
  // Then uncomment the useFonts call below
  const fontsLoaded = true; // Set to true to skip font loading screen
  
  // Uncomment when fonts are available:
  // const [fontsLoaded] = useFonts({
  //   'NotoSansTelugu-Bold': require('./assets/fonts/NotoSansTelugu-Bold.ttf'),
  //   'NotoSansTelugu-Regular': require('./assets/fonts/NotoSansTelugu-Regular.ttf'),
  // });

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FCEABB' }}>
        <ActivityIndicator size="large" color="#1976D2" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
        initialRouteName="Splash"
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="OnboardingIntro" component={OnboardingIntroScreen} />
        <Stack.Screen name="OnboardingFeatures" component={OnboardingFeaturesScreen} />
        <Stack.Screen name="Registration" component={RegistrationScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="OTPVerification" component={OTPVerificationScreen} />
        <Stack.Screen name="RegistrationBasicDetails" component={RegistrationBasicDetailsScreen} />
        <Stack.Screen name="RegistrationProfileSetup" component={RegistrationProfileSetupScreen} />
        <Stack.Screen name="RegistrationPhoto" component={RegistrationPhotoScreen} />
        <Stack.Screen
          name="RegistrationLocationScreen"
          component={RegistrationLocationScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="RegistrationBasicInfoScreen"
          component={RegistrationBasicInfoScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="RegistrationPhotoUploadScreen"
          component={RegistrationPhotoUploadScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="RegistrationPreferencesScreen"
          component={RegistrationPreferencesScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="RegistrationBioScreen"
          component={RegistrationBioScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="RegistrationFinalReviewScreen"
          component={RegistrationFinalReviewScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="VerificationUploadScreen"
          component={VerificationUploadScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="VerificationPendingScreen"
          component={VerificationPendingScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen name="HomeScreen" component={HomeScreen} options={{ headerShown: false }} />
        <Stack.Screen
          name="TestPayment"
          component={TestPaymentScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="PaymentSuccess"
          component={PaymentSuccessScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="PaymentFailed"
          component={PaymentFailedScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen name="Search" component={SearchScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Settings" component={SettingsScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Details" component={DetailsScreen} options={{ headerShown: false }} />
        <Stack.Screen
          name="ProfileDetailsScreen"
          component={ProfileDetailsScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen name="ChatListScreen" component={ChatListScreen} options={{ headerShown: false }} />
        <Stack.Screen name="ChatScreen" component={ChatScreen} options={{ headerShown: false }} />
        <Stack.Screen
          name="MatchesScreen"
          component={MatchesScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="TopPicksScreen"
          component={TopPicksScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ProfileViewersScreen"
          component={ProfileViewersScreen}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
