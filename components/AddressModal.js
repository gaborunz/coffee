import React, { useContext, useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppContext } from '../context';

const PRESETS = [
  { label: 'Home', icon: 'home', placeholder: 'e.g. 123 Main Street, Apt 4B' },
  { label: 'Work', icon: 'briefcase', placeholder: 'e.g. 456 Office Blvd, Floor 3' },
  { label: 'Other', icon: 'map-pin', placeholder: 'e.g. Park entrance near fountain' },
];

export default function AddressModal({ visible, onClose, currentAddress, onSave }) {
  const { theme } = useContext(AppContext);
  const [addresses, setAddresses] = useState([
    { label: 'Home', icon: 'home', detail: '123 Main Street' },
    { label: 'Work', icon: 'briefcase', detail: '' },
    { label: 'Other', icon: 'map-pin', detail: '' },
  ]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [input, setInput] = useState('');
  const [note, setNote] = useState('');

  React.useEffect(() => {
    if (visible && currentAddress) {
      const found = addresses.findIndex(a => a.detail === currentAddress);
      if (found >= 0) {
        setActiveIdx(found);
        setInput(addresses[found].detail);
      } else {
        setActiveIdx(2);
        setInput(currentAddress);
      }
    }
  }, [visible]);

  const handleSave = () => {
    if (input.trim() === '') {
      Alert.alert('Address Required', 'Please enter a delivery address.');
      return;
    }
    const updated = [...addresses];
    updated[activeIdx] = { ...updated[activeIdx], detail: input.trim() };
    setAddresses(updated);
    onSave(updated[activeIdx].detail, updated[activeIdx].label, updated[activeIdx].icon);
    onClose();
  };

  const selectPreset = (idx) => {
    setActiveIdx(idx);
    setInput(addresses[idx].detail);
    setNote('');
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={[s.container, { backgroundColor: theme.bg }]}>
        <View style={[s.header, { borderBottomColor: theme.border }]}>
          <TouchableOpacity onPress={onClose} style={s.closeBtn}>
            <Feather name="x" size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={[s.headerTitle, { color: theme.text }]}>Delivery Address</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>
          {/* Preset Tabs */}
          <View style={s.tabs}>
            {PRESETS.map((p, i) => (
              <TouchableOpacity
                key={p.label}
                style={[
                  s.tab,
                  {
                    backgroundColor: activeIdx === i ? theme.accent : theme.surface,
                    borderColor: activeIdx === i ? theme.accent : theme.border,
                  }
                ]}
                onPress={() => selectPreset(i)}
              >
                <Feather
                  name={p.icon}
                  size={16}
                  color={activeIdx === i ? '#FFF' : theme.sub}
                />
                <Text style={{
                  color: activeIdx === i ? '#FFF' : theme.text,
                  fontWeight: '600',
                  fontSize: 13,
                  marginLeft: 6,
                }}>
                  {p.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Address Input */}
          <View style={s.fieldGroup}>
            <Text style={[s.fieldLabel, { color: theme.text }]}>Street Address</Text>
            <View style={[s.inputBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Feather name="map-pin" size={16} color={theme.sub} />
              <TextInput
                style={[s.textInput, { color: theme.text }]}
                placeholder={PRESETS[activeIdx].placeholder}
                placeholderTextColor={theme.sub}
                value={input}
                onChangeText={setInput}
                autoFocus
              />
            </View>
          </View>

          {/* Delivery Note */}
          <View style={s.fieldGroup}>
            <Text style={[s.fieldLabel, { color: theme.text }]}>Delivery Note (optional)</Text>
            <View style={[s.inputBox, { backgroundColor: theme.surface, borderColor: theme.border, height: 80 }]}>
              <Feather name="edit-3" size={16} color={theme.sub} />
              <TextInput
                style={[s.textInput, { color: theme.text, flex: 1, textAlignVertical: 'top' }]}
                placeholder="e.g. Gate code 1234, leave at door..."
                placeholderTextColor={theme.sub}
                value={note}
                onChangeText={setNote}
                multiline
                numberOfLines={3}
              />
            </View>
          </View>

          {/* Saved Addresses */}
          <View style={s.savedSection}>
            <Text style={[s.savedTitle, { color: theme.text }]}>Saved Addresses</Text>
            {addresses.filter(a => a.detail).map((a, i) => (
              <TouchableOpacity
                key={a.label}
                style={[
                  s.savedItem,
                  {
                    backgroundColor: theme.surface,
                    borderColor: activeIdx === i && a.label === addresses[activeIdx].label ? theme.accent : theme.border,
                  }
                ]}
                onPress={() => selectPreset(i)}
              >
                <Feather name={a.icon} size={16} color={theme.accent} />
                <View style={s.savedInfo}>
                  <Text style={[s.savedLabel, { color: theme.text }]}>{a.label}</Text>
                  <Text style={[s.savedDetail, { color: theme.sub }]}>{a.detail}</Text>
                </View>
                {activeIdx === i && (
                  <Feather name="check-circle" size={18} color={theme.accent} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={[s.footer, { backgroundColor: theme.card, borderTopColor: theme.border }]}>
          <TouchableOpacity
            style={[s.saveBtn, { backgroundColor: theme.accent }]}
            onPress={handleSave}
            activeOpacity={0.8}
          >
            <Feather name="check" size={18} color="#FFF" />
            <Text style={s.saveBtnTxt}>Confirm Address</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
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
  tabs: { flexDirection: 'row', gap: 10, marginTop: 16, marginBottom: 24 },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  fieldGroup: { marginBottom: 20 },
  fieldLabel: { fontSize: 14, fontWeight: '700', marginBottom: 8 },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  textInput: { flex: 1, fontSize: 14, fontFamily: 'serif' },
  savedSection: { marginTop: 8 },
  savedTitle: { fontSize: 14, fontWeight: '700', marginBottom: 10 },
  savedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
  },
  savedInfo: { flex: 1, marginLeft: 12 },
  savedLabel: { fontSize: 14, fontWeight: '600' },
  savedDetail: { fontSize: 12, marginTop: 2 },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
  },
  saveBtnTxt: { color: '#FFF', fontSize: 16, fontWeight: '800' },
});