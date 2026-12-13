<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Models\Profil;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

/**
 * Inscription, connexion et déconnexion
 *
 * L'application délivre des jetons Sanctum : le mobile les range
 * dans le coffre du système et les envoie à chaque requête
 */
class AuthController extends Controller
{
    /**
     * POST /api/inscription
     */
    public function inscrire(RegisterRequest $request): JsonResponse
    {
        $donnees = $request->validated();

        $user = DB::transaction(function () use ($donnees) {
            $user = User::create([
                'name'     => $donnees['name'],
                'email'    => $donnees['email'],
                'password' => $donnees['password'],
            ]);

            // Chaque compte a son profil dès la création
            Profil::create([
                'user_id' => $user->id,
                'pseudo'  => $donnees['name'],
            ]);

            return $user;
        });

        return $this->reponseAvecJeton($user, $request, 201);
    }

    /**
     * POST /api/connexion
     */
    public function connecter(LoginRequest $request): JsonResponse
    {
        $donnees = $request->validated();

        $user = User::where('email', $donnees['email'])->first();

        /**
         * Un seul message pour les deux cas
         */
        if ($user === null || !Hash::check($donnees['password'], $user->password)) {
            return response()->json([
                'message' => 'Adresse e-mail ou mot de passe incorrect.',
            ], 401);
        }

        return $this->reponseAvecJeton($user, $request, 200);
    }

    /**
     * POST /api/deconnexion
     */
    public function deconnecter(Request $request): JsonResponse
    {
        // Seul le jeton de cet appareil est révoqué
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Déconnexion effectuée.']);
    }

    /**
     * GET /api/moi
     */
    public function moi(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->decrire($request->user())]);
    }

    // ══════════════════ Outils ══════════════════

    private function reponseAvecJeton(User $user, Request $request, int $statut): JsonResponse
    {
        // Le nom du jeton aide à repérer l'appareil dans la table
        $appareil = substr((string) $request->userAgent(), 0, 100) ?: 'appareil inconnu';

        return response()->json([
            'data' => [
                'jeton'       => $user->createToken($appareil)->plainTextToken,
                'utilisateur' => $this->decrire($user),
            ],
        ], $statut);
    }

    /**
     * Ce qu'on accepte de renvoyer d'un utilisateur
     */
    private function decrire(User $user): array
    {
        return [
            'id'    => $user->id,
            'name'  => $user->name,
            'email' => $user->email,
        ];
    }
}
