/**
 * RaveX Feed Redesign - Design Tokens
 * Centralized theme system for the feed
 */

export const FeedTokens = {
  // Colors
  colors: {
    background: {
      primary: '#0a0a0a',      // Deep void
      secondary: '#131313',    // Slightly lifted
      card: 'rgba(26, 26, 26, 0.85)',  // Glassmorphic
    },
    
    neon: {
      purple: '#cdbdff',       // Primary brand
      pink: '#ff40b1',         // Secondary energy
      cyan: '#3cd7ff',         // Tertiary tech
      green: '#39ff14',        // Success/Live
      yellow: '#ffed4e',       // Warning/Hot
      orange: '#ff6b35',       // Urgent/FOMO
    },
    
    text: {
      primary: '#ffffff',      // Headlines
      secondary: '#e5e2e1',    // Body
      tertiary: '#cac3d8',     // Metadata
      muted: 'rgba(255, 255, 255, 0.5)',
    },
    
    glass: {
      card: 'rgba(26, 26, 26, 0.85)',
      cardBorder: 'rgba(205, 189, 255, 0.12)',
      overlay: 'rgba(10, 10, 10, 0.60)',
    },
  },
  
  // Spacing (8pt grid)
  spacing: {
    xxs: 4,
    xs: 8,
    sm: 12,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  
  // Border Radius
  borderRadius: {
    none: 0,
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 28,
    full: 999,
  },
  
  // Typography
  typography: {
    display: {
      fontFamily: 'System',
      fontSize: 22,
      fontWeight: '900' as const,
      letterSpacing: -0.3,
      lineHeight: 28,
    },
    headline: {
      fontFamily: 'System',
      fontSize: 18,
      fontWeight: '700' as const,
      letterSpacing: 0,
      lineHeight: 24,
    },
    body: {
      fontFamily: 'System',
      fontSize: 14,
      fontWeight: '400' as const,
      letterSpacing: 0,
      lineHeight: 22,
    },
    label: {
      fontFamily: 'System',
      fontSize: 12,
      fontWeight: '600' as const,
      letterSpacing: 0.5,
      lineHeight: 16,
    },
    small: {
      fontFamily: 'System',
      fontSize: 11,
      fontWeight: '500' as const,
      letterSpacing: 0.3,
      lineHeight: 14,
    },
  },
  
  // Shadows
  shadows: {
    card: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 12,
      elevation: 4,
    },
    glowPurple: {
      shadowColor: '#7b4dff',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.6,
      shadowRadius: 16,
      elevation: 8,
    },
    glowPink: {
      shadowColor: '#ff40b1',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.6,
      shadowRadius: 16,
      elevation: 8,
    },
  },
  
  // Animation
  animation: {
    duration: {
      instant: 100,
      fast: 200,
      normal: 300,
      slow: 500,
    },
    stagger: 60, // ms between card entrances
  },
  
  // Card Heights
  cardHeights: {
    hero: 420,
    mystery: 320,
    artist: 280,
    community: 260,
    social: 240,
    poll: 220,
    light: 180,
  },
} as const;

export type FeedTokens = typeof FeedTokens;
