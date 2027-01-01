import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { couleurs } from '../theme';

type Props = {
  onInscription: () => void;
  onAllerConnexion: () => void;
};

// Services de la table service (covoiturage_entreprise.sql)
const services = [
  { id: 1, nom: 'Comptabilité' },
  { id: 2, nom: 'Production - Équipe matin' },
  { id: 3, nom: 'Production - Équipe après-midi' },
  { id: 4, nom: 'Entretien' },
  { id: 5, nom: 'Ressources Humaines' },
];

// Champs de la table employe : nom, prenom, date_naissance, email,
// mot_de_passe_hash, adresse_domicile, id_service
export default function Inscription({ onInscription, onAllerConnexion }: Props) {
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [dateNaissance, setDateNaissance] = useState('');
  const [email, setEmail] = useState('');
  const [adresse, setAdresse] = useState('');
  const [idService, setIdService] = useState<number | null>(null);
  const [motDePasse, setMotDePasse] = useState('');

  return (
    <KeyboardAvoidingView style={styles.conteneur} behavior="padding">
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <Text style={styles.titre}>Inscription</Text>

      <Text style={styles.label}>Nom</Text>
      <TextInput style={styles.champ} placeholder="Martin" value={nom} onChangeText={setNom} />

      <Text style={styles.label}>Prénom</Text>
      <TextInput style={styles.champ} placeholder="Lucas" value={prenom} onChangeText={setPrenom} />

      <Text style={styles.label}>Date de naissance</Text>
      <TextInput
        style={styles.champ}
        placeholder="AAAA-MM-JJ"
        value={dateNaissance}
        onChangeText={setDateNaissance}
      />

      <Text style={styles.label}>Email</Text>
      <TextInput
        style={styles.champ}
        placeholder="prenom.nom@exemple.fr"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />

      <Text style={styles.label}>Adresse du domicile</Text>
      <TextInput
        style={styles.champ}
        placeholder="12 rue des Vosges, 67000 Strasbourg"
        value={adresse}
        onChangeText={setAdresse}
      />

      <Text style={styles.label}>Service</Text>
      <View style={styles.services}>
        {services.map((s) => (
          <Pressable
            key={s.id}
            style={[styles.service, s.id === idService && styles.serviceActif]}
            onPress={() => setIdService(s.id)}
          >
            <Text style={[styles.serviceTexte, s.id === idService && styles.serviceTexteActif]}>
              {s.nom}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Mot de passe</Text>
      <TextInput
        style={styles.champ}
        placeholder="Choisissez un mot de passe"
        secureTextEntry
        value={motDePasse}
        onChangeText={setMotDePasse}
      />

      <Pressable style={styles.bouton} onPress={onInscription}>
        <Text style={styles.boutonTexte}>Créer mon compte</Text>
      </Pressable>

      <Pressable onPress={onAllerConnexion}>
        <Text style={styles.lien}>
          Déjà un compte ? <Text style={styles.lienBleu}>Se connecter</Text>
        </Text>
      </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  conteneur: { flex: 1 },
  page: { flexGrow: 1, padding: 24 },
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
  services: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  service: {
    borderWidth: 1,
    borderColor: couleurs.bordure,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  serviceActif: { backgroundColor: couleurs.orangeVif, borderColor: couleurs.orangeVif },
  serviceTexte: { color: couleurs.gris },
  serviceTexteActif: { color: '#fff', fontWeight: '700' },
  bouton: {
    backgroundColor: couleurs.orangeVif,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  boutonTexte: { color: '#fff', fontSize: 16, fontWeight: '700' },
  lien: { color: couleurs.texte, textAlign: 'center', marginTop: 20, marginBottom: 20 },
  lienBleu: { color: couleurs.bleu, fontWeight: '700' },
});
