import { Platform } from 'react-native';

/**
 * Configuration de la connexion entre l'app mobile et l'API PHP (XAMPP).
 * - Sur navigateur web : "localhost" fonctionne directement.
 * - Sur téléphone (Expo Go) : mettre l'adresse IPv4 Wi-Fi du PC (commande "ipconfig").
 *   Si un autre membre du groupe teste sur son PC ou change de Wi-Fi, il suffit de modifier cette IP.
 */
const HOTE = Platform.OS === 'web' ? 'localhost' : '172.20.10.2';

export const API_URL = `http://${HOTE}/app-covoiturage/application-covoiturage-entreprise/web-test/Controllers/API`;

// Structure d'un salarié renvoyé par l'API PHP (jointure employe + service)
export type Employe = {
  id_employe: number;
  nom_employe: string;
  prenom_employe: string;
  date_naissance: string | null;
  email: string;
  adresse_domicile: string | null;
  id_service: number;
  nom_service: string;
  heure_debut: string;
};

/**
 * Fonction générique pour appeler n'importe quel fichier PHP de l'API.
 * - endpoint : nom du fichier (ex: 'connexion.php', 'profil.php')
 * - corps : objet à envoyer en JSON -> fait un POST (si absent -> fait un GET)
 * - token : token Bearer optionnel pour les routes protégées
 */
export async function appelApi(endpoint: string, corps?: object, token?: string) {
  try {
    const entetes: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) {
      entetes.Authorization = `Bearer ${token}`;
    }

    const reponse = await fetch(`${API_URL}/${endpoint}`, {
      method: corps ? 'POST' : 'GET',
      headers: entetes,
      body: corps ? JSON.stringify(corps) : undefined,
    });

    // On lit d'abord en texte pour afficher une erreur claire si PHP renvoie du HTML au lieu de JSON
    const texte = await reponse.text();
    try {
      const data = JSON.parse(texte);
      return { ok: reponse.ok && data.success === true, data };
    } catch {
      const extrait = texte.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140);
      return {
        ok: false,
        data: { message: `Réponse serveur invalide (HTTP ${reponse.status}) : ${extrait}` },
      };
    }
  } catch {
    // Erreur réseau : Apache éteint, mauvaise IP dans HOTE, pare-feu ou Wi-Fi différent
    return {
      ok: false,
      data: { message: `Impossible de joindre le serveur (${HOTE}). Vérifiez XAMPP et le Wi-Fi.` },
    };
  }
}
