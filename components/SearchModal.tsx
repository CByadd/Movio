import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  Pressable,
  FlatList,
  ActivityIndicator,
  ImageBackground,
  TouchableOpacity,
  Dimensions,
  TouchableWithoutFeedback,
  Keyboard,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Fuse from 'fuse.js';
import debounce from 'lodash.debounce';
import { SafeAreaView } from 'react-native-safe-area-context';

const OMDB_API_KEY = '2fb5e70';
const { height } = Dimensions.get('window');
const MODAL_HEIGHT = height * 0.8;

interface SearchModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectMovie: (movie: any) => void;
}

export default function SearchModal({ visible, onClose, onSelectMovie }: SearchModalProps) {
  const [search, setSearch] = useState('');
  const [rawResults, setRawResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [manualModalVisible, setManualModalVisible] = useState(false);

  const [manualTitle, setManualTitle] = useState('');
  const [manualYear, setManualYear] = useState('');
  const [manualPoster, setManualPoster] = useState('');
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
const [selectedMovie, setSelectedMovie] = useState<any>(null);
const [categoryInput, setCategoryInput] = useState('');


  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const fetchMovies = async (query: string) => {
    if (!query) return;
    setLoading(true);
    try {
      const res = await fetch(`https://www.omdbapi.com/?s=${query}&apikey=${OMDB_API_KEY}`);
      const data = await res.json();
      if (data.Search) setRawResults(data.Search);
      else setRawResults([]);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const debouncedFetch = debounce((text: string) => {
    fetchMovies(text.trim());
  }, 300);

  useEffect(() => {
    debouncedFetch(search);
  }, [search]);

  const fuse = new Fuse(rawResults, {
    keys: ['Title'],
    threshold: 0.3,
    ignoreLocation: true,
    isCaseSensitive: false,
  });

  const filteredResults = search ? fuse.search(search).map((r) => r.item) : rawResults;
  const resultsWithAddOption = [...filteredResults, { type: 'add' }];

const promptCategoryAndOpenModal = () => {
  Alert.prompt(
    'Enter Category',
    'Optional: Add a category to group this movie under.',
    (category) => {
      setSelectedCategory(category);
      setModalVisible(true);
    }
  );
};


  const handleManualSubmit = () => {
    const newMovie = {
      Title: manualTitle || 'Untitled',
      Year: manualYear || 'Unknown',
      Poster: manualPoster || 'https://via.placeholder.com/300x160?text=No+Image',
      imdbID: `manual-${Date.now()}`,
    };
 setSelectedMovie(newMovie);
setCategoryModalVisible(true);

    setManualModalVisible(false);
    setManualTitle('');
    setManualYear('');
    setManualPoster('');
    setSearch('');
    setRawResults([]);
  };

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <SafeAreaView className="flex-1 justify-center items-center bg-black/70 px-4">
          <BlurView intensity={100} tint="dark" style={{ borderRadius: 20, overflow: 'hidden', width: '100%' }}>
            <LinearGradient
              colors={['#1e1e2f', '#0f0c29']}
              style={{ height: MODAL_HEIGHT, borderRadius: 12, padding: 12 }}
            >
              <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={60}
                style={{ marginBottom: 8 }}
              >
                <TextInput
                  className="bg-gray-800 text-white px-4 py-2 rounded mb-3"
                  placeholder="Search movies..."
                  placeholderTextColor="#aaa"
                  value={search}
                  onChangeText={setSearch}
                  onSubmitEditing={() => fetchMovies(search)}
                  style={{
                    marginTop: keyboardVisible ? 128 : 0,
                  }}
                />
              </KeyboardAvoidingView>

              {loading && <ActivityIndicator color="white" className="my-3" />}

              <FlatList
                data={resultsWithAddOption}
                numColumns={3}
                keyExtractor={(item, index) => item.imdbID || `add-${index}`}
                columnWrapperStyle={{
                  justifyContent: 'space-between',
                  marginBottom: 12,
                }}
                contentContainerStyle={{ paddingBottom: 20 }}
                renderItem={({ item }) => {
                  if (item.type === 'add') {
                    return (
                      <Pressable
                        onPress={() => setManualModalVisible(true)}
                        style={{
                          width: '30%',
                          height: 140,
                          borderRadius: 8,
                          backgroundColor: '#222',
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}
                      >
                        <Text style={{ fontSize: 36, color: '#aaa' }}>＋</Text>
                        <Text style={{ fontSize: 12, color: '#aaa', marginTop: 4 }}>Add Manually</Text>
                      </Pressable>
                    );
                  }

                  return (
                    <Pressable
                    onPress={() => {
  setSelectedMovie(item);
  setCategoryModalVisible(true);
}}

                      style={{
                        width: '30%',
                        borderRadius: 8,
                        overflow: 'hidden',
                        backgroundColor: '#111',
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
                        style={{ height: 140 }}
                      />
                      <Text
                        style={{
                          color: '#fff',
                          fontSize: 12,
                          padding: 4,
                          textAlign: 'center',
                        }}
                        numberOfLines={2}
                      >
                        {item.Title}
                      </Text>
                    </Pressable>
                  );
                }}
              />

              <TouchableOpacity onPress={onClose} className="mt-1">
                <Text className="text-red-400 text-center">Close</Text>
              </TouchableOpacity>
            </LinearGradient>
          </BlurView>
        </SafeAreaView>
      </TouchableWithoutFeedback>

      {/* Manual Entry Modal */}
      <Modal visible={manualModalVisible} transparent animationType="slide">
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View className="flex-1 justify-center items-center bg-black/80 px-6">
            <View className="bg-zinc-900 p-6 rounded-xl w-full">
              <Text className="text-white text-lg mb-4">Add Movie Manually</Text>

              <TextInput
                placeholder="Title"
                placeholderTextColor="#999"
                className="bg-gray-800 text-white px-4 py-2 rounded mb-3"
                value={manualTitle}
                onChangeText={setManualTitle}
              />
              <TextInput
                placeholder="Year"
                placeholderTextColor="#999"
                className="bg-gray-800 text-white px-4 py-2 rounded mb-3"
                keyboardType="numeric"
                value={manualYear}
                onChangeText={setManualYear}
              />
              <TextInput
                placeholder="Poster URL (optional)"
                placeholderTextColor="#999"
                className="bg-gray-800 text-white px-4 py-2 rounded mb-4"
                value={manualPoster}
                onChangeText={setManualPoster}
              />

              <View className="flex-row justify-between">
                <Pressable
                  onPress={() => setManualModalVisible(false)}
                  className="px-4 py-2 bg-red-700 rounded"
                >
                  <Text className="text-white">Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={handleManualSubmit}
                  className="px-4 py-2 bg-green-700 rounded"
                >
                  <Text className="text-white">Add Movie</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
      <Modal visible={categoryModalVisible} transparent animationType="fade">
  <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
    <View className="flex-1 justify-center items-center bg-black/80 px-6">
      <View className="bg-zinc-900 p-6 rounded-xl w-full">
        <Text className="text-white text-lg mb-4">Add Category</Text>
        <TextInput
          placeholder="Category (e.g., Favorites, Sci-Fi)"
          placeholderTextColor="#999"
          className="bg-gray-800 text-white px-4 py-2 rounded mb-4"
          value={categoryInput}
          onChangeText={setCategoryInput}
        />
        <View className="flex-row justify-between">
          <Pressable
            onPress={() => {
              setCategoryModalVisible(false);
              setSelectedMovie(null);
              setCategoryInput('');
            }}
            className="px-4 py-2 bg-red-700 rounded"
          >
            <Text className="text-white">Cancel</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              if (selectedMovie) {
                onSelectMovie({ ...selectedMovie, category: categoryInput });
              }
              setSelectedMovie(null);
              setCategoryInput('');
              setCategoryModalVisible(false);
              setSearch('');
              setRawResults([]);
              setManualModalVisible(false);
            }}
            className="px-4 py-2 bg-green-700 rounded"
          >
            <Text className="text-white">Add</Text>
          </Pressable>
        </View>
      </View>
    </View>
  </TouchableWithoutFeedback>
</Modal>

    </Modal>
  );
}
