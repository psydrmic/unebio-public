<?php

namespace App\Http\Controllers;

use Illuminate\Contracts\Database\Query\Builder;

abstract class Controller
{
    /**
     * Retourne un seed aléatoire stable pour la durée de la session,
     * généré une seule fois puis mémorisé sous $key.
     */
    protected function randomSeed(string $key): int
    {
        return session()->remember($key, fn () => random_int(1, PHP_INT_MAX));
    }

    /**
     * Mélange les résultats de façon reproductible pour un seed donné, afin
     * que la pagination reste cohérente d'une page à l'autre.
     *
     * On n'utilise pas inRandomOrder($seed) : PostgreSQL ignore le seed
     * (RANDOM() n'en accepte pas), l'ordre changerait donc à chaque page.
     * À la place, on trie sur (id * a + b) mod p, avec p premier et a, b
     * dérivés du seed : c'est une permutation des ids, et le calcul est
     * identique sur MySQL, PostgreSQL et SQLite.
     */
    protected function orderBySeed(Builder $query, int $seed, string $column = 'id'): Builder
    {
        $prime = 1000003;
        $multiplier = 1 + ($seed % ($prime - 1));
        $offset = intdiv($seed, $prime) % $prime;

        return $query
            ->orderByRaw("(({$column} * {$multiplier} + {$offset}) % {$prime})")
            ->orderBy($column);
    }
}
