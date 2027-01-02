<?php
/**
 * Endpoint GET /Controllers/API/profil.php (ROUTE PROTÉGÉE)
 * Exemple pour l'équipe : montre comment sécuriser une route API avec verifierToken().
 * Retourne uniquement le profil du salarié connecté grâce à l'id contenu dans son token.
 */

require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/../../Models/Employe.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    envoyerJson(['success' => false, 'message' => 'Méthode non autorisée.'], 405);
}

// Vérifie le header "Authorization: Bearer <token>" et récupère l'id du salarié connecté.
// Comme l'id vient du token signé (et pas de l'URL), personne ne peut lire le profil d'un autre.
$idEmploye = verifierToken();

try {
    require_once __DIR__ . '/../../Models/connexion.php';
    $modeleEmploye = new Employe($pdo);
    $employe = $modeleEmploye->trouverParId($idEmploye);

    if ($employe === null) {
        envoyerJson(['success' => false, 'message' => 'Salarié introuvable.'], 404);
    }

    envoyerJson([
        'success' => true,
        'employe' => $employe,
    ]);
} catch (Throwable $e) {
    envoyerJson(['success' => false, 'message' => 'Erreur lors de la récupération du profil.'], 500);
}
