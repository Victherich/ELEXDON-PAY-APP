import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  StatusBar,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';

export default function ComingSoonScreen() {
  const router = useRouter();

  const progressAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const progressAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(progressAnim, {
          toValue: 1,
          duration: 3000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(progressAnim, {
          toValue: 0,
          duration: 3000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
      ])
    );

    const rotateAnimation = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 8000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.08,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    );

    progressAnimation.start();
    rotateAnimation.start();
    pulseAnimation.start();

    return () => {
      progressAnimation.stop();
      rotateAnimation.stop();
      pulseAnimation.stop();
    };
  }, [progressAnim, rotateAnim, pulseAnim]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['10%', '100%'],
  });

  const rotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const handleGoBack = () => {
    router.back();
  };

  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor="#07111F"
        barStyle="light-content"
      />

      {/* BACK BUTTON */}
      <Pressable
        style={({ pressed }) => [
          styles.backButton,
          pressed && styles.backButtonPressed,
        ]}
        onPress={handleGoBack}
      >
        <Text style={styles.backButtonIcon}>‹</Text>
        <Text style={styles.backButtonText}>Back</Text>
      </Pressable>

      {/* BACKGROUND DECORATIVE CIRCLES */}
      <View style={styles.circleOne} />
      <View style={styles.circleTwo} />
      <View style={styles.circleThree} />

      {/* MAIN CONTENT */}
      <View style={styles.content}>
        {/* ANIMATED GEAR */}
        <Animated.View
          style={[
            styles.gearContainer,
            {
              transform: [{ rotate: rotation }],
            },
          ]}
        >
          <Text style={styles.gearIcon}>⚙</Text>
        </Animated.View>

        {/* COMING SOON */}
        <Animated.View
          style={{
            transform: [{ scale: pulseAnim }],
          }}
        >
          <Text style={styles.comingSoon}>
            COMING SOON
          </Text>
        </Animated.View>

        {/* WORK IN PROGRESS */}
        <Text style={styles.title}>
          WORK IN PROGRESS
        </Text>

        <Text style={styles.description}>
          We are still building something amazing for you.
        </Text>

        {/* PROGRESS BAR */}
        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>
              BUILDING EXPERIENCE
            </Text>

            <Text style={styles.progressStatus}>
              IN PROGRESS
            </Text>
          </View>

          <View style={styles.progressBackground}>
            <Animated.View
              style={[
                styles.progressFill,
                { width: progressWidth },
              ]}
            />
          </View>
        </View>

        {/* FOOTER */}
        <View style={styles.footer}>
          <View style={styles.footerDot} />

          <Text style={styles.footerText}>
            THANK YOU FOR YOUR PATIENCE
          </Text>
        </View>
      </View>
    </View>
  );
}

// --------------------------------------------------
// STYLES
// --------------------------------------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#07111F',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },

  content: {
    width: '100%',
    maxWidth: 500,
    paddingHorizontal: 28,
    alignItems: 'center',
    zIndex: 2,
  },

  // BACK BUTTON
  backButton: {
    position: 'absolute',
    top: 55,
    left: 20,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#102B50',
    borderWidth: 1,
    borderColor: '#2563EB',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
  },

  backButtonPressed: {
    opacity: 0.7,
  },

  backButtonIcon: {
    color: '#60A5FA',
    fontSize: 28,
    fontWeight: '700',
    marginRight: 6,
    lineHeight: 28,
  },

  backButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  // DECORATIVE CIRCLES
  circleOne: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#0D2342',
    top: -100,
    right: -100,
    opacity: 0.6,
  },

  circleTwo: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: '#102B50',
    bottom: -80,
    left: -80,
    opacity: 0.5,
  },

  circleThree: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 1,
    borderColor: '#1E3A5F',
    top: '35%',
    left: -50,
  },

  // GEAR
  gearContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#102B50',
    borderWidth: 1,
    borderColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    elevation: 10,
  },

  gearIcon: {
    fontSize: 55,
    color: '#60A5FA',
  },

  // TEXT
  comingSoon: {
    fontSize: 28,
    fontWeight: '900',
    color: '#60A5FA',
    letterSpacing: 4,
    textAlign: 'center',
    marginBottom: 15,
  },

  title: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 1.5,
    marginBottom: 15,
  },

  description: {
    fontSize: 17,
    fontWeight: '600',
    color: '#CBD5E1',
    textAlign: 'center',
    lineHeight: 26,
    marginBottom: 10,
  },

  // PROGRESS BAR
  progressSection: {
    width: '100%',
    marginBottom: 35,
    marginTop: 25,
  },

  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  progressLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },

  progressStatus: {
    color: '#60A5FA',
    fontSize: 11,
    fontWeight: '800',
  },

  progressBackground: {
    width: '100%',
    height: 8,
    backgroundColor: '#1E293B',
    borderRadius: 10,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 10,
  },

  // FOOTER
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  footerDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#22C55E',
    marginRight: 8,
  },

  footerText: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    textAlign: 'center',
  },
});