// ProfileScreen.js
import React, { useContext, useState } from 'react';
import { View, Text, Image, StyleSheet, Switch, TouchableOpacity, ScrollView, Modal, SafeAreaView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppContext } from '../context';
import Header from '../components/Header';

const MENU_ITEMS = [
  { label: 'Order History', icon: 'clock', screen: 'OrderHistory' },
  { label: 'Payment Methods', icon: 'credit-card', screen: null },
  { label: 'Help & Support', icon: 'help-circle', screen: null },
];

export default function ProfileScreen({ navigation }) {
  const { theme, isDark, setIsDark, user, logout, dbReady, activeOrder } = useContext(AppContext);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  if (!dbReady || !user) return null;

  const isOrderActive = activeOrder && (Date.now() - activeOrder.placedAt < activeOrder.deliveryMinutes * 60 * 1000);

  const handleMenuPress = (item) => { 
    if (item.screen) navigation.navigate(item.screen); 
  };

  const handleLogoutClick = () => {
    setShowLogoutConfirm(true);
  };

  const handleLogoutConfirm = () => {
    setShowLogoutConfirm(false);
    logout();
  };

  const handleLogoutCancel = () => {
    setShowLogoutConfirm(false);
  };

  const stats = [
    { label: 'Orders', value: String(user.total_orders), icon: 'package' },
    { label: 'Saved', value: String(user.saved_items), icon: 'heart' },
    { label: 'Points', value: String(user.points), icon: 'star' },
  ];

  return (
    <SafeAreaView style={[s.wrap, { backgroundColor: theme.bg }]}>
      <Header title="Profile" />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false} bounces={false}>
        
        <View style={[s.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Image source={{ uri: user.avatar }} style={s.avatar} />
          <Text style={[s.name, { color: theme.text }]}>{user.name}</Text>
          <Text style={[s.email, { color: theme.sub }]}>{user.email}</Text>
        </View>

        {isOrderActive && (
          <TouchableOpacity 
            style={[s.trackerCard, { backgroundColor: theme.card, borderColor: theme.accent }]}
            onPress={() => navigation.navigate('OrderTracking', activeOrder)}
            activeOpacity={0.8}
          >
            <View style={s.trackerLeft}>
              <View style={[s.trackerIconWrap, { backgroundColor: theme.accent + '22' }]}>
                <Feather name="navigation" size={20} color={theme.accent} />
              </View>
              <View style={s.trackerInfo}>
                <Text style={[s.trackerTitle, { color: theme.text }]}>Active Order</Text>
                <Text style={[s.trackerSub, { color: theme.sub }]}>{activeOrder.shopName}</Text>
                <Text style={[s.trackerAddr, { color: theme.sub }]} numberOfLines={1}>→ {activeOrder.address}</Text>
              </View>
            </View>
            <Feather name="chevron-right" size={22} color={theme.accent} />
          </TouchableOpacity>
        )}

        <View style={s.stats}>
          {stats.map(st => (
            <View key={st.label} style={[s.stat, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Feather name={st.icon} size={20} color={theme.accent} />
              <Text style={[s.val, { color: theme.text }]}>{st.value}</Text>
              <Text style={[s.lbl, { color: theme.sub }]}>{st.label}</Text>
            </View>
          ))}
        </View>

        <View style={[s.toggleRow, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Feather name={isDark ? 'moon' : 'sun'} size={18} color={theme.sub} />
          <Text style={[s.toggleTxt, { color: theme.text }]}>Dark Mode</Text>
          <Switch 
            value={isDark} 
            onValueChange={setIsDark} 
            trackColor={{ true: theme.accent, false: theme.border }} 
            thumbColor="#FFF" 
          />
        </View>

        {MENU_ITEMS.map(item => (
          <TouchableOpacity 
            key={item.label} 
            style={[s.menuRow, { backgroundColor: theme.card, borderColor: theme.border }]} 
            onPress={() => handleMenuPress(item)} 
            activeOpacity={0.7}
          >
            <Feather name={item.icon} size={18} color={theme.sub} />
            <Text style={[s.menuTxt, { color: theme.text }]}>{item.label}</Text>
            <Feather name="chevron-right" size={16} color={theme.sub} />
          </TouchableOpacity>
        ))}

        <TouchableOpacity 
          style={[s.logoutBtn, { backgroundColor: (theme.error || '#EF5350') + '15', borderColor: theme.error || '#EF5350' }]} 
          onPress={handleLogoutClick}
        >
          <Feather name="log-out" size={18} color={theme.error || '#EF5350'} />
          <Text style={[s.logoutTxt, { color: theme.error || '#EF5350' }]}>Log Out</Text>
        </TouchableOpacity>

      </ScrollView>

      {/* Logout Confirmation Modal */}
      <Modal
        visible={showLogoutConfirm}
        transparent={true}
        animationType="fade"
        onRequestClose={handleLogoutCancel}
      >
        <View style={s.modalOverlay}>
          <View style={[s.modalContent, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={[s.modalIconWrap, { backgroundColor: (theme.error || '#EF5350') + '20' }]}>
              <Feather name="log-out" size={28} color={theme.error || '#EF5350'} />
            </View>
            <Text style={[s.modalTitle, { color: theme.text }]}>Log Out?</Text>
            <Text style={[s.modalMessage, { color: theme.sub }]}>
              Are you sure you want to log out of {user.email}?
            </Text>
            <View style={s.modalButtons}>
              <TouchableOpacity 
                style={[s.modalCancelBtn, { backgroundColor: theme.surface, borderColor: theme.border }]} 
                onPress={handleLogoutCancel}
              >
                <Text style={[s.modalCancelTxt, { color: theme.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[s.modalLogoutBtn, { backgroundColor: theme.error || '#EF5350' }]} 
                onPress={handleLogoutConfirm}
              >
                <Text style={s.modalLogoutTxt}>Log Out</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1 },
  card: { alignItems: 'center', margin: 16, borderRadius: 20, borderWidth: 1, padding: 24 },
  avatar: { width: 80, height: 80, borderRadius: 40, marginBottom: 12 },
  name: { fontSize: 22, fontWeight: '800', fontFamily: 'serif' },
  email: { fontSize: 13, marginTop: 4 },
  trackerCard: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginBottom: 16, padding: 16, borderRadius: 16, borderWidth: 1.5 },
  trackerLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  trackerIconWrap: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  trackerInfo: { marginLeft: 12, flex: 1 },
  trackerTitle: { fontSize: 16, fontWeight: '800', fontFamily: 'serif' },
  trackerSub: { fontSize: 14, fontWeight: '600', marginTop: 2 },
  trackerAddr: { fontSize: 12, marginTop: 2 },
  stats: { flexDirection: 'row', paddingHorizontal: 16, marginBottom: 12 },
  stat: { flex: 1, alignItems: 'center', padding: 16, borderRadius: 16, borderWidth: 1, marginHorizontal: 5 },
  val: { fontSize: 20, fontWeight: '800', marginTop: 6 },
  lbl: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 12 },
  toggleTxt: { flex: 1, fontSize: 15, fontWeight: '600', marginLeft: 12 },
  menuRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 8 },
  menuTxt: { flex: 1, fontSize: 15, fontWeight: '500', marginLeft: 12 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginHorizontal: 16, padding: 16, borderRadius: 16, borderWidth: 1.5, marginTop: 20, gap: 10 },
  logoutTxt: { fontSize: 16, fontWeight: '700' },
  modalOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.5)', 
    justifyContent: 'center', 
    alignItems: 'center',
    padding: 20,
  },
  modalContent: { 
    width: '100%', 
    maxWidth: 340, 
    borderRadius: 20, 
    borderWidth: 1, 
    padding: 24, 
    alignItems: 'center' 
  },
  modalIconWrap: { 
    width: 64, 
    height: 64, 
    borderRadius: 32, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 16 
  },
  modalTitle: { fontSize: 20, fontWeight: '800', fontFamily: 'serif', marginBottom: 8 },
  modalMessage: { fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 24 },
  modalButtons: { flexDirection: 'row', width: '100%', gap: 12 },
  modalCancelBtn: { 
    flex: 1, 
    paddingVertical: 14, 
    borderRadius: 12, 
    borderWidth: 1, 
    alignItems: 'center' 
  },
  modalCancelTxt: { fontSize: 15, fontWeight: '600' },
  modalLogoutBtn: { 
    flex: 1, 
    paddingVertical: 14, 
    borderRadius: 12, 
    alignItems: 'center' 
  },
  modalLogoutTxt: { color: '#FFF', fontSize: 15, fontWeight: '700' },
});