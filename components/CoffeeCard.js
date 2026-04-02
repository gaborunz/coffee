import React, { useContext, useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppContext } from '../context';
import OptionsModal from './OptionsModal';

export default function CoffeeCard({ item }) {
  const { theme, selectedShop, addToCart } = useContext(AppContext);
  const [showOptions, setShowOptions] = useState(false);

  const handleAdd = () => {
    setShowOptions(true);
  };

  const handleConfirmOptions = async (options) => {
    await addToCart(item.id, selectedShop?.id, options);
    setShowOptions(false);
  };

  return (
    <>
      <View style={[s.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Image source={{ uri: item.img }} style={s.img} />
        <View style={s.body}>
          <Text style={[s.name, { color: theme.text }]} numberOfLines={1}>{item.name}</Text>
          <Text style={[s.desc, { color: theme.sub }]} numberOfLines={2}>{item.desc}</Text>
          <View style={s.row}>
            <Text style={[s.price, { color: theme.accent }]}>${item.price.toFixed(2)}</Text>
            <TouchableOpacity 
              style={[s.btn, { backgroundColor: theme.accent }]} 
              onPress={handleAdd}
              activeOpacity={0.7}
            >
              <Feather name="plus" size={14} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
      
      <OptionsModal
        visible={showOptions}
        onClose={() => setShowOptions(false)}
        onConfirm={handleConfirmOptions}
        itemName={item.name}
        basePrice={item.price}
      />
    </>
  );
}

const s = StyleSheet.create({
  card: { 
    borderRadius: 14, 
    borderWidth: 1, 
    overflow: 'hidden', 
    width: '100%'
  },
  img: { width: '100%', height: 110 },
  body: { padding: 10 },
  name: { fontSize: 13, fontWeight: '700', fontFamily: 'serif' },
  desc: { fontSize: 11, marginTop: 2, marginBottom: 6, lineHeight: 14 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  price: { fontSize: 14, fontWeight: '800' },
  btn: { 
    width: 28, 
    height: 28, 
    borderRadius: 14, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
});