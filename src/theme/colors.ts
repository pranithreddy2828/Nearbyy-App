// Centralized premium color palette for Nearbyy

export const Colors = {
  // Brand colors
  primary: '#6366F1', // Royal Indigo
  secondary: '#F43F5E', // Sunset Rose
  success: '#10B981', // Mint Green
  warning: '#F59E0B', // Amber
  danger: '#EF4444', // Red
  
  // Signature Gradient
  gradient: ['#6366F1', '#F43F5E'] as [string, string],
  gradientAlt: ['#7C3AED', '#FF4E50'] as [string, string],
  
  // Theme-specific colors
  dark: {
    background: '#000000', // Obsidian Midnight -> Pure Black
    cardBg: ['rgba(17, 24, 39, 0.75)', 'rgba(9, 13, 22, 0.9)'] as [string, string],
    border: 'rgba(255, 255, 255, 0.08)',
    textPrimary: '#F8FAFC', // Slate 50
    textSecondary: '#CBD5E1', // Slate 300
    textMuted: '#64748B', // Slate 500
    navBg: 'rgba(0, 0, 0, 0.85)',
    activeNavItem: 'rgba(99, 102, 241, 0.15)',
  },
  light: {
    background: '#FFFFFF', // Slate Lavender White -> Pure White
    cardBg: ['rgba(255, 255, 255, 0.92)', 'rgba(240, 242, 253, 0.95)'] as [string, string],
    border: 'rgba(99, 102, 241, 0.15)',
    textPrimary: '#0F172A', // Slate 900
    textSecondary: '#475569', // Slate 600
    textMuted: '#94A3B8', // Slate 400
    navBg: 'rgba(255, 255, 255, 0.85)',
    activeNavItem: 'rgba(99, 102, 241, 0.08)',
  }
};
