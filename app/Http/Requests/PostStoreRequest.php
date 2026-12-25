<?php

namespace App\Http\Requests;

use App\Support\PostImages;
use Illuminate\Foundation\Http\FormRequest;

class PostStoreRequest extends FormRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'content' => ['nullable', 'string', 'max:10000', 'required_without_all:image,images,existing_images'],
            ...PostImages::rules(),
            // Édition : chemins des photos déjà publiées que l'auteur garde.
            // `sync_images` indique que le formulaire gère les photos (sinon
            // on n'y touche pas, ex. édition d'un sondage).
            'sync_images' => ['nullable', 'boolean'],
            'existing_images' => ['nullable', 'array', 'max:'.PostImages::MAX],
            'existing_images.*' => ['string'],
            'link_url' => ['nullable', 'url', 'max:2048'],
            'poll' => ['nullable', 'array'],
            'poll.options' => ['required_with:poll', 'array', 'min:2', 'max:7'],
            'poll.options.*' => ['required', 'string', 'max:100'],
        ];
    }
}
