<?php
/**
 * Endpoint POST /Controllers/API/inscription.php
 * Crée un nouveau compte salarié dans la table `employe` et renvoie un token de session.
 * Codes HTTP : 201 (créé), 400 (saisie invalide), 405 (mauvaise méthode), 409 (email déjà pris), 500 (erreur serveur).
 */

require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/../../Models/Employe.php';

// On n'accepte que les requêtes POST pour créer un compte
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    envoyerJson(['success' => false, 'message' => 'Méthode non autorisée.'], 405);
}

// Lecture et nettoyage des données envoyées par l'app mobile
$donnees = lireJson();
$nom = trim((string) ($donnees['nom'] ?? ''));
$prenom = trim((string) ($donnees['prenom'] ?? ''));
$dateNaissance = trim((string) ($donnees['date_naissance'] ?? ''));
$email = strtolower(trim((string) ($donnees['email'] ?? ''))); // email en minuscule pour éviter les doublons
$adresse = trim((string) ($donnees['adresse_domicile'] ?? ''));
$idService = (int) ($donnees['id_service'] ?? 0);
$motDePasse = (string) ($donnees['mot_de_passe'] ?? '');

// --- Règles de validation côté serveur (toujours vérifier même si le mobile vérifie déjà) ---
if ($nom === '' || $prenom === '' || $email === '' || $motDePasse === '' || $idService <= 0) {
    envoyerJson(['success' => false, 'message' => 'Veuillez remplir tous les champs obligatoires.'], 400);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    envoyerJson(['success' => false, 'message' => 'Adresse email invalide.'], 400);
}

if (strlen($motDePasse) < 6) {
    envoyerJson(['success' => false, 'message' => 'Le mot de passe doit contenir au moins 6 caractères.'], 400);
}

// Si une date de naissance est fournie, on vérifie qu'elle existe vraiment au format AAAA-MM-JJ
if ($dateNaissance !== '') {
    $date = DateTimeImmutable::createFromFormat('Y-m-d', $dateNaissance);
    if (!$date || $date->format('Y-m-d') !== $dateNaissance) {
        envoyerJson(['success' => false, 'message' => 'Date de naissance invalide (format AAAA-MM-JJ).'], 400);
    }
}

try {
    // Connexion MySQL (dans le try/catch pour renvoyer du JSON propre en cas d'erreur BDD)
    require_once __DIR__ . '/../../Models/connexion.php';
    $modeleEmploye = new Employe($pdo);

    // Vérifie que le service choisi existe bien dans la table `service`
    if (!$modeleEmploye->serviceExiste($idService)) {
        envoyerJson(['success' => false, 'message' => 'Service sélectionné invalide.'], 400);
    }

    // Vérifie qu'aucun compte n'utilise déjà cet email (contrainte UNIQUE en BDD)
    if ($modeleEmploye->trouverParEmail($email) !== null) {
        envoyerJson(['success' => false, 'message' => 'Un compte existe déjà avec cet email.'], 409);
    }

    // Enregistrement du salarié : le mot de passe est haché avec bcrypt (jamais stocké en clair)
    $idEmploye = $modeleEmploye->creer([
        'nom' => $nom,
        'prenom' => $prenom,
        'date_naissance' => $dateNaissance !== '' ? $dateNaissance : null,
        'email' => $email,
        'mot_de_passe_hash' => password_hash($motDePasse, PASSWORD_DEFAULT),
        'adresse_domicile' => $adresse !== '' ? $adresse : null,
        'id_service' => $idService,
    ]);

    // Récupère le profil complet (avec nom_service et heure_debut, sans mot_de_passe_hash)
    $employe = $modeleEmploye->trouverParId($idEmploye);

    // Renvoie 201 Created avec le token pour connecter directement l'utilisateur
    envoyerJson([
        'success' => true,
        'token' => creerToken($idEmploye),
        'employe' => $employe,
    ], 201);
} catch (Throwable $e) {
    // Message générique : on ne montre jamais les détails techniques SQL à l'utilisateur
    envoyerJson(['success' => false, 'message' => 'Erreur lors de la création du compte.'], 500);
}
