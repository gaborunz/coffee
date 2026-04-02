// CartScreen.js
import React, { useContext, useState, useEffect } from 'react';
import { View, FlatList, Text, Image, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppContext } from '../context';
import Header from '../components/Header';

export default function CartScreen({ navigation }) {
  const { theme, cart, updateCartQty, removeFromCart, clearCart, getOptionsPrice, dbReady } = useContext(AppContext);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let t = 0;
    for (const item of cart) {
      const options = JSON.parse(item.options);
      const optPrice = getOptionsPrice(options);
      t += (item.price + optPrice) * item.qty;
    }
    setTotal(t);
  }, [cart]);

  if (!dbReady) return null;

  const getItemOptionsText = (optionsStr) => {
    const options = JSON.parse(optionsStr);
    const parts = [];
    if (options.size && options.size !== 'Small') parts.push(options.size);
    if (options.milk && options.milk !== 'Regular') parts.push(options.milk);
    if (options.sugar && options.sugar !== '50%') parts.push(options.sugar + ' sugar');
    if (options.ice && options.ice !== 'Regular Ice') parts.push(options.ice);
    if (options.extraShot) parts.push('Extra Shot');
    if (options.whippedCream) parts.push('Whipped Cream');
    return parts.join(', ');
  };

  const renderFooter = () => (
    <View style={[s.footer, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
      <View style={s.totalRow}>
        <Text style={[s.totalLabel, { color: theme.sub }]}>Subtotal</Text>
        <Text style={[s.totalVal, { color: theme.text }]}>${total.toFixed(2)}</Text>
      </View>
      <View style={s.totalRow}>
        <Text style={[s.totalLabel, { color: theme.sub }]}>Delivery Fee</Text>
        <Text style={[s.totalVal, { color: theme.text }]}>$1.50</Text>
      </View>
      <View style={[s.totalRow, { marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: theme.border }]}>
        <Text style={[s.grandLabel, { color: theme.text }]}>Total</Text>
        <Text style={[s.grandVal, { color: theme.accent }]}>${(total + 1.50).toFixed(2)}</Text>
      </View>
      <TouchableOpacity
        style={[s.btn, { backgroundColor: theme.accent }]}
        onPress={() => navigation.navigate('Purchase')}
        activeOpacity={0.8}
      >
        <Text style={s.btnTxt}>Proceed to Checkout</Text>
        <Feather name="arrow-right" size={18} color="#FFF" />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={[s.wrap, { backgroundColor: theme.bg }]}>
      <Header title="Your Cart" />
      
      {cart.length === 0 ? (
        <View style={s.empty}>
          <Feather name="shopping-bag" size={48} color={theme.sub} />
          <Text style={[s.emptyTxt, { color: theme.sub }]}>Your cart is empty</Text>
          <TouchableOpacity
            style={[s.shopBtn, { backgroundColor: theme.accent }]}
            onPress={() => navigation.navigate('Menu')}
          >
            <Text style={s.shopBtnTxt}>Browse Menu</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <View style={[s.cartHeader, { borderColor: theme.border }]}>
            <Text style={[s.cartCount, { color: theme.sub }]}>{cart.length} item{cart.length !== 1 ? 's' : ''}</Text>
            <TouchableOpacity onPress={clearCart}>
              <Text style={[s.clearTxt, { color: theme.error || '#EF5350' }]}>Clear All</Text>
            </TouchableOpacity>
          </View>
          
          <FlatList
            data={cart}
            keyExtractor={i => String(i.id)}
            contentContainerStyle={s.list}
            showsVerticalScrollIndicator={false}
            ListFooterComponent={renderFooter}
            renderItem={({ item }) => {
              const options = JSON.parse(item.options);
              const optPrice = getOptionsPrice(options);
              const itemTotal = (item.price + optPrice) * item.qty;
              const optionsText = getItemOptionsText(item.options);

              return (
                <View style={[s.row, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <Image source={{ uri: item.img }} style={s.img} />
                  <View style={s.info}>
                    <Text style={[s.name, { color: theme.text }]} numberOfLines={1}>{item.name}</Text>
                    {optionsText ? (
                      <Text style={[s.options, { color: theme.sub }]} numberOfLines={1}>{optionsText}</Text>
                    ) : null}
                    <Text style={[s.price, { color: theme.accent }]}>${itemTotal.toFixed(2)}</Text>
                  </View>
                  <View style={s.actions}>
                    <View style={s.qtyRow}>
                      <TouchableOpacity
                        style={[s.qtyBtn, { borderColor: theme.border }]}
                        onPress={() => updateCartQty(item.id, item.qty - 1)}
                      >
                        <Feather name="minus" size={14} color={theme.text} />
                      </TouchableOpacity>
                      <Text style={[s.qtyNum, { color: theme.text }]}>{item.qty}</Text>
                      <TouchableOpacity
                        style={[s.qtyBtn, { backgroundColor: theme.accent, borderColor: theme.accent }]}
                        onPress={() => updateCartQty(item.id, item.qty + 1)}
                      >
                        <Feather name="plus" size={14} color="#FFF" />
                      </TouchableOpacity>
                    </View>
                    <TouchableOpacity
                      style={s.deleteBtn}
                      onPress={() => removeFromCart(item.id)}
                    >
                      <Feather name="trash-2" size={16} color={theme.error || '#EF5350'} />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            }}
          />
        </>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyTxt: { fontSize: 16, fontFamily: 'serif', marginTop: 12 },
  shopBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 14, marginTop: 16 },
  shopBtnTxt: { color: '#FFF', fontWeight: '700', fontSize: 15 },
  cartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  cartCount: { fontSize: 14 },
  clearTxt: { fontSize: 14, fontWeight: '600' },
  list: { padding: 16, paddingBottom: 20 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
  },
  img: { width: 60, height: 60, borderRadius: 10 },
  info: { flex: 1, marginLeft: 12 },
  name: { fontWeight: '700', fontSize: 14, fontFamily: 'serif' },
  options: { fontSize: 11, marginTop: 2 },
  price: { fontWeight: '800', fontSize: 15, marginTop: 4 },
  actions: { alignItems: 'flex-end', justifyContent: 'space-between', height: 60 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyNum: { fontSize: 16, fontWeight: '700', minWidth: 20, textAlign: 'center' },
  deleteBtn: { padding: 4 },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    borderTopWidth: 1,
    marginTop: 8,
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 14 },
  totalVal: { fontSize: 14, fontWeight: '600' },
  grandLabel: { fontSize: 18, fontWeight: '800', fontFamily: 'serif' },
  grandVal: { fontSize: 20, fontWeight: '800', fontFamily: 'serif' },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 16,
    gap: 8,
  },
  btnTxt: { color: '#FFF', fontWeight: '800', fontSize: 16 },
});