import React, { useContext, useState, useMemo } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppContext } from '../context';

const SIZE_OPTIONS = [
  { label: 'Small', value: 'Small', price: 0 },
  { label: 'Medium', value: 'Medium', price: 0.50 },
  { label: 'Large', value: 'Large', price: 1.00 },
];

const MILK_OPTIONS = [
  { label: 'Regular', value: 'Regular', price: 0 },
  { label: 'Oat Milk', value: 'Oat', price: 0.75 },
  { label: 'Almond Milk', value: 'Almond', price: 0.75 },
  { label: 'Soy Milk', value: 'Soy', price: 0.50 },
  { label: 'No Milk', value: 'None', price: 0 },
];

const SUGAR_OPTIONS = [
  { label: 'No Sugar', value: 'No Sugar' },
  { label: '25%', value: '25%' },
  { label: '50%', value: '50%' },
  { label: '75%', value: '75%' },
  { label: '100%', value: '100%' },
];

const ICE_OPTIONS = [
  { label: 'No Ice', value: 'No Ice' },
  { label: 'Less Ice', value: 'Less Ice' },
  { label: 'Regular Ice', value: 'Regular Ice' },
  { label: 'Extra Ice', value: 'Extra Ice' },
];

export default function OptionsModal({ visible, onClose, onConfirm, itemName, basePrice }) {
  const { theme, getOptionsPrice } = useContext(AppContext);
  const [size, setSize] = useState('Small');
  const [milk, setMilk] = useState('Regular');
  const [sugar, setSugar] = useState('50%');
  const [ice, setIce] = useState('Regular Ice');
  const [extraShot, setExtraShot] = useState(false);
  const [whippedCream, setWhippedCream] = useState(false);
  const [notes, setNotes] = useState('');

  const options = useMemo(() => ({
    size,
    milk,
    sugar,
    ice,
    extraShot,
    whippedCream,
    notes,
  }), [size, milk, sugar, ice, extraShot, whippedCream, notes]);

  const optionsPrice = getOptionsPrice(options);
  const totalPrice = basePrice + optionsPrice;

  const handleConfirm = () => {
    onConfirm(options);
  };

  const resetOptions = () => {
    setSize('Small');
    setMilk('Regular');
    setSugar('50%');
    setIce('Regular Ice');
    setExtraShot(false);
    setWhippedCream(false);
    setNotes('');
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={[s.container, { backgroundColor: theme.bg }]}>
        {/* Header */}
        <View style={[s.header, { borderBottomColor: theme.border }]}>
          <TouchableOpacity onPress={onClose} style={s.closeBtn}>
            <Feather name="x" size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={[s.headerTitle, { color: theme.text }]}>Customize</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>
          {/* Item Name */}
          <View style={s.itemInfo}>
            <Text style={[s.itemName, { color: theme.text }]}>{itemName}</Text>
            <Text style={[s.basePrice, { color: theme.sub }]}>Base: ${basePrice.toFixed(2)}</Text>
          </View>

          {/* Size Selection */}
          <OptionSection title="Size" theme={theme}>
            <View style={s.optionRow}>
              {SIZE_OPTIONS.map(opt => (
                <TouchableOpacity
                  key={opt.value}
                  style={[
                    s.optionBtn,
                    {
                      backgroundColor: size === opt.value ? theme.accent : theme.surface,
                      borderColor: size === opt.value ? theme.accent : theme.border,
                    }
                  ]}
                  onPress={() => setSize(opt.value)}
                >
                  <Text style={{
                    color: size === opt.value ? '#FFF' : theme.text,
                    fontWeight: '600',
                    fontSize: 13
                  }}>{opt.label}</Text>
                  {opt.price > 0 && (
                    <Text style={{
                      color: size === opt.value ? 'rgba(255,255,255,0.8)' : theme.sub,
                      fontSize: 11,
                      marginTop: 2
                    }}>+${opt.price.toFixed(2)}</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </OptionSection>

          {/* Milk Selection */}
          <OptionSection title="Milk" theme={theme}>
            <View style={s.optionGrid}>
              {MILK_OPTIONS.map(opt => (
                <TouchableOpacity
                  key={opt.value}
                  style={[
                    s.milkBtn,
                    {
                      backgroundColor: milk === opt.value ? theme.accent : theme.surface,
                      borderColor: milk === opt.value ? theme.accent : theme.border,
                    }
                  ]}
                  onPress={() => setMilk(opt.value)}
                >
                  <Text style={{
                    color: milk === opt.value ? '#FFF' : theme.text,
                    fontWeight: '500',
                    fontSize: 12
                  }}>{opt.label}</Text>
                  {opt.price > 0 && (
                    <Text style={{
                      color: milk === opt.value ? 'rgba(255,255,255,0.8)' : theme.sub,
                      fontSize: 10,
                      marginTop: 2
                    }}>+${opt.price.toFixed(2)}</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </OptionSection>

          {/* Sugar Level */}
          <OptionSection title="Sugar Level" theme={theme}>
            <View style={s.optionRow}>
              {SUGAR_OPTIONS.map(opt => (
                <TouchableOpacity
                  key={opt.value}
                  style={[
                    s.smallBtn,
                    {
                      backgroundColor: sugar === opt.value ? theme.accent : theme.surface,
                      borderColor: sugar === opt.value ? theme.accent : theme.border,
                    }
                  ]}
                  onPress={() => setSugar(opt.value)}
                >
                  <Text style={{
                    color: sugar === opt.value ? '#FFF' : theme.text,
                    fontSize: 11,
                    fontWeight: '500'
                  }}>{opt.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </OptionSection>

          {/* Ice Level */}
          <OptionSection title="Ice Level" theme={theme}>
            <View style={s.optionRow}>
              {ICE_OPTIONS.map(opt => (
                <TouchableOpacity
                  key={opt.value}
                  style={[
                    s.smallBtn,
                    {
                      backgroundColor: ice === opt.value ? theme.accent : theme.surface,
                      borderColor: ice === opt.value ? theme.accent : theme.border,
                    }
                  ]}
                  onPress={() => setIce(opt.value)}
                >
                  <Text style={{
                    color: ice === opt.value ? '#FFF' : theme.text,
                    fontSize: 11,
                    fontWeight: '500'
                  }}>{opt.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </OptionSection>

          {/* Add-ons */}
          <OptionSection title="Add-ons" theme={theme}>
            <TouchableOpacity
              style={[s.addonBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
              onPress={() => setExtraShot(!extraShot)}
            >
              <View style={s.addonLeft}>
                <Text style={[s.addonName, { color: theme.text }]}>Extra Shot</Text>
                <Text style={[s.addonDesc, { color: theme.sub }]}>Additional espresso shot</Text>
              </View>
              <View style={s.addonRight}>
                <Text style={[s.addonPrice, { color: theme.accent }]}>+$0.75</Text>
                <View style={[s.toggle, { 
                  backgroundColor: extraShot ? theme.accent : theme.border 
                }]}>
                  <Feather name="check" size={14} color={extraShot ? '#FFF' : 'transparent'} />
                </View>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[s.addonBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
              onPress={() => setWhippedCream(!whippedCream)}
            >
              <View style={s.addonLeft}>
                <Text style={[s.addonName, { color: theme.text }]}>Whipped Cream</Text>
                <Text style={[s.addonDesc, { color: theme.sub }]}>Creamy whipped topping</Text>
              </View>
              <View style={s.addonRight}>
                <Text style={[s.addonPrice, { color: theme.accent }]}>+$0.50</Text>
                <View style={[s.toggle, { 
                  backgroundColor: whippedCream ? theme.accent : theme.border 
                }]}>
                  <Feather name="check" size={14} color={whippedCream ? '#FFF' : 'transparent'} />
                </View>
              </View>
            </TouchableOpacity>
          </OptionSection>

          {/* Special Instructions */}
          <OptionSection title="Special Instructions" theme={theme}>
            <View style={[s.notesBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Feather name="edit-3" size={14} color={theme.sub} />
              <Text style={{ color: notes ? theme.text : theme.sub, fontSize: 13, marginLeft: 8, flex: 1 }}>
                {notes || 'Add any special requests...'}
              </Text>
            </View>
          </OptionSection>

          {/* Reset Button */}
          <TouchableOpacity onPress={resetOptions} style={s.resetBtn}>
            <Feather name="rotate-ccw" size={14} color={theme.sub} />
            <Text style={[s.resetTxt, { color: theme.sub }]}>Reset Options</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Footer */}
        <View style={[s.footer, { backgroundColor: theme.card, borderTopColor: theme.border }]}>
          <View style={s.totalRow}>
            <Text style={[s.totalLabel, { color: theme.sub }]}>Total</Text>
            <Text style={[s.totalPrice, { color: theme.accent }]}>${totalPrice.toFixed(2)}</Text>
          </View>
          <TouchableOpacity
            style={[s.confirmBtn, { backgroundColor: theme.accent }]}
            onPress={handleConfirm}
            activeOpacity={0.8}
          >
            <Feather name="plus" size={18} color="#FFF" />
            <Text style={s.confirmTxt}>Add to Cart</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

function OptionSection({ title, theme, children }) {
  return (
    <View style={s.section}>
      <Text style={[s.sectionTitle, { color: theme.text }]}>{title}</Text>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  closeBtn: { padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: '700', fontFamily: 'serif' },
  scroll: { flex: 1, paddingHorizontal: 16 },
  itemInfo: { paddingVertical: 16 },
  itemName: { fontSize: 20, fontWeight: '800', fontFamily: 'serif' },
  basePrice: { fontSize: 14, marginTop: 4 },
  section: { marginTop: 8 },
  sectionTitle: { fontSize: 15, fontWeight: '700', marginBottom: 10, fontFamily: 'serif' },
  optionRow: { flexDirection: 'row', gap: 8 },
  optionBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  optionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  milkBtn: {
    width: '31%',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  smallBtn: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    minWidth: 60,
  },
  addonBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  addonLeft: { flex: 1 },
  addonName: { fontSize: 14, fontWeight: '600' },
  addonDesc: { fontSize: 12, marginTop: 2 },
  addonRight: { alignItems: 'flex-end', marginLeft: 12 },
  addonPrice: { fontSize: 13, fontWeight: '700', marginBottom: 6 },
  toggle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notesBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  resetTxt: { fontSize: 13, marginLeft: 6 },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  totalLabel: { fontSize: 14 },
  totalPrice: { fontSize: 22, fontWeight: '800', fontFamily: 'serif' },
  confirmBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
  },
  confirmTxt: { color: '#FFF', fontSize: 16, fontWeight: '800' },
});