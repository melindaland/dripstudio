<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

/** Valide les informations envoyees a l inscription, mot de passe compris */
class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],

            // unique interdit deux comptes sur la même adresse
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],

            /**
             * confirmed exige un champ password_confirmation identique
             */
            'password' => ['required', 'confirmed', Password::min(8)->letters()->numbers()],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required'     => 'Indiquez votre prénom.',
            'email.required'    => 'Indiquez votre adresse e-mail.',
            'email.email'       => 'Cette adresse e-mail n\'est pas valide.',
            'email.unique'      => 'Un compte existe déjà avec cette adresse.',
            'password.required' => 'Choisissez un mot de passe.',
            'password.confirmed' => 'Les deux mots de passe ne correspondent pas.',
        ];
    }
}
