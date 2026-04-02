// ShopsScreen.js
import React, { useContext, useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { AppContext } from '../context';
import Header from "../components/Header";
import { searchShops } from '../database';

export default function ShopsScreen({ navigation }) {
  const { theme, selectedShop, setSelectedShop, shops, dbReady } = useContext(AppContext);
  const [query, setQuery] = useState("");
  const [filtered, setFiltered] = useState(shops);

  useEffect(() => {
    if (query.trim() === '') {
      setFiltered(shops);
    } else {
      searchShops(query).then(setFiltered).catch(() => setFiltered(shops));
    }
  }, [query, shops]);

  const pick = (shop) => {
    setSelectedShop(shop);
    navigation.navigate("Menu");
  };

  if (!dbReady) return null;

  return (
    <SafeAreaView style={[s.wrap, { backgroundColor: theme.bg }]}>
      <Header title="Coffee Shops" />

      <View style={[s.searchBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Feather name="search" size={16} color={theme.sub} />
        <TextInput
          style={[s.input, { color: theme.text }]}
          placeholder="Search by name, area, style..."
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

      {selectedShop && (
        <View style={[s.badge, { backgroundColor: theme.surface, borderColor: theme.accent }]}>
          <Feather name="check-circle" size={14} color={theme.accent} />
          <Text style={[s.badgeTxt, { color: theme.accent }]} numberOfLines={1}>
            Ordering from: {selectedShop.name}
          </Text>
          <TouchableOpacity onPress={() => setSelectedShop(null)}>
            <Feather name="x" size={14} color={theme.sub} />
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={s.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const active = selectedShop && selectedShop.id === item.id;
          return (
            <TouchableOpacity
              style={[
                s.card,
                {
                  borderColor: active ? theme.accent : theme.border,
                  borderWidth: active ? 2 : 1,
                },
              ]}
              onPress={() => pick(item)}
              activeOpacity={0.85}
            >
              <Image source={{ uri: item.img }} style={s.img} />
              <View style={s.overlay} />
              {active && (
                <View style={[s.activePill, { backgroundColor: theme.accent }]}>
                  <Feather name="check" size={12} color="#FFF" />
                  <Text style={s.activeTxt}>Selected</Text>
                </View>
              )}
              <View style={s.info}>
                <View style={s.row}>
                  <Text style={s.name}>{item.name}</Text>
                  <View style={s.ratingBox}>
                    <Feather name="star" size={12} color="#F5C842" />
                    <Text style={s.rating}>{item.rating}</Text>
                  </View>
                </View>
                <Text style={s.tag}>{item.tag}</Text>
                <View style={s.meta}>
                  <Feather name="map-pin" size={12} color="rgba(255,255,255,0.7)" />
                  <Text style={s.metaTxt}>{item.area}</Text>
                  <Feather name="clock" size={12} color="rgba(255,255,255,0.7)" style={{ marginLeft: 10 }} />
                  <Text style={s.metaTxt}>{item.mins} min</Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 6,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  input: { flex: 1, fontSize: 14, fontFamily: "serif", marginLeft: 10 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  badgeTxt: { flex: 1, fontSize: 13, fontWeight: "600", marginLeft: 8 },
  list: { padding: 16, paddingBottom: 24 },
  card: { borderRadius: 18, overflow: "hidden", height: 180, marginBottom: 14 },
  img: { width: "100%", height: "100%", position: "absolute" },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.42)" },
  activePill: {
    position: "absolute",
    top: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  activeTxt: { color: "#FFF", fontSize: 12, fontWeight: "700", marginLeft: 4 },
  info: { position: "absolute", bottom: 0, left: 0, right: 0, padding: 14 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  name: { color: "#FFF", fontSize: 20, fontWeight: "800", fontFamily: "serif" },
  ratingBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.45)",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 1,
  },
  rating: { color: "#FFF", fontSize: 13, fontWeight: "700", marginLeft: 4 },
  tag: { color: "rgba(255,255,255,0.75)", fontSize: 12, marginTop: 2, fontStyle: "italic" },
  meta: { flexDirection: "row", alignItems: "center", marginTop: 6 },
  metaTxt: { color: "rgba(255,255,255,0.75)", fontSize: 12, marginLeft: 6 },
});