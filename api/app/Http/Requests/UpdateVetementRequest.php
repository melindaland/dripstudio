<?php

namespace App\Http\Requests;

use App\Models\Vetement;
use Illuminate\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use App\Support\ReglesPhoto;

/** Valide la modification d un vetement : tous les champs y sont facultatifs */
class UpdateVetementRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'categorie_id' => ['sometimes', 'required', 'integer', 'exists:categories,id'],
            'nom'          => ['sometimes', 'required', 'string', 'max:100'],
            'couleur_hex'  => ['sometimes', 'nullable', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'motif'         => ['sometimes', 'nullable', 'string', 'max:50'],
            'temp_min'      => ['sometimes', 'required', 'integer', 'between:-40,50'],
            'temp_max'      => ['sometimes', 'required', 'integer', 'between:-40,50'],
            'impermeable'   => ['sometimes', 'boolean'],
            'coupe_vent'    => ['sometimes', 'boolean'],
            'photo'         => ReglesPhoto::pour('sometimes'),
        ];
    }

    protected function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            $id = $this->route('vetement');

            $vetement = Vetement::query()
                ->find($id);

            if (!$vetement) {
                return;
            }

            $tempMin = $this->input('temp_min', $vetement->temp_min);
            $tempMax = $this->input('temp_max', $vetement->temp_max);

            if (is_numeric($tempMin) && is_numeric($tempMax) && $tempMax < $tempMin) {
                $validator->errors()->add(
                    'temp_max',
                    'La température maximale doit être supérieure ou égale à la minimale.'
                );
            }
        });
    }

    public function messages(): array
    {
        return [
            'categorie_id.exists' => 'Cette catégorie n’existe pas.',
            'couleur_hex.regex'   => 'La couleur doit être au format hexadécimal, par exemple #3F334D.',
            'photo.mimetypes'     => 'Le fichier envoyé n’est pas une image valide.',
            'photo.max'           => 'La photo ne doit pas dépasser 8 Mo.',
        ];
    }
}
