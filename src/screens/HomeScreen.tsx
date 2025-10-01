import React, { useEffect, useState, useCallback } from 'react';
import { View, TextInput, FlatList, Image, Text, TouchableOpacity, StyleSheet, Dimensions, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import debounce from 'lodash.debounce';

type RootStackParamList = {
  ProductDetail: { id: string };
  Cart: undefined;
};

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  category: string;
  stock: number;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

const categories = ['All', 'Electronics', 'Fashion', 'Phones', 'plastic'];

const HomeScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const backendIp = '192.168.0.185';

  const fetchProducts = useCallback(async (query: string = '', category: string = 'All') => {
    setLoading(true);
    setError(null);
    setProducts([]); // Clear products to prevent stale data
    try {
      let url = `http://${backendIp}:5000/api/products`;
      const params = new URLSearchParams();
      if (query) params.append('search', query);
      if (category !== 'All') params.append('category', category.toLowerCase());
      if (params.toString()) url += `?${params.toString()}`;
      console.log('Fetching from:', url);
      const response = await fetch(url, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      console.log('Response status:', response.status);
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Response error text:', errorText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      console.log('Raw data received:', JSON.stringify(data, null, 2));
      let productArray = Array.isArray(data) ? data : (data.data && Array.isArray(data.data) ? data.data : []);
      // Fallback: client-side filtering if backend doesn't filter correctly
      if (category !== 'All') {
        productArray = productArray.filter((product: Product) =>
          product.category.toLowerCase() === category.toLowerCase()
        );
      }
      console.log('Products set:', productArray.length, 'items', 'for category:', category);
      setProducts(productArray);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch products';
      setError(errorMessage);
      console.error('Fetch error:', error);
    } finally {
      setLoading(false);
    }
  }, [backendIp]);

  const debouncedFetchProducts = useCallback(
    debounce((query: string) => {
      fetchProducts(query, selectedCategory);
    }, 500),
    [fetchProducts, selectedCategory]
  );

  useEffect(() => {
    fetchProducts('', selectedCategory);
  }, [fetchProducts, selectedCategory]);

  const handleSearch = (text: string) => {
    setSearch(text);
    debouncedFetchProducts(text);
  };

  const handleCategoryPress = (category: string) => {
    console.log('Selected category:', category);
    setSelectedCategory(category);
  };

  const renderProduct = ({ item }: { item: Product }) => {
    console.log('Rendering product:', item.name, 'Category:', item.category, 'First image:', item.images[0]);
    return (
      <TouchableOpacity
        style={styles.productContainer}
        onPress={() => navigation.navigate('ProductDetail', { id: item._id })}
      >
        {item.images && item.images[0] ? (
          <Image
            source={{ uri: `http://${backendIp}:5000${item.images[0]}`.replace(/ /g, '%20') }}
            style={styles.productImage}
            resizeMode="contain"
            onError={(e) => console.log('Image error for', item.name, ':', e.nativeEvent.error)}
          />
        ) : (
          <View style={styles.noImagePlaceholder}>
            <Text style={styles.noImageText}>No Image</Text>
          </View>
        )}
        <Text style={styles.productName} numberOfLines={2} ellipsizeMode="tail">
          {item.name || 'Unnamed Product'}
        </Text>
        <Text style={styles.productPrice}>₦{item.price?.toLocaleString() || '0'}</Text>
      </TouchableOpacity>
    );
  };

  const renderCategory = ({ item }: { item: string }) => (
    <TouchableOpacity
      style={[styles.categoryChip, selectedCategory === item ? styles.selectedCategory : null]}
      onPress={() => handleCategoryPress(item)}
    >
      <Text style={[styles.categoryText, selectedCategory === item ? styles.selectedCategoryText : null]}>
        {item}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <TextInput
        placeholder="Search products..."
        value={search}
        onChangeText={handleSearch}
        style={styles.searchBar}
      />
      <View style={styles.categoryContainer}>
        <FlatList
          horizontal
          data={categories}
          renderItem={renderCategory}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
        />
      </View>
      {loading ? (
        <ActivityIndicator size="large" color="#0000ff" style={styles.centered} />
      ) : error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : products.length === 0 ? (
        <Text style={styles.emptyText}>No products found</Text>
      ) : (
        <FlatList
          data={products}
          renderItem={renderProduct}
          keyExtractor={(item) => item._id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.productList}
          key={Dimensions.get('window').width.toString()}
        />
      )}
      <TouchableOpacity style={styles.cartButton} onPress={() => navigation.navigate('Cart')}>
        <Text style={styles.cartText}>Go to Cart</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: wp('4%'),
    backgroundColor: '#f5f5f5',
  },
  searchBar: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: wp('3%'),
    marginBottom: hp('2%'),
    borderRadius: 8,
    backgroundColor: 'white',
    fontSize: wp('4%'),
  },
  categoryContainer: {
    height: hp('6%'),
    marginBottom: hp('2%'),
  },
  categoryList: {
    alignItems: 'center',
  },
  categoryChip: {
    paddingVertical: hp('1%'),
    paddingHorizontal: wp('4%'),
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 20,
    marginRight: wp('2%'),
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: wp('20%'),
  },
  selectedCategory: {
    backgroundColor: '#f90',
    borderColor: '#f90',
  },
  categoryText: {
    color: '#333',
    fontSize: wp('3.5%'),
    fontWeight: '600',
  },
  selectedCategoryText: {
    color: '#fff',
  },
  row: {
    justifyContent: 'space-between',
  },
  productContainer: {
    flex: 1,
    margin: wp('1%'),
    backgroundColor: 'white',
    borderRadius: 8,
    padding: wp('2%'),
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    maxWidth: wp('47%'),
    minHeight: hp('30%'),
  },
  productImage: {
    width: wp('25%'),
    height: wp('25%'),
    resizeMode: 'contain',
    marginBottom: hp('1%'),
  },
  noImagePlaceholder: {
    width: wp('25%'),
    height: wp('25%'),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#eee',
    borderRadius: 5,
    marginBottom: hp('1%'),
  },
  noImageText: {
    fontSize: wp('3%'),
    color: '#666',
  },
  productName: {
    fontSize: wp('3.5%'),
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: hp('1%'),
    flex: 1,
  },
  productPrice: {
    fontSize: wp('3.5%'),
    color: '#f90',
    textAlign: 'center',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: hp('5%'),
    color: '#666',
    fontSize: wp('4%'),
  },
  errorText: {
    textAlign: 'center',
    marginTop: hp('5%'),
    color: '#f00',
    fontSize: wp('4%'),
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: hp('10%'),
  },
  cartButton: {
    padding: wp('4%'),
    backgroundColor: '#f90',
    borderRadius: 8,
    alignItems: 'center',
    marginTop: hp('2%'),
  },
  cartText: {
    color: 'white',
    fontSize: wp('4%'),
    fontWeight: 'bold',
  },
  productList: {
    paddingBottom: hp('10%'),
  },
});

export default HomeScreen;