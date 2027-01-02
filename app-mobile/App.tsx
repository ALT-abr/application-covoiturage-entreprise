

import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { couleurs } from './src/theme';
import { Employe } from './src/api';
import Connexion from './src/screens/Connexion';
import Inscription from './src/screens/Inscription';

const onglets = ['Accueil', 'Covoiturages', 'Salariés'];

export default function App() {
  const [ongletActif, setOngletActif] = useState('Accueil');
  // Écran affiché : 'connexion' | 'inscription' | 'app' (application principale)
  const [page, setPage] = useState('connexion');
  // Session utilisateur : token à passer aux futures requêtes API protégées + profil du salarié
  const [token, setToken] = useState<string | null>(null);
  const [employe, setEmploye] = useState<Employe | null>(null);

  // Appelé après une connexion ou une inscription réussie
  function ouvrirSession(nouveauToken: string, nouvelEmploye: Employe) {
    setToken(nouveauToken);
    setEmploye(nouvelEmploye);
    setPage('app');
  }

  // Vide la session et renvoie sur l'écran de connexion
  function seDeconnecter() {
    setToken(null);
    setEmploye(null);
    setPage('connexion');
  }

  // Tant que l'utilisateur n'est pas connecté, on affiche Connexion ou Inscription
  if (page !== 'app') {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.ecran}>
          <StatusBar style="dark" />
          {page === 'connexion' ? (
            <Connexion onConnexion={ouvrirSession} onAllerInscription={() => setPage('inscription')} />
          ) : (
            <Inscription onInscription={ouvrirSession} onAllerConnexion={() => setPage('connexion')} />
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
          <Pressable style={styles.deconnexion} onPress={seDeconnecter}>
            <Text style={styles.deconnexionTexte}>Déconnexion</Text>
          </Pressable>
        </View>

        {/* Contenu de la page : sur Accueil on affiche le profil et l'horaire du salarié connecté */}
        <View style={styles.contenu}>
          {ongletActif === 'Accueil' && employe ? (
            <>
              <Text style={styles.bonjour}>
                Bonjour {employe.prenom_employe} {employe.nom_employe}
              </Text>
              <Text style={styles.texte}>Service : {employe.nom_service}</Text>
              <Text style={styles.texte}>
                Horaire de début : {employe.heure_debut.slice(0, 5)}
              </Text>
            </>
          ) : (
            <Text style={styles.texte}>Page : {ongletActif}</Text>
          )}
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
  deconnexion: {
    marginLeft: 'auto',
  },
  deconnexionTexte: {
    color: couleurs.rouge,
    fontWeight: '600',
  },
  bonjour: {
    fontSize: 20,
    fontWeight: '700',
    color: couleurs.texte,
    marginBottom: 8,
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