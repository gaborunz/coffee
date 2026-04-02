// OrderTrackingScreen.js
import React, { useContext, useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, ScrollView, SafeAreaView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppContext } from '../context';

const STEPS = [
  { label: 'Order Placed', icon: 'check-circle', time: 0 },
  { label: 'Preparing', icon: 'coffee', time: 3 },
  { label: 'On the Way', icon: 'truck', time: 8 },
  { label: 'Delivered', icon: 'map-pin', time: 15 },
];

export default function OrderTrackingScreen({ navigation, route }) {
  const { theme } = useContext(AppContext);
  const { deliveryMinutes, shopName, address, orderId, paymentMethod, placedAt } = route.params || {};

  const totalSeconds = (deliveryMinutes || 15) * 60;
  
  const [secondsLeft, setSecondsLeft] = useState(() => {
    if (placedAt) {
      const elapsed = Math.floor((Date.now() - placedAt) / 1000);
      return Math.max(0, totalSeconds - elapsed);
    }
    return totalSeconds;
  });
  
  const [currentStep, setCurrentStep] = useState(0);
  const [delivered, setDelivered] = useState(false);
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (delivered) return;
    const interval = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) { clearInterval(interval); setDelivered(true); setCurrentStep(STEPS.length - 1); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [delivered]);

  useEffect(() => {
    if (delivered) return;
    const elapsed = totalSeconds - secondsLeft;
    const minutesElapsed = elapsed / 60;
    let step = 0;
    for (let i = STEPS.length - 1; i >= 0; i--) { if (minutesElapsed >= STEPS[i].time) { step = i; break; } }
    setCurrentStep(step);
  }, [secondsLeft, delivered]);

  useEffect(() => {
    const progress = delivered ? 1 : (totalSeconds - secondsLeft) / totalSeconds;
    Animated.timing(progressAnim, { toValue: progress, duration: 500, useNativeDriver: false }).start();
  }, [secondsLeft, delivered]);

  const formatTime = (s) => { const m = Math.floor(s / 60); const sec = s % 60; return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`; };
  const progressWidth = progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  const getPayIcon = () => { switch (paymentMethod) { case 'Cash': return 'dollar-sign'; case 'Card': return 'credit-card'; case 'QPay': return 'smartphone'; default: return 'credit-card'; } };

  return (
    <SafeAreaView style={[s.wrap, { backgroundColor: theme.bg }]}>
      <View style={[s.header, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => navigation.navigate('MainTabs', { screen: 'Profile' })} style={s.closeBtn}>
          <Feather name="x" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={[s.headerTitle, { color: theme.text }]}>Order Tracking</Text>
        <Text style={[s.orderId, { color: theme.sub }]}>#{orderId || '001'}</Text>
      </View>

      <ScrollView 
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View style={s.timerSection}>
          <View style={[s.timerCircle, { borderColor: theme.border }]}>
            <View style={[s.timerInner, { backgroundColor: theme.card }]}>
              {delivered ? (
                <>
                  <Feather name="check-circle" size={40} color={theme.success || '#66BB6A'} />
                  <Text style={[s.timerDone, { color: theme.success || '#66BB6A' }]}>Delivered!</Text>
                </>
              ) : (
                <>
                  <Text style={[s.timerTime, { color: theme.accent }]}>{formatTime(secondsLeft)}</Text>
                  <Text style={[s.timerLabel, { color: theme.sub }]}>est. remaining</Text>
                </>
              )}
            </View>
          </View>
        </View>

        <View style={[s.progressBarBg, { backgroundColor: theme.surface }]}>
          <Animated.View style={[s.progressBarFill, { backgroundColor: theme.accent, width: progressWidth }]} />
        </View>

        <View style={s.stepsContainer}>
          {STEPS.map((step, i) => {
            const isDone = i < currentStep || delivered;
            const isActive = i === currentStep && !delivered;
            return (
              <View key={step.label} style={s.stepRow}>
                <View style={s.stepLeft}>
                  <View style={[s.stepDot, { backgroundColor: isDone ? (theme.success || '#66BB6A') : isActive ? theme.accent : theme.border }]}>
                    <Feather name={isDone ? 'check' : step.icon} size={isDone ? 12 : 14} color={isDone || isActive ? '#FFF' : theme.sub} />
                  </View>
                  {i < STEPS.length - 1 && <View style={[s.stepLine, { backgroundColor: isDone ? (theme.success || '#66BB6A') : theme.border }]} />}
                </View>
                <View style={s.stepRight}>
                  <Text style={[s.stepLabel, { color: isDone ? (theme.success || '#66BB6A') : isActive ? theme.text : theme.sub, fontWeight: isActive ? '700' : '500' }]}>{step.label}</Text>
                  {isActive && !delivered && (
                    <View style={s.pulsingRow}>
                      <View style={[s.pulseDot, { backgroundColor: theme.accent }]} />
                      <Text style={[s.pulseTxt, { color: theme.accent }]}>In progress...</Text>
                    </View>
                  )}
                  {isDone && <Text style={[s.doneTime, { color: theme.sub }]}>~{step.time} min</Text>}
                </View>
              </View>
            );
          })}
        </View>

        <View style={[s.infoCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={s.infoRow}>
            <Feather name="store" size={16} color={theme.sub} />
            <Text style={[s.infoLabel, { color: theme.sub }]}>From</Text>
            <Text style={[s.infoVal, { color: theme.text }]}>{shopName || 'Coffee Shop'}</Text>
          </View>
          <View style={[s.infoDivider, { backgroundColor: theme.border }]} />
          <View style={s.infoRow}>
            <Feather name="map-pin" size={16} color={theme.sub} />
            <Text style={[s.infoLabel, { color: theme.sub }]}>To</Text>
            <Text style={[s.infoVal, { color: theme.text, flex: 1 }]} numberOfLines={2}>{address || 'Home'}</Text>
          </View>
          <View style={[s.infoDivider, { backgroundColor: theme.border }]} />
          <View style={s.infoRow}>
            <Feather name={getPayIcon()} size={16} color={theme.sub} />
            <Text style={[s.infoLabel, { color: theme.sub }]}>Paid</Text>
            <Text style={[s.infoVal, { color: theme.text }]}>{paymentMethod || 'Cash'}</Text>
          </View>
        </View>

        <View style={s.bottomBtnContainer}>
          {delivered ? (
            <TouchableOpacity 
              style={[s.btn, { backgroundColor: theme.accent }]} 
              onPress={() => navigation.navigate('MainTabs', { screen: 'Menu' })} 
              activeOpacity={0.8}
            >
              <Feather name="coffee" size={18} color="#FFF" />
              <Text style={s.btnTxt}>Order Again</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity 
              style={[s.btn, { backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1.5 }]} 
              onPress={() => navigation.navigate('MainTabs', { screen: 'Menu' })} 
              activeOpacity={0.8}
            >
              <Feather name="arrow-left" size={18} color={theme.text} />
              <Text style={[s.btnTxt, { color: theme.text }]}>Back to Menu</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 40 },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 16, 
    paddingTop: 50, 
    paddingBottom: 14, 
    borderBottomWidth: 1 
  },
  closeBtn: { padding: 8 }, 
  headerTitle: { fontSize: 18, fontWeight: '700', fontFamily: 'serif' }, 
  orderId: { fontSize: 13 },
  timerSection: { alignItems: 'center', paddingVertical: 30 },
  timerCircle: { width: 160, height: 160, borderRadius: 80, borderWidth: 3, justifyContent: 'center', alignItems: 'center' },
  timerInner: { width: 144, height: 144, borderRadius: 72, justifyContent: 'center', alignItems: 'center' },
  timerTime: { fontSize: 36, fontWeight: '800', fontFamily: 'serif' }, 
  timerLabel: { fontSize: 13, marginTop: 4 },
  timerDone: { fontSize: 18, fontWeight: '800', fontFamily: 'serif', marginTop: 4 },
  progressBarBg: { height: 6, marginHorizontal: 16, borderRadius: 3, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 3 },
  stepsContainer: { paddingHorizontal: 24, paddingVertical: 24 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', minHeight: 60 },
  stepLeft: { alignItems: 'center', width: 32, marginRight: 14 },
  stepDot: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', zIndex: 1 },
  stepLine: { width: 2, flex: 1, minHeight: 30 },
  stepRight: { flex: 1, paddingTop: 4, paddingBottom: 10 },
  stepLabel: { fontSize: 15 },
  pulsingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 6 },
  pulseDot: { width: 8, height: 8, borderRadius: 4 }, 
  pulseTxt: { fontSize: 12, fontWeight: '600' },
  doneTime: { fontSize: 12, marginTop: 4 },
  infoCard: { marginHorizontal: 16, borderRadius: 16, borderWidth: 1, padding: 16 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 },
  infoLabel: { fontSize: 13, width: 36 }, 
  infoVal: { fontSize: 14, fontWeight: '600', flex: 1 },
  infoDivider: { height: 1, marginVertical: 8 },
  bottomBtnContainer: { paddingHorizontal: 16, paddingTop: 24, paddingBottom: 16 },
  btn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    paddingVertical: 16, 
    borderRadius: 16, 
    gap: 8 
  },
  btnTxt: { fontSize: 16, fontWeight: '800', color: '#FFF' },
});