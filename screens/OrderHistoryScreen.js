// OrderHistoryScreen.js
import React, { useContext, useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  SafeAreaView,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppContext } from '../context';
import Header from '../components/Header';

export default function OrderHistoryScreen({ navigation }) {
  const { theme, purchases, getPurchaseItems, loadPurchases, dbReady } = useContext(AppContext);
  const [expandedId, setExpandedId] = useState(null);
  const [expandedItems, setExpandedItems] = useState([]);

  useEffect(() => {
    if (dbReady) loadPurchases();
  }, [dbReady]);

  const handleExpand = async (purchaseId) => {
    if (expandedId === purchaseId) {
      setExpandedId(null);
      setExpandedItems([]);
    } else {
      setExpandedId(purchaseId);
      try {
        const items = await getPurchaseItems(purchaseId);
        setExpandedItems(items);
      } catch (err) {
        console.error('Load purchase items error:', err);
        setExpandedItems([]);
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return theme.success || '#66BB6A';
      case 'pending': return theme.warning || '#FFA726';
      case 'cancelled': return theme.error || '#EF5350';
      default: return theme.sub;
    }
  };

  const formatDate = (dateStr) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  if (!dbReady) return null;

  return (
    <SafeAreaView style={[s.wrap, { backgroundColor: theme.bg }]}>
      <Header
        title="Order History"
        showBack
        onBack={() => navigation.goBack()}
      />

      {purchases.length === 0 ? (
        <View style={s.empty}>
          <Feather name="clock" size={48} color={theme.sub} />
          <Text style={[s.emptyTxt, { color: theme.sub }]}>No orders yet</Text>
          <TouchableOpacity
            style={[s.shopBtn, { backgroundColor: theme.accent }]}
            onPress={() => navigation.navigate('MainTabs', { screen: 'Menu' })}
          >
            <Text style={s.shopBtnTxt}>Start Ordering</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={purchases}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={s.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const isExpanded = expandedId === item.id;

            return (
              <View style={[s.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <TouchableOpacity
                  style={s.cardHeader}
                  onPress={() => handleExpand(item.id)}
                  activeOpacity={0.7}
                >
                  <View style={s.cardHeaderLeft}>
                    <View style={[s.statusDot, { backgroundColor: getStatusColor(item.status) }]} />
                    <View>
                      <Text style={[s.shopName, { color: theme.text }]}>{item.shop_name}</Text>
                      <Text style={[s.date, { color: theme.sub }]}>
                        {formatDate(item.created_at)}
                      </Text>
                    </View>
                  </View>
                  <View style={s.cardHeaderRight}>
                    <Text style={[s.amount, { color: theme.accent }]}>${item.total.toFixed(2)}</Text>
                    <Feather
                      name={isExpanded ? 'chevron-up' : 'chevron-down'}
                      size={18}
                      color={theme.sub}
                    />
                  </View>
                </TouchableOpacity>

                {isExpanded && (
                  <View style={[s.details, { borderTopColor: theme.border }]}>
                    <View style={s.detailRow}>
                      <Text style={[s.detailLabel, { color: theme.sub }]}>Payment</Text>
                      <Text style={[s.detailVal, { color: theme.text }]}>{item.payment_method}</Text>
                    </View>
                    <View style={s.detailRow}>
                      <Text style={[s.detailLabel, { color: theme.sub }]}>Subtotal</Text>
                      <Text style={[s.detailVal, { color: theme.text }]}>${item.subtotal.toFixed(2)}</Text>
                    </View>
                    <View style={s.detailRow}>
                      <Text style={[s.detailLabel, { color: theme.sub }]}>Delivery</Text>
                      <Text style={[s.detailVal, { color: theme.text }]}>${item.fee.toFixed(2)}</Text>
                    </View>
                    <View style={[s.detailRow, { marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: theme.border }]}>
                      <Text style={[s.detailLabel, { color: theme.text, fontWeight: '700' }]}>Total</Text>
                      <Text style={[s.detailVal, { color: theme.accent, fontWeight: '800', fontSize: 16 }]}>
                        ${item.total.toFixed(2)}
                      </Text>
                    </View>

                    <Text style={[s.itemsTitle, { color: theme.text }]}>Items</Text>
                    {expandedItems.map(pItem => (
                      <View key={String(pItem.id)} style={s.itemRow}>
                        <Image source={{ uri: pItem.img }} style={s.itemImg} />
                        <View style={s.itemInfo}>
                          <Text style={[s.itemName, { color: theme.text }]}>{pItem.name}</Text>
                          <Text style={[s.itemMeta, { color: theme.sub }]}>
                            x{pItem.qty} · ${pItem.base_price.toFixed(2)}
                            {pItem.options_price > 0 ? ` + $${pItem.options_price.toFixed(2)}` : ''}
                          </Text>
                        </View>
                        <Text style={[s.itemTotal, { color: theme.text }]}>
                          ${pItem.total_price.toFixed(2)}
                        </Text>
                      </View>
                    ))}

                    <TouchableOpacity
                      style={[s.reorderBtn, { backgroundColor: theme.accent }]}
                      onPress={() => navigation.navigate('MainTabs', { screen: 'Menu' })}
                    >
                      <Feather name="refresh-cw" size={14} color="#FFF" />
                      <Text style={s.reorderTxt}>Reorder</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          }}
        />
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
  list: { padding: 16, paddingBottom: 30 },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  cardHeaderLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  statusDot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  shopName: { fontSize: 15, fontWeight: '700' },
  date: { fontSize: 12, marginTop: 2 },
  cardHeaderRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  amount: { fontSize: 16, fontWeight: '800' },
  details: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderTopWidth: 1,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  detailLabel: { fontSize: 13 },
  detailVal: { fontSize: 13, fontWeight: '500' },
  itemsTitle: { fontSize: 14, fontWeight: '700', marginTop: 12, marginBottom: 8 },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  itemImg: { width: 36, height: 36, borderRadius: 8 },
  itemInfo: { flex: 1, marginLeft: 10 },
  itemName: { fontSize: 13, fontWeight: '600' },
  itemMeta: { fontSize: 11, marginTop: 2 },
  itemTotal: { fontSize: 13, fontWeight: '700' },
  reorderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 12,
    gap: 6,
  },
  reorderTxt: { color: '#FFF', fontSize: 14, fontWeight: '700' },
});