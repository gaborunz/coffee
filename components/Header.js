// Header.js
import React, { useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, StatusBar, SafeAreaView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppContext } from '../context';

export default function Header({ title, showBack, onBack }) {
  const { theme, isDark } = useContext(AppContext);

  return (
    <SafeAreaView style={{ backgroundColor: theme.bg }}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.bg} />
      <View style={[s.wrap, { backgroundColor: theme.bg, borderBottomColor: theme.border }]}>
        <Text style={[s.logo, { color: theme.accent }]}>☕</Text>
        {showBack ? (
          <TouchableOpacity onPress={onBack} style={s.backBtn}>
            <Feather name="arrow-left" size={20} color={theme.text} />
          </TouchableOpacity>
        ) : null}
        <Text style={[s.title, { color: theme.text }]} numberOfLines={1}>{title}</Text>
        <TouchableOpacity onPress={() => {}} style={s.themeBtn}>
          {/* Empty spacer for alignment */}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  wrap: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 16, 
    paddingTop: 12, 
    paddingBottom: 12, 
    borderBottomWidth: 1 
  },
  logo: { fontSize: 20, marginRight: 8 },
  backBtn: { marginRight: 8 },
  title: { 
    flex: 1, 
    fontSize: 18, 
    fontWeight: '700', 
    fontFamily: 'serif', 
    letterSpacing: 0.3 
  },
  themeBtn: { width: 28, padding: 4 },
});