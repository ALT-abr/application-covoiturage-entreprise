

import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { couleurs } from './src/theme';
import Connexion from './src/screens/Connexion';
import Inscription from './src/screens/Inscription';

const onglets = ['Accueil', 'Covoiturages', 'Salariés'];

export default function App() {
  const [ongletActif, setOngletActif] = useState('Accueil');
  // 'connexion' | 'inscription' | 'app'
  const [page, setPage] = useState('connexion');

  if (page !== 'app') {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.ecran}>
          <StatusBar style="dark" />
          {page === 'connexion' ? (
            <Connexion onConnexion={() => setPage('app')} onAllerInscription={() => setPage('inscription')} />
          ) : (
            <Inscription onInscription={() => setPage('app')} onAllerConnexion={() => setPage('connexion')} />
          )}
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.ecran}>
        <StatusBar style="dark" />

        {/* Titre */}
        <View style={styles.entete}>
          <View style={styles.point} />
          <Text style={styles.titre}>Covoiturage</Text>
        </View>

        {/* Contenu de la page */}
        <View style={styles.contenu}>
          <Text style={styles.texte}>Page : {ongletActif}</Text>
        </View>

        {/* Menu de navigation */}
        <View style={styles.menu}>
          {onglets.map((onglet) => (
            <Pressable key={onglet} style={styles.bouton} onPress={() => setOngletActif(onglet)}>
              <Text style={[styles.libelle, onglet === ongletActif && styles.libelleActif]}>
                {onglet}
              </Text>
            </Pressable>
          ))}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  ecran: { 
    flex: 1, 
    backgroundColor: couleurs.fond 
  },
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 16,
    borderBottomWidth: 1,
    borderColor: couleurs.bordure,
  },
  point: { 
    width: 12, 
    height: 12, 
    borderRadius: 6, 
    backgroundColor: couleurs.orangeVif 
  },
  titre: { 
    fontSize: 24, 
    fontWeight: '700', 
    color: couleurs.texte 
  },
  contenu: { 
    flex: 1, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  texte: { 
    color: couleurs.gris, 
    fontSize: 16 
  },
  menu: { 
    flexDirection: 'row', 
    borderTopWidth: 1, 
    borderColor: couleurs.bordure 
  },
  bouton: { 
    flex: 1, 
    alignItems: 'center', 
    paddingVertical: 14 
  },
  libelle: { 
    color: couleurs.gris, 
    fontSize: 14 
  },
  libelleActif: { 
    color: couleurs.orangeVif, 
    fontWeight: '700' 
  },
});