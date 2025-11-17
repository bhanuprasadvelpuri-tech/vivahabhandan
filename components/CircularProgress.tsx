import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface CircularProgressProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  backgroundColor?: string;
  progressColor?: string;
  textColor?: string;
  showPercentage?: boolean;
}

export default function CircularProgress({
  percentage,
  size = 120,
  strokeWidth = 12,
  backgroundColor = '#E0E0E0',
  progressColor = '#D7263D',
  textColor = '#003B73',
  showPercentage = true,
}: CircularProgressProps) {
  const progress = Math.min(Math.max(percentage, 0), 100);
  
  // Calculate the angle for the progress (0-360 degrees, starting from top)
  const angle = (progress / 100) * 360;
  
  // Determine which segments should be filled
  const fillTop = angle > 0;
  const fillRight = angle > 90;
  const fillBottom = angle > 180;
  const fillLeft = angle > 270;
  
  // Calculate rotation for the partial segment
  let rotation = 0;
  if (angle <= 90) {
    rotation = angle;
  } else if (angle <= 180) {
    rotation = 90;
  } else if (angle <= 270) {
    rotation = angle - 90;
  } else {
    rotation = 180;
  }

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* Background Circle */}
      <View
        style={[
          styles.circle,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: strokeWidth,
            borderColor: backgroundColor,
          },
        ]}
      />

      {/* Progress Circle - Using border colors for each quarter */}
      {progress > 0 && (
        <View
          style={[
            styles.progressCircle,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              borderWidth: strokeWidth,
              borderColor: backgroundColor,
              borderTopColor: fillTop ? progressColor : backgroundColor,
              borderRightColor: fillRight ? progressColor : backgroundColor,
              borderBottomColor: fillBottom ? progressColor : backgroundColor,
              borderLeftColor: fillLeft ? progressColor : backgroundColor,
            },
          ]}
        />
      )}

      {/* Inner white circle for text background */}
      <View
        style={[
          styles.innerCircle,
          {
            width: size - strokeWidth * 2,
            height: size - strokeWidth * 2,
            borderRadius: (size - strokeWidth * 2) / 2,
            backgroundColor: '#FFFFFF',
          },
        ]}
      />

      {/* Percentage Text */}
      {showPercentage && (
        <View style={styles.textContainer}>
          <Text style={[styles.percentageText, { color: textColor, fontSize: size * 0.2 }]}>
            {Math.round(progress)}%
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  circle: {
    position: 'absolute',
  },
  progressCircle: {
    position: 'absolute',
  },
  innerCircle: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  percentageText: {
    fontWeight: '800',
  },
});
