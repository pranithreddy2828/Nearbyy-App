import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import GlassCard from '../components/GlassCard';
import { Colors } from '../theme/colors';

export const AuthScreen: React.FC = () => {
  const { login, theme, triggerHaptic } = useApp();
  const isDark = theme === 'dark';

  const [loading, setLoading] = useState(false);

  const handleSocialLogin = async (provider: string) => {
    triggerHaptic();
    setLoading(true);
    // Simulate API request delay
    setTimeout(async () => {
      await login(`${provider.toLowerCase()}@nearbyy.com`, provider);
      setLoading(false);
    }, 1200);
  };

  const renderContent = () => {
    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>
            Connecting to Nearbyy...
          </Text>
          <View style={styles.spinner} />
        </View>
      );
    }

    return (
      <View style={styles.optionsContainer}>
        {/* Google */}
        <TouchableOpacity style={[styles.socialBtn, { backgroundColor: '#FFFFFF' }]} onPress={() => handleSocialLogin('Google')}>
          <Ionicons name="logo-google" size={20} color="#000000" style={styles.socialIcon} />
          <Text style={[styles.socialText, { color: '#000000' }]}>Continue with Google</Text>
        </TouchableOpacity>

        {/* Dummy Admin */}
        <TouchableOpacity 
          style={[styles.socialBtn, { backgroundColor: isDark ? 'rgba(99, 102, 241, 0.1)' : 'rgba(99, 102, 241, 0.05)', borderColor: Colors.primary, borderWidth: 1 }]} 
          onPress={() => handleSocialLogin('Admin')}
        >
          <Ionicons name="shield-checkmark" size={20} color={Colors.primary} style={styles.socialIcon} />
          <Text style={[styles.socialText, { color: Colors.primary }]}>Login as Admin (Demo)</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <LinearGradient
      colors={isDark ? [Colors.dark.background, '#161922'] : [Colors.light.background, '#EAECEF']}
      style={styles.container}
    >
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <View style={styles.logoBadge}>
              <Ionicons name="sparkles" size={28} color="#FFB800" />
            </View>
            <Text style={[styles.logoText, { color: isDark ? '#FFFFFF' : '#1A1D24' }]}>Nearbyy</Text>
            <Text style={[styles.logoSubtitle, { color: isDark ? '#A0A5B5' : '#4E5464' }]}>
              curated by community, loved by locals.
            </Text>
          </View>

          {renderContent()}

          <Text style={[styles.termsText, { color: isDark ? '#5B6275' : '#8A92A6' }]}>
            By signing in, you agree to our Terms of Service and Privacy Policy.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 60,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoBadge: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 184, 0, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  logoText: {
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  logoSubtitle: {
    fontSize: 14,
    marginTop: 6,
    textAlign: 'center',
  },
  optionsContainer: {
    width: '100%',
    marginBottom: 20,
  },
  socialBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 54,
    borderRadius: 16,
    marginBottom: 14,
    paddingHorizontal: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  socialIcon: {
    marginRight: 12,
  },
  socialText: {
    fontWeight: 'bold',
    fontSize: 15,
  },
  card: {
    padding: 24,
    width: '100%',
    marginBottom: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  input: {
    height: 50,
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
    fontSize: 14,
  },
  actionBtn: {
    height: 50,
    borderRadius: 12,
    marginTop: 8,
    overflow: 'hidden',
  },
  actionBtnGradient: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    borderRadius: 12,
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  infoText: {
    color: '#A0A5B5',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 16,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  spinner: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 3,
    borderColor: Colors.primary,
    borderTopColor: 'transparent',
  },
  termsText: {
    fontSize: 11,
    textAlign: 'center',
    paddingHorizontal: 20,
    marginTop: 10,
    lineHeight: 16,
  },
});
export default AuthScreen;
