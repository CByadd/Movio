import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  Animated,
  Dimensions,
  Image,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import GenreWave from '../components/GenreWave';

const { width } = Dimensions.get('window');
const POSTER_HEIGHT = 300;
const OMDB_API_KEY = '2fb5e70';

const genreColors = {
  Action: ['#0f0c29', '#302b63', '#24243e'],
  Adventure: ['#1f1c2c', '#928dab'],
  Comedy: ['#373B44', '#4286f4'],
  Drama: ['#232526', '#414345'],
  Horror: ['#000000', '#434343'],
  Romance: ['#41295a', '#2F0743'],
  SciFi: ['#0f0c29', '#1b1f3b', '#1e1e2f'],
  default: ['#111', '#222'],
};

export default function DetailsScreen({ route,navigation }) {
  const { id ,onUpdateMovie, onDeleteMovie} = route.params;
  const [movie, setMovie] = useState(null);
  const scrollY = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const handleWatched = () => {
    if (movie && onUpdateMovie) {
      onUpdateMovie({
        id: movie.imdbID,
        title: movie.Title,
        Poster: movie.Poster,
        category: 'Watched',
      });
      navigation.goBack();
    }
  };

  const handleDelete = () => {
    if (onDeleteMovie) {
      onDeleteMovie(id);
      navigation.goBack();
    }
  };


  useEffect(() => {
    fetch(`https://www.omdbapi.com/?i=${id}&apikey=${OMDB_API_KEY}`)
      .then((res) => res.json())
      .then((data) => {
        setMovie(data);
        fadeAnim.setValue(0);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }).start();
      });
  }, [id]);

  if (!movie) {
    return (
      <SafeAreaView className="flex-1 bg-black justify-center items-center">
        <ActivityIndicator size="large" color="white" />
      </SafeAreaView>
    );
  }

  const genre = movie.Genre?.split(',')[0]?.trim();
  const gradientColors = genreColors[genre] || genreColors.default;

  const posterTranslateY = scrollY.interpolate({
    inputRange: [0, 200],
    outputRange: [0, -50],
    extrapolate: 'clamp',
  });

  return (
    <View className="flex-1 bg-black">
      {/* Genre-Based Animated Gradient Background */}
      <Animated.View className="absolute inset-0">
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          className="absolute inset-0"
        />
        <GenreWave genre={genre} />
      </Animated.View>

      <Animated.ScrollView
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
      >
        {/* Poster Parallax with Blur */}
        <View className="items-center mt-12">
          <Animated.View
            className="rounded-2xl overflow-hidden w-[65%] h-[300px] bg-zinc-800 shadow-xl"
            style={{
              transform: [{ translateY: posterTranslateY }],
              opacity: fadeAnim,
            }}
          >
            <BlurView intensity={60} tint="dark" className="absolute inset-0" />
            <Image
              source={{
                uri:
                  movie.Poster !== 'N/A'
                    ? movie.Poster
                    : 'https://via.placeholder.com/300x450?text=No+Image',
              }}
              className="w-full h-full"
              resizeMode="cover"
            />
          </Animated.View>
        </View>
          <View className="flex-row justify-around mt-8 mb-10 px-6">
        <TouchableOpacity
          onPress={handleWatched}
          className="bg-green-600 px-6 py-3 rounded-xl"
        >
          <Text className="text-white font-bold">✔ Watched</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleDelete}
          className="bg-red-600 px-6 py-3 rounded-xl"
        >
          <Text className="text-white font-bold">🗑 Delete</Text>
        </TouchableOpacity>
      </View>

        {/* Content */}
        <View className="mt-6 px-5">
          <Text className="text-white text-3xl font-bold text-center">{movie.Title}</Text>
          <Text className="text-zinc-300 text-center mt-1">{movie.Year} • {movie.Genre}</Text>

          <Text className="text-zinc-200 mt-4 leading-6">{movie.Plot}</Text>

          <View className="mt-5">
            <Text className="text-zinc-400 text-sm">🎬 Director</Text>
            <Text className="text-white text-lg">{movie.Director}</Text>
          </View>

          <View className="mt-4">
            <Text className="text-zinc-400 text-sm">⭐ IMDB Rating</Text>
            <Text className="text-white text-lg">{movie.imdbRating}</Text>
          </View>
          <View className="mt-4">
  <Text className="text-zinc-400 text-sm">⏱️ Runtime</Text>
  <Text className="text-white text-lg">{movie.Runtime}</Text>
</View>

<View className="mt-4">
  <Text className="text-zinc-400 text-sm">🎭 Actors</Text>
  <Text className="text-white text-lg">{movie.Actors}</Text>
</View>

<View className="mt-4">
  <Text className="text-zinc-400 text-sm">🖋️ Writer</Text>
  <Text className="text-white text-lg">{movie.Writer}</Text>
</View>

<View className="mt-4">
  <Text className="text-zinc-400 text-sm">🎤 Language</Text>
  <Text className="text-white text-lg">{movie.Language}</Text>
</View>

<View className="mt-4">
  <Text className="text-zinc-400 text-sm">🌍 Country</Text>
  <Text className="text-white text-lg">{movie.Country}</Text>
</View>

<View className="mt-4">
  <Text className="text-zinc-400 text-sm">🏆 Awards</Text>
  <Text className="text-white text-lg">{movie.Awards}</Text>
</View>

<View className="mt-4">
  <Text className="text-zinc-400 text-sm">💰 Box Office</Text>
  <Text className="text-white text-lg">{movie.BoxOffice || 'N/A'}</Text>
</View>

<View className="mt-4">
  <Text className="text-zinc-400 text-sm">🏢 Production</Text>
  <Text className="text-white text-lg">{movie.Production || 'N/A'}</Text>
</View>

<View className="mt-4">
  <Text className="text-zinc-400 text-sm">🔞 Rated</Text>
  <Text className="text-white text-lg">{movie.Rated}</Text>
</View>

<View className="mt-4">
  <Text className="text-zinc-400 text-sm">📅 Released</Text>
  <Text className="text-white text-lg">{movie.Released}</Text>
</View>

        </View>

        
      </Animated.ScrollView>
    </View>
  );
}
