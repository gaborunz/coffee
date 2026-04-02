// RegisterScreen.js
import React, { useContext, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, SafeAreaView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppContext } from '../context';

export default function RegisterScreen({ navigation }) {
  const { theme, register } = useContext(AppContext);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    if (!name || !email || !password) return setError('Please fill in all fields');
    if (password.length < 4) return setError('Password must be at least 4 characters');
    if (password !== confirm) return setError('Passwords do not match');
    
    setLoading(true); setError('');
    try {
      await register(name, email.trim().toLowerCase(), password);
    } catch (e) {
      setError(e.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[s.wrap, { backgroundColor: theme.bg }]}>
      <KeyboardAvoidingView 
        style={s.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bounces={false}
        >
          <View style={s.container}>
            <Feather name="user-plus" size={50} color={theme.accent} style={{ marginBottom: 20 }} />
            <Text style={[s.title, { color: theme.text }]}>Create Account</Text>

            {error ? <Text style={[s.error, { color: theme.error || '#EF5350' }]}>{error}</Text> : null}

            <View style={[s.inputBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Feather name="user" size={18} color={theme.sub} />
              <TextInput 
                style={[s.input, { color: theme.text }]} 
                placeholder="Full Name" 
                placeholderTextColor={theme.sub} 
                value={name} 
                onChangeText={setName} 
              />
            </View>

            <View style={[s.inputBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Feather name="mail" size={18} color={theme.sub} />
              <TextInput 
                style={[s.input, { color: theme.text }]} 
                placeholder="Email" 
                placeholderTextColor={theme.sub} 
                value={email} 
                onChangeText={setEmail} 
                keyboardType="email-address" 
                autoCapitalize="none" 
              />
            </View>

            <View style={[s.inputBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Feather name="lock" size={18} color={theme.sub} />
              <TextInput 
                style={[s.input, { color: theme.text }]} 
                placeholder="Password" 
                placeholderTextColor={theme.sub} 
                value={password} 
                onChangeText={setPassword} 
                secureTextEntry 
              />
            </View>

            <View style={[s.inputBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Feather name="lock" size={18} color={theme.sub} />
              <TextInput 
                style={[s.input, { color: theme.text }]} 
                placeholder="Confirm Password" 
                placeholderTextColor={theme.sub} 
                value={confirm} 
                onChangeText={setConfirm} 
                secureTextEntry 
              />
            </View>

            <TouchableOpacity 
              style={[s.btn, { backgroundColor: theme.accent, opacity: loading ? 0.6 : 1 }]} 
              onPress={handleRegister} 
              disabled={loading}
            >
              <Text style={s.btnTxt}>{loading ? 'Creating...' : 'Register'}</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('Login')} style={s.linkBtn}>
              <Text style={[s.linkTxt, { color: theme.accent }]}>Already have an account? <Text style={{ fontWeight: '700' }}>Sign In</Text></Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1 },
  keyboard: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 32, paddingVertical: 40 },
  container: { width: '100%', maxWidth: 400, alignSelf: 'center' },
  title: { fontSize: 28, fontWeight: '800', fontFamily: 'serif', textAlign: 'center' },
  error: { fontSize: 13, textAlign: 'center', marginBottom: 16, fontWeight: '600' },
  inputBox: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, marginBottom: 16, gap: 12 },
  input: { flex: 1, fontSize: 15, fontFamily: 'serif' },
  btn: { paddingVertical: 16, borderRadius: 14, alignItems: 'center', marginTop: 8 },
  btnTxt: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  linkBtn: { marginTop: 24, alignItems: 'center' },
  linkTxt: { fontSize: 14 },
});