// src/components/ItemCard.js
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  ScrollView,
  Pressable,
} from 'react-native';
import { apiService } from '../services/apiService';

export default function ItemCard({ item, onPress, onDelete, showActions = false }) {
  const [modalVisible, setModalVisible] = useState(false);

  const handleDelete = () => {
    Alert.alert(
      'Delete Item',
      'Are you sure you want to delete this item?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: onDelete },
      ]
    );
  };

  const handleFoundPress = async () => {
    try {
      Alert.alert(
        'Confirm',
        'Are you sure you found this item?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Yes',
            onPress: async () => {
              try {
                console.log('Attempting to mark item as found:', item.id); // Debug log

                const response = await apiService.markAsFound(item.id);

                if (response && response.success) {
                  Alert.alert('Success', 'Thank you for reporting this found item!');
                  setModalVisible(false);
                } else {
                  const errorMessage = response?.message || 'Failed to report as found';
                  console.error('Mark as found failed:', errorMessage);
                  Alert.alert('Error', errorMessage);
                }
              } catch (error) {
                console.error('Error in markAsFound:', error);
                Alert.alert('Error', error.message || 'Something went wrong');
              }
            },
          },
        ],
        { cancelable: false }
      );
    } catch (error) {
      console.error('Error in handleFoundPress:', error);
      Alert.alert('Error', 'Failed to complete the operation');
    }
  };

  return (
    <>
      <TouchableOpacity
        style={styles.card}
        onPress={() => {
          if (item.type === 'lost') {
            setModalVisible(true);
          } else {
            onPress();
          }
        }}
      >
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={1}>
            {item.title}
          </Text>
          <View style={[
            styles.typeBadge,
            item.type === 'lost' ? styles.lostBadge : styles.foundBadge
          ]}>
            <Text style={styles.typeText}>{item.type.toUpperCase()}</Text>
          </View>
        </View>

        <Text style={styles.description} numberOfLines={2}>
          {item.description}
        </Text>

        <View style={styles.infoRow}>
          <Text style={styles.location}>{item.location}</Text>
          <Text style={styles.date}>
            {new Date(item.date || item.created_at).toLocaleDateString()}
          </Text>
        </View>

        <View style={styles.footer}>
          <Text style={styles.author}>By {item.full_name || item.username}</Text>
          {item.views_count !== undefined && (
            <Text style={styles.views}>{item.views_count} views</Text>
          )}
        </View>

        {item.is_matched && (
          <View style={styles.matchedBadge}>
            <Text style={styles.matchedText}>MATCHED</Text>
          </View>
        )}

        {showActions && onDelete && (
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={handleDelete}
          >
            <Text style={styles.deleteButtonText}>×</Text>
          </TouchableOpacity>
        )}
      </TouchableOpacity>

      {/* Found Item Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <ScrollView>
              <Text style={styles.modalTitle}>{item.title}</Text>
              <Text style={styles.modalType}>
                {item.type.toUpperCase()} • {item.location}
              </Text>

              <Text style={styles.modalDescription}>{item.description}</Text>

              <View style={styles.modalDetails}>
                {item.category && (
                  <Text style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Category: </Text>
                    {item.category}
                  </Text>
                )}
                {item.color && (
                  <Text style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Color: </Text>
                    {item.color}
                  </Text>
                )}
                {item.brand && (
                  <Text style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Brand: </Text>
                    {item.brand}
                  </Text>
                )}
                {item.size && (
                  <Text style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Size: </Text>
                    {item.size}
                  </Text>
                )}
                <Text style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Date: </Text>
                  {new Date(item.date || item.created_at).toLocaleDateString()}
                </Text>
              </View>
            </ScrollView>

            <View style={styles.modalButtons}>
              <Pressable
                style={styles.closeButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.closeButtonText}>Close</Text>
              </Pressable>

              {item.type === 'lost' && !item.is_matched && (
                <Pressable
                  style={styles.foundButton}
                  onPress={handleFoundPress}
                >
                  <Text style={styles.foundButtonText}>I Found This Item</Text>
                </Pressable>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    position: 'relative',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 10,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  lostBadge: {
    backgroundColor: '#FF6B6B',
  },
  foundBadge: {
    backgroundColor: '#51CF66',
  },
  typeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  location: {
    fontSize: 12,
    color: '#007AFF',
    flex: 1,
  },
  date: {
    fontSize: 12,
    color: '#999',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  author: {
    fontSize: 12,
    color: '#666',
  },
  views: {
    fontSize: 12,
    color: '#999',
  },
  matchedBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#4ECDC4',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  matchedText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  deleteButton: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 25,
    height: 25,
    borderRadius: 12.5,
    backgroundColor: '#FF6B6B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },


  // Modal styles
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#333',
  },
  modalType: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  modalDescription: {
    fontSize: 16,
    color: '#444',
    lineHeight: 24,
    marginBottom: 20,
  },
  modalDetails: {
    marginBottom: 20,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 15,
  },
  detailItem: {
    fontSize: 14,
    marginBottom: 8,
    color: '#555',
  },
  detailLabel: {
    fontWeight: 'bold',
    color: '#333',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 15,
  },
  closeButton: {
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 5,
    flex: 1,
    marginRight: 10,
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#333',
    fontWeight: 'bold',
  },
  foundButton: {
    backgroundColor: '#51CF66', // Your found item green
    padding: 12,
    borderRadius: 5,
    flex: 1,
    alignItems: 'center',
  },
  foundButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});