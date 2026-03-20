import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, SafeAreaView, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { ArrowLeft, Heart, ShoppingCart, Utensils, Users } from 'lucide-react-native';
import { AppTabParamList, ExploreStackParamList } from '../../navigation/AppNavigator';
import { useLists } from '../../context/ListsContext';

type Props = NativeStackScreenProps<ExploreStackParamList, 'Category'>;

const CATEGORY_META: Record<string, { name: string; color: string; icon: typeof ShoppingCart }> = {
  groceries: { name: 'Groceries', color: '#2D5016', icon: ShoppingCart },
  recipes: { name: 'Recipes', color: '#D97706', icon: Utensils },
  health: { name: 'Health', color: '#2563EB', icon: ShoppingCart },
  baby: { name: 'Baby', color: '#DB2777', icon: ShoppingCart },
  pets: { name: 'Pets', color: '#7C3AED', icon: ShoppingCart },
  shared: { name: 'Shared', color: '#DC2626', icon: Users },
};

type Template = {
  id: number;
  title: string;
  author: string;
  items: number;
  uses: number;
  description: string;
  templateItems: string[];
};

const TEMPLATES: Record<string, Template[]> = {
  groceries: [
    { id: 1, title: 'Weekly Grocery Essentials', author: 'GreenList Team', items: 25, uses: 15000, description: 'Basic groceries for a week', templateItems: ['Milk', 'Eggs', 'Bread', 'Bananas', 'Chicken breast', 'Rice'] },
    { id: 2, title: 'Organic Shopping List', author: 'GreenEats', items: 22, uses: 4900, description: 'Organic produce and goods', templateItems: ['Organic spinach', 'Organic apples', 'Organic yogurt', 'Almond milk', 'Oats'] },
    { id: 3, title: 'Budget Friendly Groceries', author: 'SaveSmart', items: 20, uses: 7800, description: 'Affordable grocery options', templateItems: ['Pasta', 'Tomato sauce', 'Frozen veggies', 'Beans', 'Tortillas'] },
  ],
  recipes: [
    { id: 1, title: 'Healthy Meal Prep Basics', author: 'NutriFit', items: 18, uses: 8500, description: 'Ingredients for meal prepping', templateItems: ['Chicken breast', 'Quinoa', 'Broccoli', 'Olive oil', 'Garlic'] },
    { id: 2, title: 'Quick 30-Minute Dinners', author: 'FastChef', items: 15, uses: 12000, description: 'Easy weeknight meal ingredients', templateItems: ['Ground turkey', 'Bell peppers', 'Onions', 'Soy sauce', 'Jasmine rice'] },
  ],
  health: [{ id: 1, title: 'First Aid Kit Essentials', author: 'HealthyLife', items: 14, uses: 11000, description: 'Must-have medical supplies', templateItems: ['Bandages', 'Antiseptic wipes', 'Pain reliever', 'Thermometer', 'Gauze pads'] }],
  baby: [{ id: 1, title: 'Newborn Essentials', author: 'BabyFirst', items: 28, uses: 14500, description: 'Everything for your new baby', templateItems: ['Diapers', 'Baby wipes', 'Onesies', 'Bottles', 'Baby lotion'] }],
  pets: [{ id: 1, title: 'New Puppy Checklist', author: 'PawfectPets', items: 20, uses: 9500, description: 'Everything for your new pup', templateItems: ['Puppy food', 'Leash', 'Collar', 'Pee pads', 'Chew toy'] }],
  shared: [{ id: 1, title: 'Roommate Chore List', author: 'HomeHarmony', items: 15, uses: 11000, description: 'Shared household responsibilities', templateItems: ['Take out trash', 'Vacuum living room', 'Clean bathroom', 'Buy dish soap'] }],
};

export default function CategoryScreen({ navigation, route }: Props) {
  const { category } = route.params;
  const { createList } = useLists();
  const [templateError, setTemplateError] = useState('');
  const meta = CATEGORY_META[category] ?? CATEGORY_META.groceries;
  const templates = TEMPLATES[category] ?? TEMPLATES.groceries;
  const Icon = meta.icon;

  const handleUseTemplate = async (template: Template) => {
    setTemplateError('');
    try {
      const listId = await createList(template.title, meta.color, meta.name, template.templateItems);
      // Reset Lists stack so Back returns to the list index, not another tab
      const tabNav = navigation.getParent<BottomTabNavigationProp<AppTabParamList>>();
      tabNav?.navigate('ListsTab', {
        state: {
          routes: [
            { name: 'Lists' },
            { name: 'InsideList', params: { listId } },
          ],
          index: 1,
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create list from template.';
      setTemplateError(message);
    }
  };

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <View style={s.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}><ArrowLeft color="#1F2937" size={24} /></TouchableOpacity>
          <View style={[s.catIcon, { backgroundColor: meta.color }]}><Icon color="white" size={24} /></View>
          <Text style={s.headerTitle}>{meta.name}</Text>
        </View>
        <Text style={s.headerSubtitle}>Discover templates and lists in this category</Text>
      </View>
      {!!templateError && <Text style={s.templateError}>{templateError}</Text>}
      <FlatList
        data={templates}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ padding: 24, gap: 12 }}
        ListHeaderComponent={<Text style={s.listHeader}>Popular Templates</Text>}
        renderItem={({ item }) => (
          <View style={s.templateCard}>
            <View style={s.templateHeader}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={s.templateTitle}>{item.title}</Text>
                <Text style={s.templateDesc}>{item.description}</Text>
              </View>
              <TouchableOpacity onPress={() => setTemplateError('Save favorites for templates is coming soon.')}>
                <Heart color="#D1D5DB" size={24} />
              </TouchableOpacity>
            </View>
            <View style={s.templateFooter}>
              <Text style={s.templateMeta}>by {item.author}</Text>
              <View style={s.templateStats}>
                <Text style={s.templateMeta}>{item.items} items</Text>
                <Text style={s.templateUses}>{item.uses.toLocaleString()} uses</Text>
              </View>
            </View>
            <TouchableOpacity style={s.useBtn} onPress={() => handleUseTemplate(item)}>
              <Text style={s.useBtnText}>Use Template</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F0' },
  header: { backgroundColor: 'white', paddingHorizontal: 24, paddingVertical: 24, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 8 },
  backBtn: { padding: 8, marginLeft: -8 },
  catIcon: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#111827' },
  headerSubtitle: { color: '#4B5563' },
  templateError: { color: '#B91C1C', paddingHorizontal: 24, paddingVertical: 8, fontSize: 14 },
  listHeader: { fontSize: 18, fontWeight: 'bold', color: '#111827', marginBottom: 8 },
  templateCard: { backgroundColor: 'white', borderRadius: 16, padding: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  templateHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 8 },
  templateTitle: { fontWeight: 'bold', color: '#111827', fontSize: 18 },
  templateDesc: { fontSize: 14, color: '#4B5563', marginTop: 4 },
  templateFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  templateMeta: { fontSize: 14, color: '#4B5563' },
  templateStats: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  templateUses: { fontSize: 14, color: '#2D5016', fontWeight: '500' },
  useBtn: { width: '100%', marginTop: 12, backgroundColor: '#2D5016', paddingVertical: 8, borderRadius: 12, alignItems: 'center' },
  useBtnText: { color: 'white', fontWeight: '500' },
});
