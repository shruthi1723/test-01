import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import theme from '../theme/theme';

/**
 * Calm, friendly speech-related illustration built with native views and icons
 * so it scales crisply across Android, iOS, and Web without external image assets.
 */
export default function FriendlyIllustration({ size = 210 }) {
  const bubbleSize = size * 0.62;

  return (
    <View
      style={[styles.container, { width: size, height: size }]}
      accessible
      accessibilityRole="image"
      accessibilityLabel="Friendly speech practice illustration showing gentle sound waves and speech bubbles"
    >
      {/* Outer calm ring */}
      <View
        style={[
          styles.outerRing,
          { width: size, height: size, borderRadius: size / 2 },
        ]}
      />

      {/* Inner pastel ring */}
      <View
        style={[
          styles.innerRing,
          {
            width: size * 0.8,
            height: size * 0.8,
            borderRadius: (size * 0.8) / 2,
          },
        ]}
      />

      {/* Center speech circle with sound waves */}
      <View
        style={[
          styles.centerBubble,
          {
            width: bubbleSize,
            height: bubbleSize,
            borderRadius: bubbleSize / 2,
          },
        ]}
      >
        <View style={styles.waveRow}>
          <View style={[styles.waveBar, styles.waveShort, { backgroundColor: theme.colors.primaryLight }]} />
          <View style={[styles.waveBar, styles.waveMed, { backgroundColor: theme.colors.secondaryLight }]} />
          <View style={[styles.waveBar, styles.waveTall, { backgroundColor: theme.colors.card }]} />
          <View style={[styles.waveBar, styles.waveMed, { backgroundColor: theme.colors.easyOnset }]} />
          <View style={[styles.waveBar, styles.waveShort, { backgroundColor: theme.colors.primaryLight }]} />
        </View>
      </View>

      {/* Floating top-right chat bubble */}
      <View style={[styles.floatingBadge, styles.topRightBadge]}>
        <Ionicons name="chatbubbles-outline" size={22} color={theme.colors.easyOnsetAccent} />
      </View>

      {/* Floating bottom-left leaf/calm icon */}
      <View style={[styles.floatingBadge, styles.bottomLeftBadge]}>
        <Ionicons name="leaf-outline" size={20} color={theme.colors.slowSpeechAccent} />
      </View>

      {/* Floating bottom-right mic icon */}
      <View style={[styles.floatingBadge, styles.bottomRightBadge]}>
        <Ionicons name="mic-outline" size={20} color={theme.colors.phoneCallAccent} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  outerRing: {
    position: 'absolute',
    backgroundColor: theme.colors.primarySoft,
    borderWidth: 1,
    borderColor: theme.colors.primaryLight,
  },
  innerRing: {
    position: 'absolute',
    backgroundColor: theme.colors.secondarySoft,
  },
  centerBubble: {
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.card,
  },
  waveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  waveBar: {
    width: 7,
    borderRadius: theme.borderRadius.round,
  },
  waveShort: {
    height: 18,
  },
  waveMed: {
    height: 32,
  },
  waveTall: {
    height: 46,
  },
  floatingBadge: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.soft,
    borderWidth: 2,
    borderColor: theme.colors.card,
  },
  topRightBadge: {
    top: 10,
    right: 6,
    backgroundColor: theme.colors.easyOnset,
  },
  bottomLeftBadge: {
    bottom: 18,
    left: 2,
    backgroundColor: theme.colors.slowSpeech,
  },
  bottomRightBadge: {
    bottom: 8,
    right: 16,
    backgroundColor: theme.colors.phoneCall,
  },
});
