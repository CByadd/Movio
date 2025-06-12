import React, { useState,useEffect } from 'react';
import { useRoute } from '@react-navigation/native';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Pressable,
  ActivityIndicator,
  ImageBackground,
  Dimensions,
  SectionList
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useNavigation } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import SearchModal from 'components/SearchModal';

const OMDB_API_KEY = '2fb5e70';
const { width } = Dimensions.get('window');
const ITEM_WIDTH = width / 3.4; // for 3 items per row with spacing





export default function HomeScreen() {
  const [movies, setMovies] = useState([
    { id: '1', title: 'Inception', Poster: 'https://via.placeholder.com/300x160' },
    { id: '2', title: 'Interstellar', Poster: 'https://via.placeholder.com/300x160' },
    { id: '3', title: 'The Dark Knight', Poster: 'https://via.placeholder.com/300x160' },
  ]);
  const [isModalVisible, setModalVisible] = useState(false);
  const [search, setSearch] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const route = useRoute();
  const [loading, setLoading] = useState(false);

  const navigation = useNavigation();

  useEffect(() => {
  if (route.params?.openModal) {
    setModalVisible(true);
  }
}, [route.params]);

  const fetchMovies = async () => {
    setLoading(true);
    try {
      const res = await fetch(`https://www.omdbapi.com/?s=${search}&apikey=${OMDB_API_KEY}`);
      const data = await res.json();
      if (data.Search) setResults(data.Search);
      else setResults([]);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

const addMovie = (movie: any) => {
  setMovies((prev) => [
    ...prev,
    {
      id: movie.imdbID,
      title: movie.Title,
      Poster: movie.Poster,
      category: movie.category || 'Uncategorized',
    },
  ]);
  setModalVisible(false);
  setSearch('');
  setResults([]);
};

const chunkArray = (array, size) => {
  return Array.from({ length: Math.ceil(array.length / size) }, (_, i) =>
    array.slice(i * size, i * size + size)
  );
};

const getGroupedMovies = () => {
  const grouped = movies.reduce((acc, movie) => {
    const category = movie.category || 'Uncategorized';
    if (!acc[category]) acc[category] = [];
    acc[category].push(movie);
    return acc;
  }, {});

  return Object.entries(grouped).map(([category, items]) => ({
    title: category,
    data: chunkArray(items, 3), // 👈 Chunk into rows of 3
  }));
};


  return (
    <LinearGradient
      colors={['#0f0c29', '#1e1e2f', '#000']}
      style={{ flex: 1, padding: 16 }}
    >
      <StatusBar style="light" />
      <SafeAreaView style={{ flex: 1,backgroundColor: '#0000' }}>
        <Text className="text-white text-2xl font-bold mb-4">🎬 Movie Watchlist</Text>

     <SectionList
  sections={getGroupedMovies()}
  keyExtractor={(item, index) => index.toString()}
  renderSectionHeader={({ section: { title } }) => (
    <Text className="text-white text-lg font-bold mb-2 mt-4">{title}</Text>
  )}
  renderItem={({ item: row }) => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
      {row.map((item) => (
        <TouchableOpacity
          key={item.id}
        onPress={() =>
  navigation.navigate('Details', {
    id: item.id,
    onUpdateMovie: (updated) => {
      setMovies((prev) =>
        prev.map((m) => (m.id === updated.id ? updated : m))
      );
    },
    onDeleteMovie: (id) => {
      setMovies((prev) => prev.filter((m) => m.id !== id));
    },
  })
}

          style={{ width: ITEM_WIDTH }}
        >
          <View
            style={{
              height: 180,
              borderRadius: 16,
              overflow: 'hidden',
              backgroundColor: '#1a1a1a',
            }}
          >
            <ImageBackground
              source={{
                uri:
                  item.Poster !== 'N/A'
                    ? item.Poster
                    : 'https://via.placeholder.com/300x160?text=No+Image',
              }}
              resizeMode="cover"
              style={{ flex: 1, justifyContent: 'flex-end' }}
            >
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.8)']}
                style={{
                  padding: 8,
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                }}
              >
                <Text className="text-white text-xs font-semibold">{item.title}</Text>
              </LinearGradient>
            </ImageBackground>
          </View>
        </TouchableOpacity>
      ))}

      {/* Fill empty slots to keep 3-column layout consistent */}
      {row.length < 3 &&
        Array.from({ length: 3 - row.length }).map((_, i) => (
          <View key={`empty-${i}`} style={{ width: ITEM_WIDTH }} />
        ))}
    </View>
  )}
  contentContainerStyle={{ paddingBottom: 100 }}
  stickySectionHeadersEnabled={false}
/>


        {/* <TouchableOpacity
          onPress={() => setModalVisible(true)}
          className="bg-blue-600 rounded-full p-4 mt-4"
        >
          <Text className="text-white text-center font-bold">➕ Add Movie</Text>
        </TouchableOpacity> */}

        {/* Glassmorphism Modal */}
        
     <SearchModal
  visible={isModalVisible}
  onClose={() => setModalVisible(false)}
  onSelectMovie={(movie) => {
    addMovie(movie);
    setModalVisible(false);
  }}
/>

      </SafeAreaView>
    </LinearGradient>
  );
}
