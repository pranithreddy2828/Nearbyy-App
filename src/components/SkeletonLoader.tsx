import React, { useEffect, useRef } from 'react';
import { StyleSheet, Animated, ViewStyle, View } from 'react-native';
import { useApp } from '../context/AppContext';

interface SkeletonLoaderProps {
  width: number | string;
  height: number | string;
  borderRadius?: number;
  style?: ViewStyle;
  circle?: boolean;
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  width,
  height,
  borderRadius = 8,
  style,
  circle = false,
}) => {
  const { theme } = useApp();
  const isDark = theme === 'dark';
  const pulseAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();

    return () => animation.stop();
  }, [pulseAnim]);

  const backgroundColor = isDark ? '#232732' : '#EAECEF';
  const finalRadius = circle ? (typeof width === 'number' ? width / 2 : 50) : borderRadius;

  return (
    <Animated.View
      style={[
        {
          width: width as any,
          height: height as any,
          borderRadius: finalRadius,
          backgroundColor,
          opacity: pulseAnim,
        },
        style,
      ]}
    />
  );
};

export const PlaceCardSkeleton = () => (
  <View style={styles.card}>
    <SkeletonLoader width="100%" height={150} borderRadius={16} />
    <View style={styles.content}>
      <SkeletonLoader width="60%" height={18} style={{ marginBottom: 8 }} />
      <SkeletonLoader width="40%" height={12} style={{ marginBottom: 16 }} />
      <View style={styles.footer}>
        <SkeletonLoader width={80} height={12} />
        <SkeletonLoader width={40} height={12} />
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    marginBottom: 16,
    padding: 12,
  },
  content: {
    marginTop: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
export default SkeletonLoader;
