import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, ScrollView, SafeAreaView, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Search, ShoppingCart, Utensils, Heart, Baby, PawPrint, Users2 } from 'lucide-react-native';
import { ExploreStackParamList } from '../../navigation/AppNavigator';

type ExploreNavProp = NativeStackNavigationProp<ExploreStackParamList>;

const CATEGORIES = [
  { name: 'Groceries', icon: ShoppingCart, color: '#2D5016', slug: 'groceries' },
  { name: 'Recipes', icon: Utensils, color: '#D97706', slug: 'recipes' },
  { name: 'Health', icon: Heart, color: '#2563EB', slug: 'health' },
  { name: 'Baby', icon: Baby, color: '#DB2777', slug: 'baby' },
  { name: 'Pets', icon: PawPrint, color: '#7C3AED', slug: 'pets' },
  { name: 'Shared', icon: Users2, color: '#DC2626', slug: 'shared' },
];

const POPULAR = [
  { title: 'Weekly Essentials', author: 'GreenList Team', items: 15, likes: 2300 },
  { title: 'Healthy Meal Prep', author: 'NutriFit', items: 22, likes: 1900 },
  { title: 'BBQ Party Must-Haves', author: 'GrillMaster', items: 18, likes: 980 },
];

export default function ExploreScreen() {
  const navigation = useNavigation<ExploreNavProp>();
  const [popularHint, setPopularHint] = useState('');

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Explore</Text>
          <Text style={styles.subtitle}>Discover popular lists and templates</Text>
        </View>

        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Search color="#9CA3AF" size={20} />
            <TextInput
              placeholder="Search lists, items, categories..."
              placeholderTextColor="#9CA3AF"
              style={styles.searchInput}
            />
          </View>
        </View>

        <View style={styles.categoriesSection}>
          <Text style={styles.sectionTitle}>Categories</Text>
          <View style={styles.categoriesGrid}>
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <TouchableOpacity
                  key={cat.slug}
                  onPress={() => navigation.navigate('Category', { category: cat.slug })}
                  style={styles.categoryCard}
                >
                  <View style={[styles.categoryIcon, { backgroundColor: cat.color }]}>
                    <Icon color="white" size={24} />
                  </View>
                  <Text style={styles.categoryName}>{cat.name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.popularSection}>
          <Text style={styles.sectionTitle}>Popular Lists</Text>
          {!!popularHint && <Text style={styles.popularHint}>{popularHint}</Text>}
          <View style={styles.popularList}>
            {POPULAR.map((list, index) => (
              <TouchableOpacity
                key={index}
                style={styles.popularCard}
                onPress={() => setPopularHint(`"${list.title}" is sample content. Use Categories to add a real list to your account.`)}
              >
                <View style={styles.popularIcon}>
                  <ShoppingCart color="#2D5016" size={24} />
                </View>
                <View style={styles.popularContent}>
                  <Text style={styles.popularTitle}>{list.title}</Text>
                  <Text style={styles.popularMeta}>by {list.author} · {list.items} items</Text>
                </View>
                <View style={styles.popularLikes}>
                  <Heart color="#9CA3AF" size={16} />
                  <Text style={styles.popularLikesText}>{list.likes.toLocaleString()}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F0' },
  header: { backgroundColor: 'white', paddingHorizontal: 24, paddingTop: 32, paddingBottom: 24 },
  title: { fontSize: 30, fontWeight: 'bold', color: '#111827', marginBottom: 4 },
  subtitle: { color: '#4B5563', fontSize: 14 },
  searchContainer: { paddingHorizontal: 24, paddingVertical: 24 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 16, paddingHorizontal: 16 },
  searchInput: { flex: 1, paddingVertical: 16, paddingLeft: 12, color: '#111827', fontSize: 16 },
  categoriesSection: { paddingHorizontal: 24, marginBottom: 32 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827', marginBottom: 16 },
  categoriesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  categoryCard: { width: '30%', backgroundColor: 'white', borderRadius: 16, padding: 16, alignItems: 'center', gap: 8, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  categoryIcon: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  categoryName: { fontSize: 14, fontWeight: '500', color: '#111827', textAlign: 'center' },
  popularSection: { paddingHorizontal: 24, paddingBottom: 32 },
  popularHint: { fontSize: 14, color: '#4B5563', marginBottom: 12 },
  popularList: { gap: 12 },
  popularCard: { backgroundColor: 'white', borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  popularIcon: { width: 48, height: 48, backgroundColor: '#F3F4F6', borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  popularContent: { flex: 1 },
  popularTitle: { fontWeight: 'bold', color: '#111827' },
  popularMeta: { fontSize: 14, color: '#4B5563' },
  popularLikes: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  popularLikesText: { fontSize: 14, color: '#6B7280' },
});
