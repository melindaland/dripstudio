<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

#[Fillable(['name', 'email', 'password'])]
#[Hidden(['password', 'remember_token'])]
/** Compte utilisateur, porteur des jetons Sanctum et d un profil */
class User extends Authenticatable
{
    /**
     * HasApiTokens apporte createToken(), tokens() et currentAccessToken()
     *
     * Sanctum etait installe mais jamais branche sur le modele :
     * sans ce trait, createToken() n existe pas
     */
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /**
     * Chaque compte a un profil, cree a l inscription
     */
    public function profil(): HasOne
    {
        return $this->hasOne(Profil::class);
    }
}
