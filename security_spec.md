# Takwira TN — Spécification de Sécurité Firestore (Phase 0 TDD)

## 1. Invariants de Données
1. **Isolation PII (`users/{userId}`)**: Seul le propriétaire authentifié (`request.auth.uid == userId` avec email vérifié) peut lire ou modifier son profil contenant email et numéro de téléphone. Aucune lecture globale (`allow list`) n'est autorisée sur `users`.
2. **Propriété des Terrains (`fields/{fieldId}`)**: Tout utilisateur peut consulter la liste publique des terrains, mais seul le propriétaire (`ownerId == request.auth.uid`) peut créer, modifier ou supprimer son propre terrain (ou initialiser les terrains démo lors d'un import initial).
3. **Intégrité des Réservations & Anti-Double Réservation (`reservations` + `bookingLocks`)**:
   - Une réservation ne peut être créée que pour un `fieldId` existant, avec `userId == request.auth.uid`, et un verrou atomique `bookingLocks/{slotKey}` créé dans le même batch (`existsAfter`).
   - Une réservation ne peut être lue en `get` ou `list` que par le joueur (`resource.data.userId == request.auth.uid`) ou le propriétaire du terrain (`resource.data.ownerId == request.auth.uid`).
   - Les transitions de statut sont partitionnées: le joueur peut passer de `pending`/`confirmed` à `cancelled`; le propriétaire peut passer de `pending` à `confirmed` ou `rejected`, ou `confirmed` à `completed`. Aucune modification après un statut terminal (`cancelled`, `rejected`, `completed`).
4. **Intégrité des Matchs & Participation (`matches` + `matchParticipants`)**:
   - Seul le créateur (`creatorId == request.auth.uid`) peut modifier les détails du match ou l'annuler (`status: 'cancelled'`).
   - Un joueur qui rejoint ou quitte un match ne peut modifier que son propre document `matchParticipants/{matchId}_{userId}` et mettre à jour atomiquement `currentPlayersCount`, `status`, et `updatedAt` sur `matches/{matchId}`.
5. **Notifications (`notifications/{notificationId}`)**: Lecture, mise à jour (`read: true`) et suppression restreintes à `resource.data.userId == request.auth.uid`.

## 2. Les 12 Payloads Malveillants ("Dirty Dozen")
1. **Shadow Field sur `users`**: `{ uid, displayName, email, role: 'player', isAdmin: true, ... }` -> Refusé (`keys().hasOnly`).
2. **Usurpation d'identité sur `users`**: Lecture `get(/users/otherUserId)` -> Refusé (`request.auth.uid == userId`).
3. **Création de terrain avec mauvais `ownerId`**: `{ ownerId: 'victim_uid', ... }` -> Refusé (`incoming().ownerId == request.auth.uid`).
4. **Modification de terrain par un tiers non-propriétaire**: `update` sur `fields/{id}` par un autre joueur -> Refusé.
5. **Réservation sur terrain inexistant**: `{ fieldId: 'fake_field_999', ... }` -> Refusé (`exists(/fields/...)`).
6. **Réservation sans verrou atomique `bookingLocks`**: Création de `reservations/{id}` sans batch `bookingLocks/{slotKey}` -> Refusé (`existsAfter`).
7. **Liste non filtrée des réservations d'autrui**: `list /reservations` pour un utilisateur tiers -> Refusé (`resource.data.userId == uid || resource.data.ownerId == uid`).
8. **Auto-confirmation d'une réservation par le joueur**: Joueur tente `status: 'confirmed'` sur une réservation `pending` appartenant à un autre propriétaire -> Refusé.
9. **Mutation après état terminal**: Modification d'une réservation déjà `cancelled` ou `completed` -> Refusé.
10. **Usurpation de participant sur un match**: Création de `matchParticipants/m1_victim` par `attacker` -> Refusé (`userId == request.auth.uid` et ID déterministe).
11. **Corruption du compteur de match par un joueur**: Joueur tente de modifier `title` ou `pricePerPlayer` en rejoignant -> Refusé (`affectedKeys().hasOnly(['currentPlayersCount', 'status', 'updatedAt'])`).
12. **Poisoning de taille (Denial of Wallet)**: Chaîne de 5 000 caractères dans `description` ou `id` > 128 chars -> Refusé (`.size() <= ...`).
