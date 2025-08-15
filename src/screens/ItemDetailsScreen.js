// Item details view 
// src/screens/ItemDetailsScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { apiService } from '../services/apiService';
import { useAuth } from '../contexts/AuthContext';

export default function ItemDetailsScreen({ route, navigation }) {
  const { itemId } = route.params;
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    loadItem();
  }, [itemId]);

  const loadItem = async () => {
    try {
      const response = await apiService.getItem(itemId);
      if (response.success) {
        setItem(response.item);
      }
    } catch (error) {
      console.error('Failed to load item:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleContact = () => {
    if (!item) return;
    
    navigation.navigate('Messages', {
      screen: 'SendMessage',
      params: {
        receiverId: item.user_id,
        itemId: item.id,
        itemTitle: item.title,
      },
    });
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (!item) {
    return (
      <View style={styles.centerContainer}>
        <Text>Item not found</Text>
      </View>
    );
  }

  const isOwner = user && user.id === item.user_id;
  const canContact = user && !isOwner;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>{item.title}</Text>
          <View style={[
            styles.typeBadge,
            item.type === 'lost' ? styles.lostBadge : styles.foundBadge
          ]}>
            <Text style={styles.typeText}>{item.type.toUpperCase()}</Text>
          </View>
        </View>

        <Text style={styles.description}>{item.description}</Text>

        <View style={styles.infoContainer}>
          <InfoRow label="Location" value={item.location} />
          <InfoRow label="Category" value={item.category} />
          <InfoRow label="Color" value={item.color} />
          <InfoRow label="Brand" value={item.brand} />
          {item.reward && <InfoRow label="Reward" value={`$${item.reward}`} />}
          <InfoRow label="Date" value={new Date(item.date).toLocaleDateString()} />
          <InfoRow label="Posted by" value={item.full_name} />
          <InfoRow label="Views" value={item.views_count.toString()} />
        </View>

        {canContact && (
          <TouchableOpacity style={styles.contactButton} onPress={handleContact}>
            <Text style={styles.contactButtonText}>Contact Owner</Text>
          </TouchableOpacity>
        )}

        {item.contact_info && (
          <View style={styles.contactInfo}>
            <Text style={styles.contactLabel}>Contact Information:</Text>
            <Text style={styles.contactText}>{item.contact_info}</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const InfoRow = ({ label, value }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}:</Text>
    <Text style={styles.infoValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 10,
  },
  typeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  lostBadge: {
    backgroundColor: '#FF6B6B',
  },
  foundBadge: {
    backgroundColor: '#51CF66',
  },
  typeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 20,
  },
  infoContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
    flex: 1,
    textAlign: 'right',
  },
  contactButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
  contactButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  contactInfo: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
  },
  contactLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  contactText: {
    fontSize: 14,
    color: '#666',
  },
});