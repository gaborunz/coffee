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
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppContext } from '../context';

export default function PaymentModal({ visible, onClose, method, amount, onConfirm }) {
  const { theme } = useContext(AppContext);
  const [step, setStep] = useState('input'); // input | processing | success
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const reset = () => {
    setStep('input');
    setCardNumber('');
    setExpiry('');
    setCvv('');
    setCardName('');
    setErrorMsg('');
  };

  React.useEffect(() => {
    if (visible) reset();
  }, [visible]);

  const formatCard = (val) => {
    const clean = val.replace(/\D/g, '').slice(0, 16);
    return clean.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiry = (val) => {
    const clean = val.replace(/\D/g, '').slice(0, 4);
    if (clean.length >= 3) return clean.slice(0, 2) + '/' + clean.slice(2);
    return clean;
  };

  const validateCard = () => {
    const num = cardNumber.replace(/\s/g, '');
    if (num.length < 16) return 'Enter a valid 16-digit card number';
    if (!cardName.trim()) return 'Enter the cardholder name';
    if (expiry.length < 5) return 'Enter MM/YY expiry';
    if (cvv.length < 3) return 'Enter 3-digit CVV';
    return null;
  };

  const handlePay = async () => {
    if (method === 'Cash') {
      setStep('processing');
      await delay(1200);
      setStep('success');
      await delay(800);
      onConfirm();
      return;
    }

    if (method === 'Card') {
      const err = validateCard();
      if (err) { setErrorMsg(err); return; }
      setErrorMsg('');
      setStep('processing');
      await delay(2000);
      setStep('success');
      await delay(800);
      onConfirm();
      return;
    }

    if (method === 'QPay') {
      setStep('processing');
      await delay(1500);
      setStep('success');
      await delay(800);
      onConfirm();
      return;
    }
  };

  const getMethodIcon = () => {
    switch (method) {
      case 'Cash': return 'dollar-sign';
      case 'Card': return 'credit-card';
      case 'QPay': return 'smartphone';
      default: return 'credit-card';
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={step === 'processing' ? null : onClose}
    >
      {/* DO NOT put backgroundColor here on Web */}
      <SafeAreaView style={s.container}>
        {/* Header stays outside the scroll */}
        <View style={[s.header, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
          {step === 'input' ? (
            <TouchableOpacity onPress={onClose} style={s.closeBtn}>
              <Feather name="x" size={24} color={theme.text} />
            </TouchableOpacity>
          ) : (
            <View style={{ width: 40 }} />
          )}
          <Text style={[s.headerTitle, { color: theme.text }]}>
            {step === 'input' && 'Payment'}
            {step === 'processing' && 'Processing'}
            {step === 'success' && 'Confirmed'}
          </Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Background color goes on the ScrollView so Web scrolling works */}
        <ScrollView
          style={[s.scroll, { backgroundColor: theme.bg }]} 
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={true}
          keyboardShouldPersistTaps="handled"
        >
          {/* Amount Display */}
          <View style={[s.amountCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Feather name={getMethodIcon()} size={24} color={theme.accent} />
            <Text style={[s.methodLabel, { color: theme.sub }]}>{method} Payment</Text>
            <Text style={[s.amountValue, { color: theme.accent }]}>${amount.toFixed(2)}</Text>
          </View>

          {/* INPUT STEP */}
          {step === 'input' && (
            <>
              {method === 'Card' && (
                <View style={s.formSection}>
                  <Text style={[s.formTitle, { color: theme.text }]}>Card Details</Text>

                  <View style={s.fieldGroup}>
                    <Text style={[s.fieldLabel, { color: theme.sub }]}>Card Number</Text>
                    <View style={[s.inputBox, { backgroundColor: theme.surface, borderColor: errorMsg && cardNumber.replace(/\s/g, '').length < 16 ? theme.error || '#EF5350' : theme.border }]}>
                      <Feather name="credit-card" size={16} color={theme.sub} />
                      <TextInput
                        style={[s.textInput, { color: theme.text }]}
                        placeholder="1234 5678 9012 3456"
                        placeholderTextColor={theme.sub}
                        value={cardNumber}
                        onChangeText={(t) => setCardNumber(formatCard(t))}
                        keyboardType="number-pad"
                        maxLength={19}
                      />
                    </View>
                  </View>

                  <View style={s.fieldGroup}>
                    <Text style={[s.fieldLabel, { color: theme.sub }]}>Cardholder Name</Text>
                    <View style={[s.inputBox, { backgroundColor: theme.surface, borderColor: errorMsg && !cardName.trim() ? theme.error || '#EF5350' : theme.border }]}>
                      <Feather name="user" size={16} color={theme.sub} />
                      <TextInput
                        style={[s.textInput, { color: theme.text }]}
                        placeholder="John Doe"
                        placeholderTextColor={theme.sub}
                        value={cardName}
                        onChangeText={setCardName}
                        autoCapitalize="words"
                      />
                    </View>
                  </View>

                  <View style={s.row}>
                    <View style={[s.fieldGroup, { flex: 1 }]}>
                      <Text style={[s.fieldLabel, { color: theme.sub }]}>Expiry</Text>
                      <View style={[s.inputBox, { backgroundColor: theme.surface, borderColor: errorMsg && expiry.length < 5 ? theme.error || '#EF5350' : theme.border }]}>
                        <Feather name="calendar" size={16} color={theme.sub} />
                        <TextInput
                          style={[s.textInput, { color: theme.text }]}
                          placeholder="MM/YY"
                          placeholderTextColor={theme.sub}
                          value={expiry}
                          onChangeText={(t) => setExpiry(formatExpiry(t))}
                          keyboardType="number-pad"
                          maxLength={5}
                        />
                      </View>
                    </View>
                    <View style={[s.fieldGroup, { flex: 1 }]}>
                      <Text style={[s.fieldLabel, { color: theme.sub }]}>CVV</Text>
                      <View style={[s.inputBox, { backgroundColor: theme.surface, borderColor: errorMsg && cvv.length < 3 ? theme.error || '#EF5350' : theme.border }]}>
                        <Feather name="lock" size={16} color={theme.sub} />
                        <TextInput
                          style={[s.textInput, { color: theme.text }]}
                          placeholder="123"
                          placeholderTextColor={theme.sub}
                          value={cvv}
                          onChangeText={(t) => setCvv(t.replace(/\D/g, '').slice(0, 3))}
                          keyboardType="number-pad"
                          maxLength={3}
                          secureTextEntry
                        />
                      </View>
                    </View>
                  </View>

                  {errorMsg ? (
                    <View style={[s.errorBox, { backgroundColor: (theme.error || '#EF5350') + '15' }]}>
                      <Feather name="alert-circle" size={16} color={theme.error || '#EF5350'} />
                      <Text style={[s.errorTxt, { color: theme.error || '#EF5350' }]}>{errorMsg}</Text>
                    </View>
                  ) : null}

                  <View style={[s.secureNote, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                    <Feather name="shield" size={14} color={theme.success || '#66BB6A'} />
                    <Text style={[s.secureTxt, { color: theme.sub }]}>
                      Your card details are encrypted and secure
                    </Text>
                  </View>
                </View>
              )}

              {method === 'QPay' && (
                <View style={s.formSection}>
                  <Text style={[s.formTitle, { color: theme.text }]}>QPay Payment</Text>
                  <View style={[s.qpayBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                    <View style={[s.qrPlaceholder, { backgroundColor: theme.card, borderColor: theme.border }]}>
                      <Feather name="smartphone" size={40} color={theme.accent} />
                      <Text style={[s.qrTxt, { color: theme.sub }]}>QPay QR Code</Text>
                      <Text style={[s.qrId, { color: theme.text }]}>COF-{Date.now().toString().slice(-8)}</Text>
                    </View>
                    <Text style={[s.qpayHint, { color: theme.sub }]}>
                      Open QPay app and scan this code to pay ${amount.toFixed(2)}
                    </Text>
                  </View>
                  <View style={[s.secureNote, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                    <Feather name="shield" size={14} color={theme.success || '#66BB6A'} />
                    <Text style={[s.secureTxt, { color: theme.sub }]}>
                      Secured by QPay payment gateway
                    </Text>
                  </View>
                </View>
              )}

              {method === 'Cash' && (
                <View style={s.formSection}>
                  <Text style={[s.formTitle, { color: theme.text }]}>Cash on Delivery</Text>
                  <View style={[s.cashBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                    <Feather name="info" size={18} color={theme.accent} />
                    <Text style={[s.cashTxt, { color: theme.text }]}>
                      Please prepare the exact amount or have change ready.
                    </Text>
                  </View>
                  <View style={[s.cashRow, { borderColor: theme.border }]}>
                    <Text style={[s.cashLabel, { color: theme.sub }]}>Amount to pay</Text>
                    <Text style={[s.cashVal, { color: theme.accent }]}>${amount.toFixed(2)}</Text>
                  </View>
                  <View style={[s.cashRow, { borderColor: theme.border }]}>
                    <Text style={[s.cashLabel, { color: theme.sub }]}>Pay to</Text>
                    <Text style={[s.cashVal, { color: theme.text }]}>Delivery rider</Text>
                  </View>
                </View>
              )}

              {/* Pay Button - Inline in scroll */}
              <TouchableOpacity
                style={[s.payBtn, { backgroundColor: theme.accent }]}
                onPress={handlePay}
                activeOpacity={0.8}
              >
                <Feather name={method === 'Cash' ? 'check' : 'lock'} size={18} color="#FFF" />
                <Text style={s.payBtnTxt}>
                  {method === 'Cash' ? 'Confirm Cash Order' : `Pay $${amount.toFixed(2)}`}
                </Text>
              </TouchableOpacity>
            </>
          )}

          {/* PROCESSING STEP */}
          {step === 'processing' && (
            <View style={s.centerSection}>
              <View style={s.spinnerWrap}>
                <ActivityIndicator size="large" color={theme.accent} />
              </View>
              <Text style={[s.processTxt, { color: theme.text }]}>Processing payment...</Text>
              <Text style={[s.processSub, { color: theme.sub }]}>
                {method === 'Card' && 'Verifying card details'}
                {method === 'QPay' && 'Waiting for QPay confirmation'}
                {method === 'Cash' && 'Confirming your order'}
              </Text>
              <View style={s.dots}>
                {[0, 1, 2].map(i => (
                  <View key={i} style={[s.dot, { backgroundColor: theme.accent }]} />
                ))}
              </View>
            </View>
          )}

          {/* SUCCESS STEP */}
          {step === 'success' && (
            <View style={s.centerSection}>
              <View style={[s.successCircle, { backgroundColor: (theme.success || '#66BB6A') + '20' }]}>
                <Feather name="check-circle" size={60} color={theme.success || '#66BB6A'} />
              </View>
              <Text style={[s.successTitle, { color: theme.success || '#66BB6A' }]}>Payment Successful!</Text>
              <Text style={[s.successSub, { color: theme.sub }]}>
                ${amount.toFixed(2)} paid via {method}
              </Text>
            </View>
          )}

          {/* Bottom padding so button is always reachable */}
          <View style={{ height: 100 }} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const s = StyleSheet.create({
  container: { 
    flex: 1, 
    // Background color intentionally left off here so Web ScrollView works
  },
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
  scroll: { 
    flex: 1, 
    // Background goes here instead so Web calculates scroll height properly
  },
  scrollContent: { 
    paddingHorizontal: 16, 
    paddingTop: 16,
    paddingBottom: 40, 
  },
  amountCard: {
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
    marginBottom: 20,
  },
  methodLabel: { fontSize: 14, marginTop: 10 },
  amountValue: { fontSize: 36, fontWeight: '800', fontFamily: 'serif', marginTop: 4 },
  formSection: { marginBottom: 20 },
  formTitle: { fontSize: 16, fontWeight: '700', fontFamily: 'serif', marginBottom: 16 },
  fieldGroup: { marginBottom: 14 },
  fieldLabel: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  textInput: { flex: 1, fontSize: 15, fontFamily: 'serif' },
  row: { flexDirection: 'row', gap: 12 },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    padding: 12,
    gap: 8,
    marginBottom: 14,
  },
  errorTxt: { fontSize: 13, fontWeight: '500', flex: 1 },
  secureNote: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    gap: 8,
    marginTop: 8,
  },
  secureTxt: { fontSize: 12, flex: 1 },
  qpayBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
  },
  qrPlaceholder: {
    width: 140,
    height: 140,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  qrTxt: { fontSize: 12, marginTop: 8 },
  qrId: { fontSize: 14, fontWeight: '700', marginTop: 4 },
  qpayHint: { fontSize: 13, textAlign: 'center', lineHeight: 18 },
  cashBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  cashTxt: { fontSize: 14, flex: 1, lineHeight: 20 },
  cashRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 8,
    borderTopWidth: 1,
  },
  cashLabel: { fontSize: 14 },
  cashVal: { fontSize: 15, fontWeight: '700' },
  payBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 16,
    gap: 10,
    marginTop: 10,
  },
  payBtnTxt: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  centerSection: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 80,
    paddingBottom: 40,
  },
  spinnerWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(187,134,252,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  processTxt: { fontSize: 20, fontWeight: '700', fontFamily: 'serif' },
  processSub: { fontSize: 14, marginTop: 8 },
  dots: { flexDirection: 'row', gap: 8, marginTop: 20 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  successCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  successTitle: { fontSize: 22, fontWeight: '800', fontFamily: 'serif' },
  successSub: { fontSize: 14, marginTop: 8 },
});