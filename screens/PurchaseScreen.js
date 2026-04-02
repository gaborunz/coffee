// PurchaseScreen.js
import React, { useContext, useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  SafeAreaView,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppContext } from '../context';
import Header from '../components/Header';
import AddressModal from '../components/AddressModal';
import PaymentModal from '../components/PaymentModal';

const PAYMENT_METHODS = [
  { label: "Cash", icon: "dollar-sign", desc: "Pay on delivery" },
  { label: "Card", icon: "credit-card", desc: "Credit/Debit card" },
  { label: "QPay", icon: "smartphone", desc: "Mobile payment" },
];

const DELIVERY_OPTIONS = [
  { label: "Standard", time: "20-30 min", price: 1.50, minutes: 20 },
  { label: "Express", time: "10-15 min", price: 3.00, minutes: 10 },
  { label: "Pickup", time: "Ready in 10 min", price: 0, minutes: 8 },
];

const TIP_OPTIONS = [0, 1, 2, 3];

export default function PurchaseScreen({ navigation }) {
  const { theme, cart, createPurchase, selectedShop, getOptionsPrice, dbReady } = useContext(AppContext);
  const [payment, setPayment] = useState("Cash");
  const [delivery, setDelivery] = useState(DELIVERY_OPTIONS[0]);
  const [tip, setTip] = useState(0);
  const [subtotal, setSubtotal] = useState(0);

  const [address, setAddress] = useState('123 Main Street');
  const [addressLabel, setAddressLabel] = useState('Home');
  const [addressIcon, setAddressIcon] = useState('home');
  const [showAddressModal, setShowAddressModal] = useState(false);

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isPlacing, setIsPlacing] = useState(false);

  useEffect(() => {
    let t = 0;
    for (const item of cart) {
      const options = JSON.parse(item.options);
      const optPrice = getOptionsPrice(options);
      t += (item.price + optPrice) * item.qty;
    }
    setSubtotal(t);
  }, [cart]);

  if (!dbReady) return null;

  const total = subtotal + delivery.price + tip;

  const getItemOptionsText = (optionsStr) => {
    try {
      const options = JSON.parse(optionsStr);
      const parts = [];
      if (options.size && options.size !== 'Small') parts.push(options.size);
      if (options.milk && options.milk !== 'Regular') parts.push(options.milk);
      if (options.extraShot) parts.push('+Shot');
      if (options.whippedCream) parts.push('+Whip');
      return parts.join(', ');
    } catch {
      return '';
    }
  };

  const handleSaveAddress = (addr, label, icon) => {
    setAddress(addr);
    setAddressLabel(label);
    setAddressIcon(icon);
  };

  const handleCheckoutPress = () => {
    if (cart.length === 0) {
      Alert.alert("Empty Cart", "Your cart is empty.");
      return;
    }
    if (!address.trim()) {
      Alert.alert("Address Required", "Please set a delivery address.", [
        { text: "Set Address", onPress: () => setShowAddressModal(true) }
      ]);
      return;
    }
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = async () => {
    setShowPaymentModal(false);
    setIsPlacing(true);
    try {
      const purchaseId = await createPurchase(
        selectedShop?.id, selectedShop?.name || "Coffee Shop",
        subtotal, delivery.price, total, payment, cart,
        { address, deliveryMinutes: delivery.minutes }
      );
      setIsPlacing(false);
      navigation.replace('OrderTracking', {
        orderId: purchaseId, 
        shopName: selectedShop?.name || 'Coffee Shop',
        address, 
        deliveryMinutes: delivery.minutes,
        placedAt: Date.now(),
        paymentMethod: payment,
      });
    } catch (err) {
      setIsPlacing(false);
      Alert.alert("Order Failed", "Could not save your order.");
    }
  };

  if (isPlacing) {
    return (
      <SafeAreaView style={[s.wrap, { backgroundColor: theme.bg }]}>
        <Header title="Checkout" showBack onBack={() => navigation.goBack()} />
        <View style={[s.loading, { backgroundColor: theme.bg }]}>
          <View style={[s.loadingCircle, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Feather name="loader" size={36} color={theme.accent} />
          </View>
          <Text style={[s.loadingTxt, { color: theme.text }]}>Placing your order...</Text>
          <Text style={[s.loadingSub, { color: theme.sub }]}>Saving to database</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[s.wrap, { backgroundColor: theme.bg }]}>
      <Header title="Checkout" showBack onBack={() => navigation.goBack()} />

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        {/* Address */}
        <TouchableOpacity
          style={[s.section, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={() => setShowAddressModal(true)}
          activeOpacity={0.7}
        >
          <Text style={[s.sectionTitle, { color: theme.text }]}>
            <Feather name="map-pin" size={14} color={theme.accent} /> Delivery Address
          </Text>
          <View style={[s.addressBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={[s.iconCircle, { backgroundColor: theme.accent + '22' }]}>
              <Feather name={addressIcon} size={16} color={theme.accent} />
            </View>
            <View style={s.addressInfo}>
              <Text style={[s.addressLabel, { color: theme.text }]}>{addressLabel}</Text>
              <Text style={[s.addressTxt, { color: theme.sub }]} numberOfLines={1}>
                {address || 'Tap to set address'}
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color={theme.sub} />
          </View>
          <Text style={[s.tapHint, { color: theme.accent }]}>Tap to change address</Text>
        </TouchableOpacity>

        {/* Delivery */}
        <View style={[s.section, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[s.sectionTitle, { color: theme.text }]}>
            <Feather name="truck" size={14} color={theme.accent} /> Delivery Option
          </Text>
          <View style={s.deliveryRow}>
            {DELIVERY_OPTIONS.map(opt => (
              <TouchableOpacity
                key={opt.label}
                style={[
                  s.deliveryBtn,
                  {
                    backgroundColor: delivery.label === opt.label ? theme.accent : theme.surface,
                    borderColor: delivery.label === opt.label ? theme.accent : theme.border,
                  }
                ]}
                onPress={() => setDelivery(opt)}
              >
                <Text style={{ color: delivery.label === opt.label ? '#FFF' : theme.text, fontWeight: '700', fontSize: 13 }}>
                  {opt.label}
                </Text>
                <Text style={{ color: delivery.label === opt.label ? 'rgba(255,255,255,0.8)' : theme.sub, fontSize: 11, marginTop: 2 }}>
                  {opt.time}
                </Text>
                <Text style={{ color: delivery.label === opt.label ? '#FFF' : theme.accent, fontSize: 12, fontWeight: '600', marginTop: 4 }}>
                  {opt.price === 0 ? 'Free' : `$${opt.price.toFixed(2)}`}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Items */}
        <View style={[s.section, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[s.sectionTitle, { color: theme.text }]}>
            <Feather name="shopping-bag" size={14} color={theme.accent} /> Order Summary
          </Text>
          <Text style={[s.shopName, { color: theme.accent }]}>
            {selectedShop ? selectedShop.name : "No shop selected"}
          </Text>
          {cart.map(item => {
            const optPrice = getOptionsPrice(JSON.parse(item.options));
            const itemTotal = (item.price + optPrice) * item.qty;
            const optionsText = getItemOptionsText(item.options);
            return (
              <View key={String(item.id)} style={[s.itemRow, { borderBottomColor: theme.border }]}>
                <Image source={{ uri: item.img }} style={s.itemImg} />
                <View style={s.itemInfo}>
                  <Text style={[s.itemName, { color: theme.text }]}>{item.name}</Text>
                  {optionsText ? <Text style={[s.itemOpts, { color: theme.sub }]}>{optionsText}</Text> : null}
                  <View style={s.itemMeta}>
                    <Text style={[s.itemQty, { color: theme.sub }]}>x{item.qty}</Text>
                    <Text style={[s.itemPrice, { color: theme.text }]}>${itemTotal.toFixed(2)}</Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        {/* Tip */}
        <View style={[s.section, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[s.sectionTitle, { color: theme.text }]}>
            <Feather name="heart" size={14} color={theme.accent} /> Add a Tip
          </Text>
          <View style={s.tipRow}>
            {TIP_OPTIONS.map(t => (
              <TouchableOpacity
                key={t}
                style={[
                  s.tipBtn,
                  {
                    backgroundColor: tip === t ? theme.accent : theme.surface,
                    borderColor: tip === t ? theme.accent : theme.border,
                  }
                ]}
                onPress={() => setTip(t)}
              >
                <Text style={{ color: tip === t ? '#FFF' : theme.text, fontWeight: '600', fontSize: 14 }}>
                  {t === 0 ? 'None' : `$${t}`}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Payment */}
        <View style={[s.section, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[s.sectionTitle, { color: theme.text }]}>
            <Feather name="credit-card" size={14} color={theme.accent} /> Payment Method
          </Text>
          <View style={s.methods}>
            {PAYMENT_METHODS.map(m => (
              <TouchableOpacity
                key={m.label}
                style={[
                  s.methodBtn,
                  {
                    backgroundColor: payment === m.label ? theme.accent : theme.surface,
                    borderColor: payment === m.label ? theme.accent : theme.border,
                  }
                ]}
                onPress={() => setPayment(m.label)}
              >
                <Feather name={m.icon} size={18} color={payment === m.label ? '#FFF' : theme.sub} />
                <Text style={{ color: payment === m.label ? '#FFF' : theme.text, fontWeight: '600', fontSize: 13, marginTop: 4 }}>
                  {m.label}
                </Text>
                <Text style={{ color: payment === m.label ? 'rgba(255,255,255,0.7)' : theme.sub, fontSize: 10, marginTop: 2 }}>
                  {m.desc}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Total */}
        <View style={[s.totalBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[s.totalBoxTitle, { color: theme.text }]}>Order Total</Text>
          <View style={s.totalRow}>
            <Text style={[s.totalTxt, { color: theme.sub }]}>Subtotal</Text>
            <Text style={[s.totalTxt, { color: theme.text }]}>${subtotal.toFixed(2)}</Text>
          </View>
          <View style={s.totalRow}>
            <Text style={[s.totalTxt, { color: theme.sub }]}>Delivery ({delivery.label})</Text>
            <Text style={[s.totalTxt, { color: theme.text }]}>
              {delivery.price === 0 ? 'Free' : `$${delivery.price.toFixed(2)}`}
            </Text>
          </View>
          {tip > 0 && (
            <View style={s.totalRow}>
              <Text style={[s.totalTxt, { color: theme.sub }]}>Tip</Text>
              <Text style={[s.totalTxt, { color: theme.text }]}>${tip.toFixed(2)}</Text>
            </View>
          )}
          <View style={[s.totalRow, { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: theme.border }]}>
            <Text style={[s.grandTotal, { color: theme.text }]}>Total</Text>
            <Text style={[s.grandTotal, { color: theme.accent }]}>${total.toFixed(2)}</Text>
          </View>
        </View>

        {/* Pay Button */}
        <TouchableOpacity
          style={[s.payBtn, { backgroundColor: theme.accent }]}
          onPress={handleCheckoutPress}
          activeOpacity={0.8}
        >
          <Feather name="lock" size={20} color="#FFF" />
          <View style={s.payBtnTextWrap}>
            <Text style={s.payBtnTxt}>Proceed to Pay</Text>
            <Text style={s.payBtnAmount}>${total.toFixed(2)}</Text>
          </View>
          <Feather name="arrow-right" size={20} color="#FFF" />
        </TouchableOpacity>
      </ScrollView>

      {/* Modals */}
      <AddressModal
        visible={showAddressModal}
        onClose={() => setShowAddressModal(false)}
        currentAddress={address}
        onSave={handleSaveAddress}
      />
      <PaymentModal
        visible={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        method={payment}
        amount={total}
        onConfirm={handlePaymentSuccess}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1 },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  loadingTxt: { fontSize: 20, fontWeight: '700', fontFamily: 'serif' },
  loadingSub: { fontSize: 14, marginTop: 8 },
  scroll: { flex: 1 },
  scrollContent: {
    padding: 16,
    paddingBottom: 24,
  },
  section: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'serif',
    marginBottom: 12,
  },
  tapHint: { fontSize: 11, fontWeight: '600', marginTop: 8, textAlign: 'center' },
  addressBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addressInfo: { flex: 1, marginLeft: 12 },
  addressLabel: { fontSize: 14, fontWeight: '700' },
  addressTxt: { fontSize: 13, marginTop: 2 },
  deliveryRow: { flexDirection: 'row', gap: 8 },
  deliveryBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  shopName: { fontSize: 14, fontWeight: '600', marginTop: -4 },
  itemRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  itemImg: { width: 44, height: 44, borderRadius: 8 },
  itemInfo: { flex: 1, marginLeft: 12 },
  itemName: { fontSize: 14, fontWeight: '600' },
  itemOpts: { fontSize: 11, marginTop: 2 },
  itemMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  itemQty: { fontSize: 13 },
  itemPrice: { fontSize: 14, fontWeight: '700' },
  tipRow: { flexDirection: 'row', gap: 10 },
  tipBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, borderWidth: 1.5, alignItems: 'center' },
  methods: { flexDirection: 'row', gap: 8 },
  methodBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  totalBox: { borderRadius: 16, borderWidth: 1, padding: 16, marginTop: 4 },
  totalBoxTitle: { fontSize: 16, fontWeight: '700', fontFamily: 'serif', marginBottom: 12 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  totalTxt: { fontSize: 14 },
  grandTotal: { fontSize: 20, fontWeight: '800', fontFamily: 'serif' },
  payBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 16,
    marginTop: 16,
    marginBottom: 8,
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  payBtnTextWrap: {
    flex: 1,
    alignItems: 'center',
  },
  payBtnTxt: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  payBtnAmount: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
});