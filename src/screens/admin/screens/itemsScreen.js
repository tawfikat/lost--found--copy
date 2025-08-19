// src/screens/ItemsScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, RefreshControl } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { apiService } from '../services/apiService';

const ItemCard = ({ item, onPress }) => (
  <TouchableOpacity onPress={onPress} style={styles.itemCard}>
    <View style={styles.itemHeader}>
      <View style={[
        styles.itemTypeBadge, 
        { backgroundColor: item.type === 'lost' ? '#FF9800' : '#4CAF50' }
      ]}>
        <Text style={styles.itemTypeText}>{item.type.toUpperCase()}</Text>
      </View>
      <Text style={styles.itemDate}>
        {new Date(item.created_at).toLocaleDateString()}
      </Text>
    </View>
    
    <Text style={styles.itemTitle}>{item.title}</Text>
    <Text style={styles.itemDescription} numberOfLines={2}>
      {item.description}
    </Text>
    
    <View style={styles.itemFooter}>
      <View style={styles.itemMeta}>
        <Icon name="location-on" size={14} color="#666" />
        <Text style={styles.itemLocation}>{item.location}</Text>
      </View>
      
      {item.reward && (
        <View style={styles.rewardBadge}>
          <Icon name="attach-money" size={14} color="#fff" />
          <Text style={styles.rewardText}>{item.reward}</Text>
        </View>
      )}
    </View>
  </TouchableOpacity>
);

const ItemsScreen = ({ navigation, route }) => {
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');

  const filter = route.params?.filter;

  useEffect(() => {
    if (filter) {
      setActiveFilter(filter);
    }
    loadItems();
  }, [filter]);

  useEffect(() => {
    filterItems();
  }, [searchQuery, activeFilter, items]);

  const loadItems = async () => {
    setRefreshing(true);
    try {
      const response = await apiService.getItems({ limit: 100 });
      setItems(response.items || response);
    } catch (error) {
      console.error('Error loading items:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const filterItems = () => {
    let filtered = items;
    
    // Apply type filter
    if (activeFilter !== 'all') {
      filtered = filtered.filter(item => item.type === activeFilter);
    }
    
    // Apply search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(item => 
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query)
      );
    }
    
    setFilteredItems(filtered);
  };

  const onRefresh = () => {
    loadItems();
  };

  const renderItem = ({ item }) => (
    <ItemCard 
      item={item} 
      onPress={() => navigation.navigate('ItemDetail', { item })}
    />
  );

  return (
    <View style={styles.container}>
      <View style={styles.filterContainer}>
        <TouchableOpacity 
          style={[styles.filterButton, activeFilter === 'all' && styles.filterButtonActive]}
          onPress={() => setActiveFilter('all')}
        >
          <Text style={[styles.filterText, activeFilter === 'all' && styles.filterTextActive]}>
            All
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.filterButton, activeFilter === 'lost' && styles.filterButtonActive]}
          onPress={() => setActiveFilter('lost')}
        >
          <Text style={[styles.filterText, activeFilter === 'lost' && styles.filterTextActive]}>
            Lost
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.filterButton, activeFilter === 'found' && styles.filterButtonActive]}
          onPress={() => setActiveFilter('found')}
        >
          <Text style={[styles.filterText, activeFilter === 'found' && styles.filterTextActive]}>
            Found
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Icon name="search" size={20} color="#999" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search items..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <FlatList
        data={filteredItems}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="search-off" size={50} color="#ccc" />
            <Text style={styles.emptyText}>No items found</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  filterContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: 'white',
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    marginHorizontal: 4,
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
  },
  filterText: {
    color: '#666',
    fontWeight: '500',
  },
  filterTextActive: {
    color: 'white',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 8,
    paddingHorizontal: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 40,
  },
  listContent: {
    padding: 16,
  },
  itemCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  itemTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  itemTypeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  itemDate: {
    fontSize: 12,
    color: '#999',
  },
  itemTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  itemDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemLocation: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  rewardBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  rewardText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    marginTop: 16,
    color: '#999',
    fontSize: 16,
  },
});

export default ItemsScreen;