import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';

import { Colors } from '../theme/colors';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  gradientColors?: string[];
  borderWidth?: number;
}

export const GlassCard: React.FC<GlassCardProps> = ({ 
  children, 
  style, 
  gradientColors,
  borderWidth = 1 
}) => {
  const { theme } = useApp();
  const isDark = theme === 'dark';

  const colors = gradientColors || (isDark ? Colors.dark.cardBg : Colors.light.cardBg);
  const borderColor = isDark ? Colors.dark.border : Colors.light.border;
  const shadowColor = isDark ? '#000000' : '#6366F1';
  const shadowOpacity = isDark ? 0.25 : 0.08;
  const shadowRadius = isDark ? 18 : 16;
  const shadowOffset = isDark ? { width: 0, height: 10 } : { width: 0, height: 8 };

  return (
    <View style={[
      styles.shadowContainer, 
      { shadowColor, shadowOpacity, shadowRadius, shadowOffset }, 
      style
    ]}>
      <LinearGradient
        colors={colors as [any, any, ...any[]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.gradient,
          { 
            borderColor, 
            borderWidth 
          }
        ]}
      >
        {children}
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  shadowContainer: {
    elevation: 8,
    borderRadius: 24,
  },
  gradient: {
    borderRadius: 24,
    overflow: 'hidden',
  },
});
export default GlassCard;
