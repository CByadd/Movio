import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const { width } = Dimensions.get('window');

const genreWaveColors = {
  Action: '#2b5876',
  Adventure: '#764ba2',
  Comedy: '#1f4037',
  Drama: '#485563',
  Horror: '#232526',
  Romance: '#642B73',
  SciFi: '#0f2027',
  default: '#111',
};

export default function GenreWave({ genre = 'default' }) {
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(translateY, {
          toValue: 10,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const waveColor = genreWaveColors[genre] || genreWaveColors.default;

  return (
    <Animated.View
      style={{
        position: 'absolute',
        bottom: 0,
        width: width,
        height: 200,
        transform: [{ translateY }],
        zIndex: -1,
      }}
    >
      <Svg height="200" width="100%" viewBox="0 0 1440 320">
        <Path
          fill={waveColor}
          fillOpacity="0.3"
          d="M0,160L60,176C120,192,240,224,360,229.3C480,235,600,213,720,192C840,171,960,149,1080,149.3C1200,149,1320,171,1380,181.3L1440,192L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z"
        />
      </Svg>
    </Animated.View>
  );
}
