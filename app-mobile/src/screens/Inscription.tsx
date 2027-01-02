import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { appelApi, Employe } from '../api';
import { couleurs } from '../theme';

// Fonctions reçues depuis App.tsx pour ouvrir la session après inscription ou revenir à Connexion
type Props = {
  onInscription: (token: string, employe: Employe) => void;
  onAllerConnexion: () => void;
};

// Liste des services présents dans la table `service` (covoiturage_entreprise.sql)
const services = [
  { id: 1, nom: 'Comptabilité' },
  { id: 2, nom: 'Production - Équipe matin' },
  { id: 3, nom: 'Production - Équipe après-midi' },
  { id: 4, nom: 'Entretien' },
  { id: 5, nom: 'Ressources Humaines' },
];

/**
 * Écran d'inscription : remplit les champs de la table `employe`
 * (nom, prénom, date_naissance, email, adresse_domicile, id_service, mot_de_passe).
 */
export default function Inscription({ onInscription, onAllerConnexion }: Props) {
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [dateNaissance, setDateNaissance] = useState<Date | null>(null);
  const [afficherDate, setAfficherDate] = useState(false); // Ouvre/ferme le calendrier natif
  const [email, setEmail] = useState('');
  const [adresse, setAdresse] = useState('');
  const [idService, setIdService] = useState<number | null>(null);
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);

  async function sinscrire() {
    setErreur('');

    // --- Validation côté client avant envoi à l'API ---
    if (!nom.trim() || !prenom.trim() || !email.trim() || !idService || !motDePasse) {
      setErreur('Veuillez remplir les champs obligatoires et choisir un service.');
      return;
    }

    if (!email.includes('@')) {
      setErreur('Adresse email invalide.');
      return;
    }

    if (motDePasse.length < 6) {
      setErreur('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }

    // Conversion de l'objet Date au format attendu par MySQL : AAAA-MM-JJ
    const dateSql = dateNaissance
      ? `${dateNaissance.getFullYear()}-${String(dateNaissance.getMonth() + 1).padStart(2, '0')}-${String(dateNaissance.getDate()).padStart(2, '0')}`
      : '';

    // Envoi des données à web-test/Controllers/API/inscription.php
    setChargement(true);
    const resultat = await appelApi('inscription.php', {
      nom: nom.trim(),
      prenom: prenom.trim(),
      date_naissance: dateSql,
      email: email.trim(),
      adresse_domicile: adresse.trim(),
      id_service: idService,
      mot_de_passe: motDePasse,
    });
    setChargement(false);

    if (!resultat.ok) {
      setErreur(resultat.data.message || 'Erreur lors de la création du compte.');
      return;
    }

    // Compte créé : on connecte directement le salarié avec le token reçu
    onInscription(resultat.data.token, resultat.data.employe);
  }

  return (
    // KeyboardAvoidingView + ScrollView permettent de scroller le formulaire quand le clavier est ouvert
    <KeyboardAvoidingView style={styles.conteneur} behavior="padding">
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        <Text style={styles.titre}>Inscription</Text>

        <Text style={styles.label}>Nom *</Text>
        <TextInput style={styles.champ} placeholder="Martin" value={nom} onChangeText={setNom} />

        <Text style={styles.label}>Prénom *</Text>
        <TextInput style={styles.champ} placeholder="Lucas" value={prenom} onChangeText={setPrenom} />

        {/* Sélecteur de date natif : garantit une vraie date (impossible de saisir une date invalide) */}
        <Text style={styles.label}>Date de naissance</Text>
        <Pressable style={styles.champ} onPress={() => setAfficherDate(true)}>
          <Text style={dateNaissance ? styles.champTexte : styles.champPlaceholder}>
            {dateNaissance ? dateNaissance.toLocaleDateString('fr-FR') : 'Choisir une date'}
          </Text>
        </Pressable>
        {afficherDate && (
          <DateTimePicker
            value={dateNaissance ?? new Date(2000, 0, 1)}
            mode="date"
            maximumDate={new Date()} // Empêche de choisir une date dans le futur
            onValueChange={(_, d) => {
              setAfficherDate(false);
              setDateNaissance(d);
            }}
            onDismiss={() => setAfficherDate(false)}
          />
        )}

        <Text style={styles.label}>Email *</Text>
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

        {/* Choix du service (détermine les horaires de travail du salarié) */}
        <Text style={styles.label}>Service *</Text>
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

        <Text style={styles.label}>Mot de passe * (6 caractères min.)</Text>
        <TextInput
          style={styles.champ}
          placeholder="Choisissez un mot de passe"
          secureTextEntry
          value={motDePasse}
          onChangeText={setMotDePasse}
        />

        {/* Affiche les messages d'erreur */}
        {erreur !== '' && <Text style={styles.erreur}>{erreur}</Text>}

        <Pressable style={styles.bouton} onPress={sinscrire} disabled={chargement}>
          <Text style={styles.boutonTexte}>
            {chargement ? 'Création...' : 'Créer mon compte'}
          </Text>
        </Pressable>

        {/* Lien pour revenir à la page de connexion */}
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
  champTexte: { fontSize: 16, color: couleurs.texte },
  champPlaceholder: { fontSize: 16, color: couleurs.gris },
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
  erreur: { color: couleurs.rouge, marginBottom: 12, textAlign: 'center' },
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
