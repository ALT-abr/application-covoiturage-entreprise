import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { couleurs } from '../theme';

type Props = {
  onConnexion: () => void;
  onAllerInscription: () => void;
};

// Champs de la table employe : email + mot_de_passe_hash
export default function Connexion({ onConnexion, onAllerInscription }: Props) {
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');

  return (
    <KeyboardAvoidingView style={styles.conteneur} behavior="padding">
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        <Text style={styles.titre}>Connexion</Text>

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.champ}
          placeholder="prenom.nom@exemple.fr"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>Mot de passe</Text>
        <TextInput
          style={styles.champ}
          placeholder="Votre mot de passe"
          secureTextEntry
          value={motDePasse}
          onChangeText={setMotDePasse}
        />

        <Pressable style={styles.bouton} onPress={onConnexion}>
          <Text style={styles.boutonTexte}>Se connecter</Text>
        </Pressable>

        <Pressable onPress={onAllerInscription}>
          <Text style={styles.lien}>
            Pas de compte ? <Text style={styles.lienOrange}>S'inscrire</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  conteneur: { flex: 1 },
  page: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  titre: { fontSize: 28, fontWeight: '700', color: couleurs.texte, marginBottom: 24, textAlign: 'center' },
  label: { color: couleurs.texte, marginBottom: 6 },
  champ: {
    borderWidth: 1,
    borderColor: couleurs.bordure,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  bouton: {
    backgroundColor: couleurs.bleu,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  boutonTexte: { color: '#fff', fontSize: 16, fontWeight: '700' },
  lien: { color: couleurs.texte, textAlign: 'center', marginTop: 20 },
  lienOrange: { color: couleurs.orangeVif, fontWeight: '700' },
});
