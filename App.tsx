import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, SafeAreaView, Platform, Animated, Dimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Location from 'expo-location';
import { AppProvider, useApp } from './src/context/AppContext';
import { Colors } from './src/theme/colors';

// Import Screens
import OnboardingScreen from './src/screens/OnboardingScreen';
import AuthScreen from './src/screens/AuthScreen';
import HomeScreen from './src/screens/HomeScreen';
import SearchScreen from './src/screens/SearchScreen';
import UploadSpotScreen from './src/screens/UploadSpotScreen';
import AdminDashboardScreen from './src/screens/AdminDashboardScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import SpotDetailsScreen from './src/screens/SpotDetailsScreen';

const SCREEN_WIDTH = Dimensions.get('window').width;
const NAV_BAR_WIDTH = SCREEN_WIDTH - 32; // paddingHorizontal: 16 each side
const TAB_KEYS: Array<'home' | 'search' | 'upload' | 'admin' | 'profile'> = ['home', 'search', 'upload', 'profile'];

function MainAppContent() {
  const { user, theme, notifications, triggerHaptic } = useApp();
  const isDark = theme === 'dark';

  const [onboarded, setOnboarded] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'search' | 'upload' | 'admin' | 'profile'>('home');
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);

  // Smooth Tab cross-fade/slide animations for screens
  const tabFade = useRef(new Animated.Value(0)).current;

  // Sliding indicator for bottom nav
  const activeIndex = TAB_KEYS.indexOf(activeTab);
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animate screen fade/slide
    tabFade.setValue(0);
    Animated.timing(tabFade, {
      toValue: 1,
      duration: 250,
      useNativeDriver: true,
    }).start();

    // Animate bottom bar sliding indicator
    Animated.spring(slideAnim, {
      toValue: activeIndex,
      friction: 8,
      tension: 50,
      useNativeDriver: true,
    }).start();
  }, [activeTab]);

  // Simulated GPS User Coordinates (center of Hyderabad) as fallback
  const defaultUserCoords = { latitude: 17.4062, longitude: 78.4690 };
  const [userCoords, setUserCoords] = useState(defaultUserCoords);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Permission to access location was denied');
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      setUserCoords({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
    })();
  }, []);

  // Unread notification count
  const unreadCount = notifications.filter(n => !n.read).length;

  if (!onboarded) {
    return <OnboardingScreen onFinish={() => setOnboarded(true)} />;
  }

  if (!user) {
    return <AuthScreen />;
  }

  // Handle drill down to details page
  const handleSelectPlace = (placeId: string) => {
    triggerHaptic();
    setSelectedPlaceId(placeId);
  };

  const renderActiveScreen = () => {
    if (selectedPlaceId) {
      return (
        <SpotDetailsScreen 
          placeId={selectedPlaceId} 
          onBack={() => { triggerHaptic(); setSelectedPlaceId(null); }}
          userCoords={userCoords}
          onSelectPlace={handleSelectPlace}
        />
      );
    }

    return (
      <Animated.View style={{ 
        flex: 1, 
        opacity: tabFade, 
        transform: [{ 
          translateY: tabFade.interpolate({ 
            inputRange: [0, 1], 
            outputRange: [12, 0] 
          }) 
        }] 
      }}>
        {(() => {
          switch (activeTab) {
            case 'home':
              return <HomeScreen onSelectPlace={handleSelectPlace} userCoords={userCoords} />;
            case 'search':
              return <SearchScreen onSelectPlace={handleSelectPlace} userCoords={userCoords} />;
            case 'upload':
              return <UploadSpotScreen />;
            case 'admin':
              return <AdminDashboardScreen onBack={() => setActiveTab('profile')} />;
            case 'profile':
              return <ProfileScreen onSelectPlace={handleSelectPlace} onOpenAdmin={() => setActiveTab('admin')} />;
          }
        })()}
      </Animated.View>
    );
  };

  // Calculate sliding tab position
  const tabWidth = (NAV_BAR_WIDTH - 16) / 4; // minus layout padding inside navBarContent
  const translateX = slideAnim.interpolate({
    inputRange: [0, 1, 2, 3],
    outputRange: [0, tabWidth, tabWidth * 2, tabWidth * 3],
  });

  return (
    <View style={[styles.mainContainer, { backgroundColor: isDark ? Colors.dark.background : Colors.light.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      {/* Screen Render */}
      <View style={{ flex: 1 }}>
        {renderActiveScreen()}
      </View>

      {/* Bottom Glassmorphic Navigation Bar */}
      {!selectedPlaceId && activeTab !== 'admin' && (
        <View style={styles.navWrapper}>
          <View style={[
            styles.shadowContainer,
            {
              shadowColor: isDark ? '#000000' : '#6366F1',
              shadowOpacity: isDark ? 0.3 : 0.08,
              shadowRadius: 20,
            }
          ]}>
            <BlurView
              intensity={Platform.OS === 'ios' ? 70 : 95}
              tint={isDark ? 'dark' : 'light'}
              style={[
                styles.navBar,
                {
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(99, 102, 241, 0.15)',
                  backgroundColor: isDark ? 'rgba(9, 13, 22, 0.65)' : 'rgba(255, 255, 255, 0.75)',
                }
              ]}
            >
              <View style={styles.navBarContent}>
                
                {/* Dynamic Sliding Indicator Backing */}
                <Animated.View 
                  style={[
                    styles.slidingIndicator, 
                    { 
                      width: tabWidth - 8,
                      transform: [{ translateX }],
                      backgroundColor: isDark ? 'rgba(99, 102, 241, 0.22)' : 'rgba(99, 102, 241, 0.14)',
                      borderColor: isDark ? 'rgba(99, 102, 241, 0.45)' : 'rgba(99, 102, 241, 0.25)',
                    }
                  ]} 
                />

                {/* Home */}
                <TouchableOpacity 
                  style={styles.navItem} 
                  onPress={() => { triggerHaptic(); setActiveTab('home'); }}
                  activeOpacity={0.7}
                >
                  <Ionicons 
                    name={activeTab === 'home' ? "home" : "home-outline"} 
                    size={22} 
                    color={activeTab === 'home' ? Colors.primary : (isDark ? '#8E9AA8' : '#64748B')} 
                  />
                </TouchableOpacity>

                {/* Search */}
                <TouchableOpacity 
                  style={styles.navItem} 
                  onPress={() => { triggerHaptic(); setActiveTab('search'); }}
                  activeOpacity={0.7}
                >
                  <Ionicons 
                    name={activeTab === 'search' ? "search" : "search-outline"} 
                    size={22} 
                    color={activeTab === 'search' ? Colors.primary : (isDark ? '#8E9AA8' : '#64748B')} 
                  />
                </TouchableOpacity>

                {/* Upload Spot */}
                <TouchableOpacity 
                  style={styles.navItem} 
                  onPress={() => { triggerHaptic(); setActiveTab('upload'); }}
                  activeOpacity={0.7}
                >
                  <Ionicons 
                    name={activeTab === 'upload' ? "add-circle" : "add-circle-outline"} 
                    size={24} 
                    color={activeTab === 'upload' ? Colors.primary : (isDark ? '#8E9AA8' : '#64748B')} 
                  />
                </TouchableOpacity>

                {/* Profile / Gamification */}
                <TouchableOpacity 
                  style={styles.navItem} 
                  onPress={() => { triggerHaptic(); setActiveTab('profile'); }}
                  activeOpacity={0.7}
                >
                  <View style={{ position: 'relative' }}>
                    <Ionicons 
                      name={activeTab === 'profile' ? "person" : "person-outline"} 
                      size={22} 
                      color={activeTab === 'profile' ? Colors.primary : (isDark ? '#8E9AA8' : '#64748B')} 
                    />
                    {unreadCount > 0 && (
                       <View style={[styles.notificationBadge, { backgroundColor: Colors.secondary }]}>
                        <Text style={styles.notificationBadgeText}>{unreadCount}</Text>
                       </View>
                    )}
                  </View>
                </TouchableOpacity>

              </View>
            </BlurView>
          </View>
        </View>
      )}
    </View>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  navWrapper: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
    zIndex: 100,
  },
  shadowContainer: {
    borderRadius: 24,
    elevation: 8,
    shadowOffset: { width: 0, height: 10 },
  },
  navBar: {
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1.5,
  },
  navBarContent: {
    flexDirection: 'row',
    height: 70,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
    position: 'relative',
  },
  slidingIndicator: {
    position: 'absolute',
    height: 42,
    borderRadius: 14,
    left: 12, // match paddingHorizontal offset
    borderWidth: 1,
  },
  navItem: {
    flex: 1,
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    zIndex: 2,
  },
  navText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  notificationBadge: {
    position: 'absolute',
    top: -4,
    right: -6,
    width: 14,
    height: 14,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationBadgeText: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: 'bold',
  },
});
