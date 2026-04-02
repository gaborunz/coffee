// MenuScreen.js
import React, { useContext, useState, useEffect } from "react";
import { View, FlatList, Text, TouchableOpacity, TextInput, StyleSheet, SafeAreaView } from "react-native";
import { Feather } from "@expo/vector-icons";
import { AppContext } from '../context';
import Header from "../components/Header";
import CoffeeCard from "../components/CoffeeCard";
import * as Db from '../database';

const CATEGORIES = ["All", "Espresso", "Latte", "Cold Brew", "Tea"];

export default function MenuScreen({ navigation }) {
  const { theme, selectedShop, dbReady } = useContext(AppContext);
  const [cat, setCat] = useState("All");
  const [query, setQuery] = useState("");
  const [items, setItems] = useState([]);

  const loadItems = async () => {
    if (!dbReady) return;
    try {
      let data;
      if (query.trim() !== '') {
        data = await Db.searchMenuItems(query, selectedShop?.id);
      } else {
        data = await Db.getMenuItemsByCategory(selectedShop?.id, cat);
      }
      setItems(data || []);
    } catch (err) {
      console.error('Load menu error:', err);
      setItems([]);
    }
  };

  useEffect(() => { loadItems(); }, [cat, selectedShop, dbReady]);

  useEffect(() => {
    const timer = setTimeout(() => { if(dbReady) loadItems(); }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  if (!dbReady) return null;

  return (
    <SafeAreaView style={[s.wrap, { backgroundColor: theme.bg }]}>
      <Header title={selectedShop ? selectedShop.name : "All Menu"} />
      
      {selectedShop ? (
        <View style={[s.shopBar, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Feather name="map-pin" size={13} color={theme.accent} />
          <Text style={[s.shopBarTxt, { color: theme.sub }]} numberOfLines={1}>{selectedShop.area} · {selectedShop.tag}</Text>
          <TouchableOpacity onPress={() => navigation.navigate("Shops")}>
            <Text style={[s.changeBtn, { color: theme.accent }]}>Change</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity 
          style={[s.shopBar, { backgroundColor: theme.surface, borderColor: theme.border }]} 
          onPress={() => navigation.navigate("Shops")}
        >
          <Feather name="map-pin" size={13} color={theme.accent} />
          <Text style={[s.shopBarTxt, { color: theme.sub }]}>Showing all shops</Text>
          <Text style={[s.changeBtn, { color: theme.accent }]}>Pick a shop</Text>
        </TouchableOpacity>
      )}
      
      <View style={[s.searchBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Feather name="search" size={15} color={theme.sub} />
        <TextInput 
          style={[s.input, { color: theme.text }]} 
          placeholder="Search drinks..." 
          placeholderTextColor={theme.sub} 
          value={query} 
          onChangeText={setQuery} 
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery("")}>
            <Feather name="x" size={15} color={theme.sub} />
          </TouchableOpacity>
        )}
      </View>
      
      <FlatList 
        horizontal 
        data={CATEGORIES} 
        keyExtractor={(c) => c} 
        showsHorizontalScrollIndicator={false} 
        contentContainerStyle={s.cats} 
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={[s.chip, { 
              backgroundColor: item === cat ? theme.accent : theme.surface, 
              borderColor: item === cat ? theme.accent : theme.border 
            }]} 
            onPress={() => setCat(item)}
          >
            <Text style={{ 
              color: item === cat ? "#FFF" : theme.sub, 
              fontWeight: "600", 
              fontSize: 13 
            }}>{item}</Text>
          </TouchableOpacity>
        )} 
      />
      
      <Text style={[s.count, { color: theme.sub }]}>{items.length} drink{items.length !== 1 ? 's' : ''}</Text>
      
      {items.length === 0 ? (
        <View style={s.empty}>
          <Feather name="coffee" size={40} color={theme.sub} />
          <Text style={[s.emptyTxt, { color: theme.sub }]}>No drinks found</Text>
        </View>
      ) : (
        <FlatList 
          data={items} 
          keyExtractor={(i) => String(i.id)} 
          numColumns={2} 
          columnWrapperStyle={s.cols} 
          contentContainerStyle={s.list} 
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={s.col}>
              <CoffeeCard item={item} />
            </View>
          )} 
        />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1 },
  shopBar: { 
    flexDirection: "row", 
    alignItems: "center", 
    marginHorizontal: 16, 
    marginTop: 12, 
    borderRadius: 12, 
    borderWidth: 1, 
    paddingHorizontal: 14, 
    paddingVertical: 9 
  },
  shopBarTxt: { flex: 1, fontSize: 13, marginLeft: 8 }, 
  changeBtn: { fontSize: 13, fontWeight: "700" },
  searchBox: { 
    flexDirection: "row", 
    alignItems: "center", 
    marginHorizontal: 16, 
    marginTop: 10, 
    borderRadius: 14, 
    borderWidth: 1, 
    paddingHorizontal: 14, 
    paddingVertical: 10 
  },
  input: { flex: 1, fontSize: 14, fontFamily: "serif", marginLeft: 10 },
  cats: { paddingHorizontal: 16, paddingVertical: 12 }, 
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, marginRight: 8 },
  count: { fontSize: 12, marginLeft: 18, marginBottom: 6 },
  empty: { flex: 1, justifyContent: "center", alignItems: "center" }, 
  emptyTxt: { fontSize: 15, fontFamily: "serif", marginTop: 10 },
  list: { padding: 12, paddingBottom: 24 }, 
  cols: { marginBottom: 10 }, 
  col: { flex: 1, paddingHorizontal: 5, maxWidth: '50%' },
});