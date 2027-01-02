import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { appelApi, Employe } from '../api';
import { couleurs } from '../theme';

// Fonctions reçues depuis App.tsx pour ouvrir la session ou basculer vers l'inscription
type Props = {
  onConnexion: (token: string, employe: Employe) => void;
  onAllerInscription: () => void;
};

/**
 * Écran de connexion (champs de la table `employe` : email + mot de passe).
 * Appelle POST connexion.php et transmet le token + le salarié connecté à App.tsx.
 */
export default function Connexion({ onConnexion, onAllerInscription }: Props) {
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);

  async function seConnecter() {
    setErreur('');

    // Vérification rapide avant d'appeler le serveur
    if (!email.trim() || !motDePasse) {
      setErreur('Veuillez saisir votre email et votre mot de passe.');
      return;
    }

    // Appel à l'API PHP (web-test/Controllers/API/connexion.php)
    setChargement(true);
    const resultat = await appelApi('connexion.php', {
      email: email.trim(),
      mot_de_passe: motDePasse,
    });
    setChargement(false);

    if (!resultat.ok) {
      setErreur(resultat.data.message || 'Erreur lors de la connexion.');
      return;
    }

    // Connexion réussie : on renvoie le token et les infos du salarié à App.tsx
    onConnexion(resultat.data.token, resultat.data.employe);
  }

  return (
    // KeyboardAvoidingView + ScrollView évitent que le clavier du téléphone cache les champs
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

        {/* Affiche le message d'erreur (validation locale ou réponse de l'API) */}
        {erreur !== '' && <Text style={styles.erreur}>{erreur}</Text>}

        <Pressable style={styles.bouton} onPress={seConnecter} disabled={chargement}>
          <Text style={styles.boutonTexte}>{chargement ? 'Connexion...' : 'Se connecter'}</Text>
        </Pressable>

        {/* Lien pour passer sur la page d'inscription */}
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
  erreur: { color: couleurs.rouge, marginBottom: 12, textAlign: 'center' },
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
