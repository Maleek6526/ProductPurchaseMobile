import React, { useEffect, useState, useRef } from 'react';
import { View, Text, ScrollView, ActivityIndicator, TouchableOpacity, StyleSheet, Image, SafeAreaView, Modal, Dimensions } from 'react-native';
import { getProductById } from '../api/api';
import { addToCart } from '../utils/cartUtils';
import { useRoute, useNavigation } from '@react-navigation/native';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

const ProductDetailScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { id } = route.params as { id: string } || { id: '' };
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const backendIp = '192.168.0.185';
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const fetchProduct = async () => {
      console.log('Attempting fetch with id:', id, 'URL:', `http://${backendIp}:5000/api/products/${id}`);
      try {
        setLoading(true);
        setError(null);
        if (!id) throw new Error('No product ID provided');
        const response = await fetch(`http://${backendIp}:5000/api/products/${id}`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        });
        console.log('Fetch response status:', response.status);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        console.log('Fetched product data:', data);
        if (!data || typeof data !== 'object') throw new Error('Invalid product data');
        setProduct(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch product');
        console.error('Fetch error details:', err);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchProduct();
  }, [id]);

  useEffect(() => {
    if (selectedImage || !product?.images?.length) return;

    timerRef.current = setInterval(() => {
      setCurrentImageIndex((prev) => {
        const images = product.images || [];
        return (prev + 1) % images.length;
      });
    }, 5000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [product, selectedImage]);

  const handleAddToCart = async () => {
    if (product) {
      try {
        for (let i = 0; i < quantity; i++) {
          await addToCart(product);
        }
        alert(`Added ${quantity} to cart`);
        navigation.navigate('Cart');
      } catch (err) {
        alert('Failed to add to cart');
        console.error('Cart error:', err);
      }
    }
  };

  const increaseQuantity = () => setQuantity(prev => prev + 1);
  const decreaseQuantity = () => setQuantity(prev => (prev > 1 ? prev - 1 : 1));

  const handleImagePress = () => {
    if (product?.images?.[currentImageIndex]) {
      setSelectedImage(`http://${backendIp}:5000${product.images[currentImageIndex]}`.replace(/ /g, '%20'));
    }
  };

  const handleIndicatorPress = (index: number) => {
    setCurrentImageIndex(index);
  };

  const handleModalClose = () => {
    setSelectedImage(null);
  };

  if (loading) return <ActivityIndicator size="large" color="#0000ff" style={styles.centered} />;
  if (error) return <Text style={styles.loadingText}>{error}</Text>;
  if (!product) return <Text style={styles.loadingText}>Product not found</Text>;

  const images = product.images && Array.isArray(product.images) && product.images.length > 0
    ? product.images.map((img: string) => `http://${backendIp}:5000${img}`.replace(/ /g, '%20'))
    : [];

  return (
    <SafeAreaView style={styles.safeArea}>
      <Modal
        visible={!!selectedImage}
        transparent={true}
        animationType="fade"
        onRequestClose={handleModalClose}
      >
        <TouchableOpacity
          style={styles.modalContainer}
          activeOpacity={1}
          onPress={handleModalClose}
        >
          <Image
            source={{ uri: selectedImage || '' }}
            style={styles.fullScreenImage}
            resizeMode="contain"
            onError={(err) => console.log('Full-screen image error:', err.nativeEvent.error)}
          />
        </TouchableOpacity>
      </Modal>
      <View style={styles.headerContainer}>
        <TouchableOpacity style={styles.cartButton} onPress={() => navigation.navigate('Cart')}>
          <Text style={styles.cartText}>Go to Cart</Text>
        </TouchableOpacity>
      </View>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        {images.length > 0 ? (
          <View style={styles.imageContainer}>
            <TouchableOpacity onPress={handleImagePress} activeOpacity={0.8}>
              <Image
                source={{ uri: images[currentImageIndex] }}
                style={styles.productImage}
                resizeMode="contain"
                onError={(err) => console.log('Image load error:', err.nativeEvent.error)}
              />
            </TouchableOpacity>
            {images.length > 1 && (
              <View style={styles.indicatorContainer}>
                {images.map((_, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.indicator,
                      index === currentImageIndex ? styles.activeIndicator : styles.inActiveIndicator,
                    ]}
                    onPress={() => handleIndicatorPress(index)}
                  />
                ))}
              </View>
            )}
          </View>
        ) : (
          <View style={styles.noImagePlaceholder}>
            <Text style={styles.noImageText}>No images available</Text>
          </View>
        )}
        <View style={styles.productContainer}>
          <Text style={styles.productName}>{product.name || 'Unnamed Product'}</Text>
          <Text style={styles.productPrice}>₦{product.price?.toLocaleString() || '0'}</Text>
          <Text style={styles.productDescription}>{product.description || 'No description'}</Text>

          <View style={styles.quantityContainer}>
            <TouchableOpacity style={styles.quantityButton} onPress={decreaseQuantity}>
              <Text style={styles.quantityText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.quantityDisplay}>{quantity}</Text>
            <TouchableOpacity style={styles.quantityButton} onPress={increaseQuantity}>
              <Text style={styles.quantityText}>+</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.ratingContainer}>
            <Text style={styles.ratingTitle}>Customer Ratings</Text>
            <View style={styles.ratingStars}>
              {Array(5).fill(0).map((_, index) => (
                <Text key={index} style={styles.star}>
                  {index < 4.5 ? '★' : '☆'}
                </Text>
              ))}
            </View>
            <Text style={styles.ratingScore}>4.5/5 (Based on 120 reviews)</Text>
          </View>

          <View style={styles.feedbackContainer}>
            <Text style={styles.feedbackTitle}>Customer Feedback</Text>
            <View style={styles.feedbackItem}>
              <Text style={styles.feedbackUser}>John D. - 2 days ago</Text>
              <Text style={styles.feedbackText}>
                Amazing phone! The camera is top-notch, and the battery life exceeds expectations.
              </Text>
            </View>
            <View style={styles.feedbackItem}>
              <Text style={styles.feedbackUser}>Sarah K. - 1 week ago</Text>
              <Text style={styles.feedbackText}>
                Great design, but the charging speed could be faster. Overall, very satisfied!
              </Text>
            </View>
            <View style={styles.feedbackItem}>
              <Text style={styles.feedbackUser}>Mike T. - 3 days ago</Text>
              <Text style={styles.feedbackText}>
                Performs well for gaming and daily use. Highly recommend this model!
              </Text>
            </View>
          </View>

          <TouchableOpacity style={styles.addToCartButton} onPress={handleAddToCart}>
            <Text style={styles.addToCartText}>Add to Cart</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f5f5f5' },
  container: { flex: 1, padding: wp('4%') },
  scrollContent: { paddingBottom: hp('5%') },
  headerContainer: {
    padding: wp('4%'),
    flexDirection: 'row',
    justifyContent: 'flex-end',
    backgroundColor: '#fff',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  imageContainer: {
    width: wp('100%'),
    height: hp('40%'),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: hp('2%'),
    borderRadius: wp('2%'),
    overflow: 'hidden',
    backgroundColor: '#fff',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  productImage: {
    width: wp('100%'),
    height: hp('36%'),
    borderRadius: wp('2%'),
  },
  indicatorContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: hp('1%'),
  },
  indicator: {
    marginHorizontal: wp('1%'),
  },
  activeIndicator: {
    backgroundColor: '#FF9900',
    width: wp('3%'),
    height: wp('3%'),
    borderRadius: wp('1.5%'),
  },
  inActiveIndicator: {
    backgroundColor: '#D3D3D3',
    width: wp('2%'),
    height: wp('2%'),
    borderRadius: wp('1%'),
  },
  noImagePlaceholder: {
    width: wp('100%'),
    height: hp('40%'),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#eee',
    borderRadius: wp('2%'),
    marginBottom: hp('2%'),
  },
  noImageText: {
    fontSize: wp('4%'),
    color: '#666',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullScreenImage: {
    width: wp('90%'),
    height: hp('80%'),
    borderRadius: wp('2%'),
  },
  productContainer: {
    backgroundColor: 'white',
    borderRadius: wp('2%'),
    padding: wp('4%'),
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  productName: {
    fontSize: wp('6%'),
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: hp('1%'),
    color: '#333',
  },
  productPrice: {
    fontSize: wp('5%'),
    color: '#f90',
    textAlign: 'center',
    marginVertical: hp('1%'),
  },
  productDescription: {
    fontSize: wp('4%'),
    textAlign: 'center',
    marginVertical: hp('2%'),
    color: '#555',
  },
  loadingText: {
    textAlign: 'center',
    marginTop: hp('5%'),
    color: '#666',
    fontSize: wp('4%'),
  },
  cartButton: {
    padding: wp('3%'),
    backgroundColor: '#f90',
    borderRadius: wp('2%'),
    alignItems: 'center',
  },
  cartText: {
    color: 'white',
    fontSize: wp('4%'),
    fontWeight: 'bold',
  },
  addToCartButton: {
    padding: wp('4%'),
    backgroundColor: '#f90',
    borderRadius: wp('2%'),
    alignItems: 'center',
    marginTop: hp('2%'),
    width: wp('80%'),
  },
  addToCartText: {
    color: 'white',
    fontSize: wp('4%'),
    fontWeight: 'bold',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ratingContainer: {
    marginVertical: hp('2%'),
    alignItems: 'center',
    width: '100%',
  },
  ratingTitle: {
    fontSize: wp('5%'),
    fontWeight: '600',
    color: '#333',
    marginBottom: hp('1%'),
  },
  ratingStars: {
    flexDirection: 'row',
    marginBottom: hp('1%'),
  },
  star: {
    fontSize: wp('5%'),
    color: '#FFD700',
  },
  ratingScore: {
    fontSize: wp('4%'),
    color: '#666',
  },
  feedbackContainer: {
    marginVertical: hp('2%'),
    width: '100%',
  },
  feedbackTitle: {
    fontSize: wp('5%'),
    fontWeight: '600',
    color: '#333',
    marginBottom: hp('1%'),
  },
  feedbackItem: {
    marginBottom: hp('2%'),
    padding: wp('3%'),
    backgroundColor: '#f9f9f9',
    borderRadius: wp('2%'),
  },
  feedbackUser: {
    fontSize: wp('4%'),
    fontWeight: '500',
    color: '#444',
  },
  feedbackText: {
    fontSize: wp('3.5%'),
    color: '#666',
    marginTop: hp('0.5%'),
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: hp('2%'),
    justifyContent: 'center',
  },
  quantityButton: {
    backgroundColor: '#f90',
    padding: wp('3%'),
    borderRadius: wp('2%'),
    marginHorizontal: wp('4%'),
  },
  quantityText: {
    fontSize: wp('4%'),
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
    width: wp('10%'),
  },
  quantityDisplay: {
    fontSize: wp('4%'),
    fontWeight: 'bold',
    marginHorizontal: wp('4%'),
    color: '#333',
    width: wp('12%'),
    textAlign: 'center',
  },
});

export default ProductDetailScreen;