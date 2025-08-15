// Create new item form 
// src/screens/CreateItemScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { apiService } from '../services/apiService';

export default function CreateItemScreen({ navigation }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'lost',
    location: '',
    category: '',
    color: '',
    brand: '',
    size: '',
    reward: '',
    contact_info: '',
    date: new Date().toISOString(),
  });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const response = await apiService.getCategories();
      if (response.success) {
        setCategories(response.predefined_categories || []);
      }
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  };

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.title || !formData.description || !formData.location) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const submitData = {
        ...formData,
        reward: formData.reward ? parseFloat(formData.reward) : undefined,
      };

      const response = await apiService.createItem(submitData);
      if (response.success) {
        Alert.alert('Success', 'Item created successfully', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      } else {
        Alert.alert('Error', response.message || 'Failed to create item');
      }
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Add New Item</Text>

        <View style={styles.typeContainer}>
          <Text style={styles.label}>Type *</Text>
          <View style={styles.typeButtons}>
            <TouchableOpacity
              style={[
                styles.typeButton,
                formData.type === 'lost' && styles.typeButtonActive,
              ]}
              onPress={() => updateField('type', 'lost')}
            >
              <Text
                style={[
                  styles.typeButtonText,
                  formData.type === 'lost' && styles.typeButtonTextActive,
                ]}
              >
                Lost
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.typeButton,
                formData.type === 'found' && styles.typeButtonActive,
              ]}
              onPress={() => updateField('type', 'found')}
            >
              <Text
                style={[
                  styles.typeButtonText,
                  formData.type === 'found' && styles.typeButtonTextActive,
                ]}
              >
                Found
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.label}>Title *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter item title"
          value={formData.title}
          onChangeText={(value) => updateField('title', value)}
        />

        <Text style={styles.label}>Description *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Describe the item in detail"
          value={formData.description}
          onChangeText={(value) => updateField('description', value)}
          multiline
          numberOfLines={4}
        />

        <Text style={styles.label}>Location *</Text>
        <TextInput
          style={styles.input}
          placeholder="Where was it lost/found?"
          value={formData.location}
          onChangeText={(value) => updateField('location', value)}
        />

        <Text style={styles.label}>Category</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={formData.category}
            onValueChange={(value) => updateField('category', value)}
            style={styles.picker}
          >
            <Picker.Item label="Select category" value="" />
            {categories.map((category) => (
              <Picker.Item key={category} label={category} value={category.toLowerCase()} />
            ))}
          </Picker>
        </View>

        <Text style={styles.label}>Color</Text>
        <TextInput
          style={styles.input}
          placeholder="Item color"
          value={formData.color}
          onChangeText={(value) => updateField('color', value)}
        />

        <Text style={styles.label}>Brand</Text>
        <TextInput
          style={styles.input}
          placeholder="Brand name"
          value={formData.brand}
          onChangeText={(value) => updateField('brand', value)}
        />

        <Text style={styles.label}>Size</Text>
        <TextInput
          style={styles.input}
          placeholder="Item size"
          value={formData.size}
          onChangeText={(value) => updateField('size', value)}
        />

        <Text style={styles.label}>Reward</Text>
        <TextInput
          style={styles.input}
          placeholder="Reward amount (optional)"
          value={formData.reward}
          onChangeText={(value) => updateField('reward', value)}
          keyboardType="numeric"
        />

        <Text style={styles.label}>Contact Info</Text>
        <TextInput
          style={styles.input}
          placeholder="How to contact you"
          value={formData.contact_info}
          onChangeText={(value) => updateField('contact_info', value)}
        />

        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>Create Item</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
    marginTop: 15,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 15,
    backgroundColor: '#fff',
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
    paddingTop: 15,
  },
  typeContainer: {
    marginBottom: 15,
  },
  typeButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
  },
  typeButtonActive: {
    backgroundColor: '#007AFF',
  },
  typeButtonText: {
    fontSize: 16,
    color: '#666',
  },
  typeButtonTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  picker: {
    height: 50,
  },
  submitButton: {
    height: 50,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 20,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
