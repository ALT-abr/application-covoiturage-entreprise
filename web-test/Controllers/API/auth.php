<?php
/**
 * Outils communs pour tous les fichiers de l'API (web-test/Controllers/API/).
 * - Configure les réponses JSON et le CORS (pour autoriser les appels depuis l'app mobile / web).
 * - Gère la création et la vérification des tokens d'authentification (Bearer).
 */

// Réponse toujours en JSON UTF-8 + autorisations CORS pour le mobile et le navigateur
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');

// Répond immédiatement aux requêtes de vérification CORS envoyées par le navigateur
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// Clé secrète qui sert à signer les tokens (empêche un utilisateur de fabriquer un faux token)
const CLE_SECRETE_TOKEN = 'covoiturage_entreprise_secret_2026';
const DUREE_TOKEN_SECONDES = 86400; // Durée de validité d'une session : 24 heures

/**
 * Envoie une réponse JSON avec le code HTTP choisi (200, 201, 400, 401, 409, 500...) et arrête le script.
 */
function envoyerJson(array $donnees, int $code = 200): void
{
    http_response_code($code);
    echo json_encode($donnees, JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Lit et décode le corps JSON envoyé par l'application mobile dans un POST.
 */
function lireJson(): array
{
    $brut = file_get_contents('php://input');
    $donnees = json_decode($brut ?: '', true);

    return is_array($donnees) ? $donnees : [];
}

/**
 * Crée un token signé contenant l'id de l'employé et la date d'expiration.
 * Format du token : "<donnees_en_base64>.<signature_hmac_sha256>"
 */
function creerToken(int $idEmploye): string
{
    $contenu = base64_encode(json_encode([
        'id_employe' => $idEmploye,
        'exp' => time() + DUREE_TOKEN_SECONDES,
    ]));
    $signature = hash_hmac('sha256', $contenu, CLE_SECRETE_TOKEN);

    return $contenu . '.' . $signature;
}

/**
 * Vérifie le token envoyé dans le header "Authorization: Bearer <token>".
 * - Si absent, falsifié ou expiré : renvoie une erreur 401 et bloque la requête.
 * - Si valide : retourne l'id_employe connecté (empêche d'accéder aux données d'un autre salarié).
 */
function verifierToken(): int
{
    // Récupère l'en-tête Authorization (selon la configuration d'Apache/XAMPP)
    $entete = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if ($entete === '' && function_exists('getallheaders')) {
        $entetes = getallheaders();
        $entete = $entetes['Authorization'] ?? $entetes['authorization'] ?? '';
    }

    if (strpos($entete, 'Bearer ') !== 0) {
        envoyerJson(['success' => false, 'message' => 'Authentification requise.'], 401);
    }

    // Sépare les données encodées et la signature
    $parties = explode('.', substr($entete, 7), 2);
    if (count($parties) !== 2) {
        envoyerJson(['success' => false, 'message' => 'Token invalide.'], 401);
    }

    [$contenu, $signature] = $parties;

    // Recalcule la signature côté serveur et compare de façon sécurisée (hash_equals)
    $attendue = hash_hmac('sha256', $contenu, CLE_SECRETE_TOKEN);
    if (!hash_equals($attendue, $signature)) {
        envoyerJson(['success' => false, 'message' => 'Token invalide.'], 401);
    }

    // Vérifie que l'id existe et que le token n'est pas expiré
    $donnees = json_decode(base64_decode($contenu, true) ?: '', true);
    if (!is_array($donnees) || empty($donnees['id_employe']) || ($donnees['exp'] ?? 0) < time()) {
        envoyerJson(['success' => false, 'message' => 'Session expirée, veuillez vous reconnecter.'], 401);
    }

    return (int) $donnees['id_employe'];
}
