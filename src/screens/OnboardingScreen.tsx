import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { Colors } from '../theme/colors';

const { width, height } = Dimensions.get('window');

interface OnboardingScreenProps {
  onFinish: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onFinish }) => {
  const { theme, triggerHaptic } = useApp();
  const [currentStep, setCurrentStep] = useState(0);
  const isDark = theme === 'dark';

  // Animation Refs
  const fadeAnim1 = useRef(new Animated.Value(0)).current;
  const pinAnim1 = useRef(new Animated.Value(20)).current;
  const pinAnim2 = useRef(new Animated.Value(40)).current;
  const pinAnim3 = useRef(new Animated.Value(60)).current;

  const userAnim1 = useRef(new Animated.Value(0)).current;
  const userAnim2 = useRef(new Animated.Value(0)).current;

  const cardExpandAnim = useRef(new Animated.Value(100)).current;
  const cardOpacityAnim = useRef(new Animated.Value(0)).current;

  // Crossfade step opacities
  const step0Opacity = useRef(new Animated.Value(1)).current;
  const step1Opacity = useRef(new Animated.Value(0)).current;
  const step2Opacity = useRef(new Animated.Value(0)).current;
  const step3Opacity = useRef(new Animated.Value(0)).current;

  const [gpsEnabled, setGpsEnabled] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  useEffect(() => {
    // Crossfade and scale transition between steps
    Animated.parallel([
      Animated.timing(step0Opacity, { toValue: currentStep === 0 ? 1 : 0, duration: 500, useNativeDriver: true }),
      Animated.timing(step1Opacity, { toValue: currentStep === 1 ? 1 : 0, duration: 500, useNativeDriver: true }),
      Animated.timing(step2Opacity, { toValue: currentStep === 2 ? 1 : 0, duration: 500, useNativeDriver: true }),
      Animated.timing(step3Opacity, { toValue: currentStep === 3 ? 1 : 0, duration: 500, useNativeDriver: true }),
    ]).start();

    // Reset and trigger animations based on step
    if (currentStep === 0) {
      fadeAnim1.setValue(0);
      pinAnim1.setValue(30);
      pinAnim2.setValue(50);
      pinAnim3.setValue(70);

      Animated.parallel([
        Animated.timing(fadeAnim1, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.spring(pinAnim1, { toValue: 0, friction: 6, useNativeDriver: true }),
        Animated.spring(pinAnim2, { toValue: 0, friction: 5, useNativeDriver: true }),
        Animated.spring(pinAnim3, { toValue: 0, friction: 7, useNativeDriver: true }),
      ]).start();
    } else if (currentStep === 1) {
      userAnim1.setValue(-50);
      userAnim2.setValue(50);
      Animated.parallel([
        Animated.spring(userAnim1, { toValue: 0, friction: 5, useNativeDriver: true }),
        Animated.spring(userAnim2, { toValue: 0, friction: 5, useNativeDriver: true }),
      ]).start();
    } else if (currentStep === 2) {
      cardExpandAnim.setValue(60);
      cardOpacityAnim.setValue(0);
      Animated.parallel([
        Animated.timing(cardExpandAnim, { toValue: 120, duration: 600, useNativeDriver: false }),
        Animated.timing(cardOpacityAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]).start();
    }
  }, [currentStep]);

  const handleNext = () => {
    triggerHaptic();
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    } else {
      onFinish();
    }
  };

  const renderAnimation = () => {
    return (
      <View style={[styles.animContainer, { position: 'relative' }]}>
        {/* Screen 1 Welcome */}
        <Animated.View 
          pointerEvents={currentStep === 0 ? 'auto' : 'none'}
          style={[
            styles.absoluteStep, 
            { 
              opacity: step0Opacity,
              transform: [{ 
                scale: step0Opacity.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) 
              }]
            }
          ]}
        >
          <Animated.View style={{ opacity: fadeAnim1, alignItems: 'center' }}>
            <View style={styles.cityGrid}>
              <View style={styles.streetHorizontal} />
              <View style={[styles.streetHorizontal, { top: '60%' }]} />
              <View style={styles.streetVertical} />
              <View style={[styles.streetVertical, { left: '70%' }]} />

              <Animated.View style={[styles.pinWrapper, { left: '25%', top: '20%', transform: [{ translateY: pinAnim1 }] }]}>
                <Ionicons name="pin" size={42} color={Colors.primary} />
              </Animated.View>
              <Animated.View style={[styles.pinWrapper, { left: '60%', top: '45%', transform: [{ translateY: pinAnim2 }] }]}>
                <Ionicons name="pin" size={34} color={Colors.warning} />
              </Animated.View>
              <Animated.View style={[styles.pinWrapper, { left: '40%', top: '70%', transform: [{ translateY: pinAnim3 }] }]}>
                <Ionicons name="pin" size={38} color={Colors.success} />
              </Animated.View>
            </View>
          </Animated.View>
        </Animated.View>

        {/* Screen 2 Community Driven */}
        <Animated.View 
          pointerEvents={currentStep === 1 ? 'auto' : 'none'}
          style={[
            styles.absoluteStep, 
            { 
              opacity: step1Opacity,
              transform: [{ 
                scale: step1Opacity.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) 
              }]
            }
          ]}
        >
          <View style={styles.userCircleContainer}>
            <Animated.View style={[styles.userNode, { transform: [{ translateX: userAnim1 }] }]}>
              <Ionicons name="person-circle" size={54} color="#FFFFFF" />
              <View style={styles.addSpotBubble}>
                <Ionicons name="add" size={14} color={Colors.success} />
              </View>
            </Animated.View>
            <View style={[styles.userNode, { transform: [{ scale: 1.2 }] }]}>
              <Ionicons name="map" size={74} color={Colors.primary} />
            </View>
            <Animated.View style={[styles.userNode, { transform: [{ translateX: userAnim2 }] }]}>
              <Ionicons name="person-circle" size={54} color={Colors.warning} />
              <View style={styles.reviewSpotBubble}>
                <Ionicons name="star" size={12} color="#FFFFFF" />
              </View>
            </Animated.View>
          </View>
        </Animated.View>

        {/* Screen 3 Hidden Gems */}
        <Animated.View 
          pointerEvents={currentStep === 2 ? 'auto' : 'none'}
          style={[
            styles.absoluteStep, 
            { 
              opacity: step2Opacity,
              transform: [{ 
                scale: step2Opacity.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) 
              }]
            }
          ]}
        >
          <Animated.View style={[styles.expandingCard, { height: cardExpandAnim }]}>
            <View style={styles.cardHeader}>
              <Ionicons name="sparkles" size={24} color={Colors.warning} />
              <Text style={styles.cardTitle}>Secret Sunset Peak</Text>
            </View>
            <Animated.View style={{ opacity: cardOpacityAnim, marginTop: 10 }}>
              <Text style={styles.cardDesc}>"A hidden outcrop in Hyderabad with breathtaking views..."</Text>
              <View style={styles.cardRow}>
                <Text style={styles.cardScore}>⭐ 4.9</Text>
                <Text style={styles.cardCategory}>Hidden Gem</Text>
              </View>
            </Animated.View>
          </Animated.View>
        </Animated.View>

        {/* Screen 4 Enable Permissions */}
        <Animated.View 
          pointerEvents={currentStep === 3 ? 'auto' : 'none'}
          style={[
            styles.absoluteStep, 
            { 
              opacity: step3Opacity,
              transform: [{ 
                scale: step3Opacity.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) 
              }]
            }
          ]}
        >
          <View style={styles.permissionsContainer}>
            <TouchableOpacity 
              style={[styles.permissionRow, gpsEnabled && styles.permissionRowActive]} 
              activeOpacity={0.8}
              onPress={() => {
                triggerHaptic();
                setGpsEnabled(!gpsEnabled);
              }}
            >
              <View style={styles.permissionLeft}>
                <View style={[styles.iconBox, { backgroundColor: Colors.primary }]}>
                  <Ionicons name="location" size={24} color="#FFFFFF" />
                </View>
                <View style={styles.permissionTextContainer}>
                  <Text style={styles.permissionTitle}>GPS Location Access</Text>
                  <Text style={styles.permissionDesc}>Required to pinpoint hidden gems nearby.</Text>
                </View>
              </View>
              <Ionicons 
                name={gpsEnabled ? "checkmark-circle" : "ellipse-outline"} 
                size={28} 
                color={gpsEnabled ? Colors.success : "#4E5464"} 
              />
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.permissionRow, notificationsEnabled && styles.permissionRowActive]} 
              activeOpacity={0.8}
              onPress={() => {
                triggerHaptic();
                setNotificationsEnabled(!notificationsEnabled);
              }}
            >
              <View style={styles.permissionLeft}>
                <View style={[styles.iconBox, { backgroundColor: Colors.success }]}>
                  <Ionicons name="notifications" size={24} color="#FFFFFF" />
                </View>
                <View style={styles.permissionTextContainer}>
                  <Text style={styles.permissionTitle}>Push Notifications</Text>
                  <Text style={styles.permissionDesc}>Get alerts when places get approved.</Text>
                </View>
              </View>
              <Ionicons 
                name={notificationsEnabled ? "checkmark-circle" : "ellipse-outline"} 
                size={28} 
                color={notificationsEnabled ? Colors.success : "#4E5464"} 
              />
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    );
  };

  const getStepText = () => {
    switch (currentStep) {
      case 0: return { title: 'Welcome to Nearbyy', subtitle: 'Discover amazing, handpicked places around Hyderabad.' };
      case 1: return { title: 'Community Driven', subtitle: 'Real recommendations and unfiltered feedback from real people.' };
      case 2: return { title: 'Hidden Gems', subtitle: 'Find the secret overlooks, street food, and viewpoints you never knew existed.' };
      default: return { title: 'Permissions', subtitle: 'Enable location and alerts to unlock the full flagship experience.' };
    }
  };

  const texts = getStepText();

  return (
    <LinearGradient
      colors={isDark ? [Colors.dark.background, '#161922'] : [Colors.light.background, '#EAECEF']}
      style={styles.container}
    >
      {/* Top Progress Indicator */}
      <View style={styles.progressHeader}>
        {[0, 1, 2, 3].map((idx) => (
          <View 
            key={idx} 
            style={[
              styles.progressBar, 
              { 
                backgroundColor: currentStep >= idx 
                  ? Colors.primary 
                  : (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)') 
              }
            ]} 
          />
        ))}
      </View>

      {/* Animation Area */}
      <View style={styles.contentArea}>
        {renderAnimation()}
      </View>

      {/* Details Area */}
      <View style={styles.textContainer}>
        <Text style={[styles.title, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>
          {texts.title}
        </Text>
        <Text style={[styles.subtitle, { color: isDark ? '#A0A5B5' : '#4E5464' }]}>
          {texts.subtitle}
        </Text>
      </View>

      {/* Button Action */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.btnPrimary} 
          activeOpacity={0.8}
          onPress={handleNext}
        >
          <LinearGradient
            colors={Colors.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.btnGradient}
          >
            <Text style={styles.btnText}>
              {currentStep === 3 ? 'Start Exploring' : 'Continue'}
            </Text>
            <Ionicons name="arrow-forward" size={18} color="#FFFFFF" style={{ marginLeft: 6 }} />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 20,
  },
  progressBar: {
    height: 4,
    flex: 1,
    marginHorizontal: 4,
    borderRadius: 2,
  },
  contentArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  animContainer: {
    width: '100%',
    height: 250,
    justifyContent: 'center',
    alignItems: 'center',
  },
  absoluteStep: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  cityGrid: {
    width: 220,
    height: 220,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    overflow: 'hidden',
    position: 'relative',
  },
  streetHorizontal: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    top: '30%',
  },
  streetVertical: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    left: '35%',
  },
  pinWrapper: {
    position: 'absolute',
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userCircleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '80%',
  },
  userNode: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  addSpotBubble: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#00C896',
    borderRadius: 10,
    padding: 2,
  },
  reviewSpotBubble: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#FFB800',
    borderRadius: 10,
    padding: 3,
  },
  expandingCard: {
    width: width * 0.75,
    backgroundColor: 'rgba(26, 29, 36, 0.85)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 24,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
    justifyContent: 'center',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardTitle: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 8,
  },
  cardDesc: {
    color: '#A0A5B5',
    fontSize: 12,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  cardScore: {
    color: '#FFB800',
    fontWeight: 'bold',
    fontSize: 12,
  },
  cardCategory: {
    color: '#00C896',
    fontWeight: 'bold',
    fontSize: 11,
  },
  permissionsContainer: {
    width: '100%',
    paddingHorizontal: 8,
  },
  permissionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    padding: 16,
    borderRadius: 20,
    marginBottom: 16,
  },
  permissionRowActive: {
    borderColor: '#00C896',
    backgroundColor: 'rgba(0, 200, 150, 0.05)',
  },
  permissionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  permissionTextContainer: {
    flex: 1,
  },
  permissionTitle: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 2,
  },
  permissionDesc: {
    color: '#A0A5B5',
    fontSize: 11,
  },
  textContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 10,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 12,
  },
  footer: {
    width: '100%',
  },
  btnPrimary: {
    borderRadius: 18,
    height: 56,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
    overflow: 'hidden',
  },
  btnGradient: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    height: '100%',
    borderRadius: 18,
  },
  btnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
export default OnboardingScreen;
