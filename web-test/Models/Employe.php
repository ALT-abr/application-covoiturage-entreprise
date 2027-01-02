<?php
/**
 * Modèle Employe : regroupe toutes les requêtes SQL sur la table `employe`.
 * Toutes les requêtes utilisent PDO::prepare() pour éviter les injections SQL.
 */
class Employe
{
    public function __construct(private PDO $pdo) // injection de la connexion PDO
    {
    }

    // Liste tous les salariés avec le nom de leur service (utilisé par la vue web)
    public function listerTous(): array
    {
        $requete = $this->pdo->prepare(
            "SELECT 
                e.id_employe,
                e.nom_employe,
                e.prenom_employe,
                e.email,
                s.nom_service
            FROM employe e
            INNER JOIN service s ON e.id_service = s.id_service
            ORDER BY e.nom_employe ASC, e.prenom_employe ASC"
        );

        $requete->execute();

        return $requete->fetchAll(PDO::FETCH_ASSOC);
    }

    // Cherche un salarié par son email (inclut mot_de_passe_hash uniquement pour vérifier la connexion)
    public function trouverParEmail(string $email): ?array
    {
        $requete = $this->pdo->prepare(
            "SELECT e.id_employe, e.nom_employe, e.prenom_employe, e.date_naissance,
                    e.email, e.mot_de_passe_hash, e.adresse_domicile, e.id_service,
                    s.nom_service, s.heure_debut
             FROM employe e
             INNER JOIN service s ON e.id_service = s.id_service
             WHERE e.email = :email"
        );
        $requete->execute(['email' => $email]);
        $employe = $requete->fetch(PDO::FETCH_ASSOC);

        return $employe ?: null;
    }

    // Récupère les infos publiques d'un salarié par son id (sans mot_de_passe_hash)
    public function trouverParId(int $idEmploye): ?array
    {
        $requete = $this->pdo->prepare(
            "SELECT e.id_employe, e.nom_employe, e.prenom_employe, e.date_naissance,
                    e.email, e.adresse_domicile, e.id_service,
                    s.nom_service, s.heure_debut
             FROM employe e
             INNER JOIN service s ON e.id_service = s.id_service
             WHERE e.id_employe = :id"
        );
        $requete->execute(['id' => $idEmploye]);
        $employe = $requete->fetch(PDO::FETCH_ASSOC);

        return $employe ?: null;
    }

    // Vérifie si l'id_service existe dans la table `service` avant d'inscrire un salarié
    public function serviceExiste(int $idService): bool
    {
        $requete = $this->pdo->prepare("SELECT 1 FROM service WHERE id_service = :id");
        $requete->execute(['id' => $idService]);

        return (bool) $requete->fetchColumn();
    }

    // Insère un nouveau salarié en base et retourne son id_employe auto-généré
    public function creer(array $donnees): int
    {
        $requete = $this->pdo->prepare(
            "INSERT INTO employe
                (nom_employe, prenom_employe, date_naissance, email, mot_de_passe_hash, adresse_domicile, id_service)
             VALUES
                (:nom, :prenom, :date_naissance, :email, :mot_de_passe_hash, :adresse_domicile, :id_service)"
        );
        $requete->execute([
            'nom' => $donnees['nom'],
            'prenom' => $donnees['prenom'],
            'date_naissance' => $donnees['date_naissance'],
            'email' => $donnees['email'],
            'mot_de_passe_hash' => $donnees['mot_de_passe_hash'],
            'adresse_domicile' => $donnees['adresse_domicile'],
            'id_service' => $donnees['id_service'],
        ]);

        return (int) $this->pdo->lastInsertId();
    }
}
