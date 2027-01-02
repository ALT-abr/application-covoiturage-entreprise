<?php
/**
 * Endpoint POST /Controllers/API/connexion.php
 * Vérifie l'email et le mot de passe d'un salarié, puis renvoie un token de session et son profil.
 * Codes HTTP : 200 (connecté), 400 (champs vides), 401 (identifiants invalides), 405 (mauvaise méthode), 500 (erreur).
 */

require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/../../Models/Employe.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    envoyerJson(['success' => false, 'message' => 'Méthode non autorisée.'], 405);
}

// Lecture des identifiants envoyés par l'application mobile
$donnees = lireJson();
$email = strtolower(trim((string) ($donnees['email'] ?? '')));
$motDePasse = (string) ($donnees['mot_de_passe'] ?? '');

if ($email === '' || $motDePasse === '') {
    envoyerJson(['success' => false, 'message' => 'Veuillez saisir votre email et votre mot de passe.'], 400);
}

try {
    require_once __DIR__ . '/../../Models/connexion.php';
    $modeleEmploye = new Employe($pdo);
    $employe = $modeleEmploye->trouverParEmail($email);

    // password_verify compare le mot de passe saisi avec le hash bcrypt stocké en base.
    // On renvoie le même message si l'email ou le mot de passe est faux (sécurité).
    if ($employe === null || !password_verify($motDePasse, $employe['mot_de_passe_hash'])) {
        envoyerJson(['success' => false, 'message' => 'Email ou mot de passe incorrect.'], 401);
    }

    // Sécurité : on retire toujours le hash du mot de passe avant de renvoyer le profil en JSON
    unset($employe['mot_de_passe_hash']);

    envoyerJson([
        'success' => true,
        'token' => creerToken((int) $employe['id_employe']),
        'employe' => $employe,
    ]);
} catch (Throwable $e) {
    envoyerJson(['success' => false, 'message' => 'Erreur lors de la connexion.'], 500);
}
