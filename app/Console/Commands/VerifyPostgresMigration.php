<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Database\Connection;
use Illuminate\Support\Facades\DB;
use Throwable;

/**
 * Vérifie qu'une base SQLite peut être copiée telle quelle dans PostgreSQL
 * (voir docs/MIGRATION-POSTGRESQL.md).
 *
 * SQLite accepte des données que PostgreSQL refuse : texte plus long que la
 * colonne, JSON vide ou invalide, caractère nul… Or pgloader rejette alors
 * TOUT le lot de lignes concerné, pas seulement la ligne fautive. On repère
 * donc ces lignes avant la copie. Relancée après la copie, la commande
 * compare aussi le nombre de lignes et de clés étrangères des deux côtés.
 */
class VerifyPostgresMigration extends Command
{
    protected $signature = 'db:verifier-postgresql
        {url : URL de la base PostgreSQL, ex. postgresql://bio:motdepasse@127.0.0.1:5432/bio}
        {--corriger : Corrige dans SQLite les cas sans risque (caractères nuls retirés, JSON vide mis à NULL)}';

    protected $description = 'Vérifie que la base SQLite peut être copiée dans PostgreSQL, puis compare les deux bases.';

    /**
     * Tables de données temporaires qui ne sont pas copiées.
     */
    private const SKIPPED_TABLES = ['migrations', 'cache', 'cache_locks', 'sessions', 'jobs', 'job_batches'];

    private const MAX_IDS_SHOWN = 10;

    private int $problems = 0;

    public function handle(): int
    {
        $sqlite = DB::connection();

        if ($sqlite->getDriverName() !== 'sqlite') {
            $this->error('Cette commande se lance quand le .env pointe encore sur SQLite (DB_CONNECTION=sqlite).');

            return self::FAILURE;
        }

        $this->line('Source SQLite : <info>'.$sqlite->getDatabaseName().'</info>');
        $this->newLine();

        config(['database.connections.postgresql_target' => ['driver' => 'pgsql', 'url' => $this->argument('url')]]);

        try {
            $pgsql = DB::connection('postgresql_target');
            $pgsql->getPdo();
        } catch (Throwable $e) {
            $this->error('Connexion à PostgreSQL impossible : '.$e->getMessage());

            return self::FAILURE;
        }

        $this->checkMigrations($sqlite, $pgsql);
        $this->checkData($sqlite, $pgsql);
        $this->checkOrphans($sqlite);
        $identical = $this->compareCounts($sqlite, $pgsql);

        $this->newLine();

        if ($this->problems > 0) {
            $this->error("{$this->problems} problème(s) à corriger dans SQLite avant de lancer pgloader.");

            return self::FAILURE;
        }

        $this->info($identical
            ? 'Copie complète : les deux bases contiennent les mêmes données.'
            : 'Aucun problème : tu peux lancer la copie avec pgloader.');

        return self::SUCCESS;
    }

    private function checkMigrations(Connection $sqlite, Connection $pgsql): void
    {
        $this->line('<comment>1. Migrations</comment>');

        if (! $pgsql->getSchemaBuilder()->hasTable('migrations')) {
            $this->problem('Les tables n\'existent pas encore dans PostgreSQL : lance d\'abord php artisan migrate vers PostgreSQL (étape 7 du tutoriel).');

            return;
        }

        $inSqlite = $sqlite->table('migrations')->pluck('migration')->all();
        $inPgsql = $pgsql->table('migrations')->pluck('migration')->all();

        foreach (array_diff($inSqlite, $inPgsql) as $migration) {
            $this->problem("Migration présente dans SQLite mais pas dans PostgreSQL : {$migration}");
        }

        foreach (array_diff($inPgsql, $inSqlite) as $migration) {
            $this->problem("Migration pas encore lancée sur SQLite : {$migration} (lance php artisan migrate sur SQLite d'abord)");
        }

        if (array_diff($inSqlite, $inPgsql) === [] && array_diff($inPgsql, $inSqlite) === []) {
            $this->line('   OK, '.count($inSqlite).' migrations identiques des deux côtés.');
        }
    }

    private function checkData(Connection $sqlite, Connection $pgsql): void
    {
        $this->line('<comment>2. Données refusées par PostgreSQL</comment>');
        $before = $this->problems;

        foreach ($this->copiedTables($pgsql) as $table) {
            if (! $sqlite->getSchemaBuilder()->hasTable($table)) {
                continue;
            }

            $sqliteColumns = array_column($sqlite->getSchemaBuilder()->getColumns($table), 'name');
            $key = in_array('id', $sqliteColumns, true) ? 'id' : 'rowid';

            foreach ($pgsql->getSchemaBuilder()->getColumns($table) as $column) {
                $name = $column['name'];

                if (! in_array($name, $sqliteColumns, true)) {
                    continue;
                }

                $col = '"'.$name.'"';
                $type = $column['type'];

                if (preg_match('/^character varying\((\d+)\)$/', $type, $m)) {
                    $this->report($sqlite, $table, $key, "length({$col}) > {$m[1]}",
                        "{$table}.{$name} : texte de plus de {$m[1]} caractères");
                }

                if (in_array($column['type_name'], ['json', 'jsonb'], true)) {
                    $this->fix($sqlite, $table, "{$col} = ''", fn () => [$name => null],
                        "{$table}.{$name} : JSON vide remplacé par NULL");
                    $this->report($sqlite, $table, $key, "{$col} IS NOT NULL AND ({$col} = '' OR json_valid({$col}) = 0)",
                        "{$table}.{$name} : JSON vide ou invalide");
                }

                if ($column['type_name'] === 'bool') {
                    $this->report($sqlite, $table, $key, "{$col} IS NOT NULL AND {$col} NOT IN (0, 1)",
                        "{$table}.{$name} : booléen qui n'est ni 0 ni 1");
                }

                if (in_array($column['type_name'], ['varchar', 'text', 'json', 'jsonb'], true)) {
                    // SQLite ne sait pas retirer \0 lui-même (replace() s'arrête dessus),
                    // et pgloader tronquerait le texte au premier \0 sans prévenir.
                    $this->fix($sqlite, $table, "instr({$col}, char(0)) > 0",
                        fn (object $row) => [$name => str_replace("\0", '', $row->{$name})],
                        "{$table}.{$name} : caractères nuls retirés");
                    $this->report($sqlite, $table, $key, "instr({$col}, char(0)) > 0",
                        "{$table}.{$name} : caractère nul (\\0), refusé par PostgreSQL");
                }
            }
        }

        if ($this->problems === $before) {
            $this->line('   OK');
        }
    }

    private function checkOrphans(Connection $sqlite): void
    {
        $this->line('<comment>3. Lignes orphelines (clé étrangère vers une ligne supprimée)</comment>');

        $orphans = collect($sqlite->select('PRAGMA foreign_key_check'))
            ->reject(fn (object $row) => in_array($row->table, self::SKIPPED_TABLES, true))
            ->groupBy(fn (object $row) => "{$row->table} (vers {$row->parent})");

        foreach ($orphans as $relation => $rows) {
            $table = $rows->first()->table;
            $key = $sqlite->getSchemaBuilder()->hasColumn($table, 'id') ? 'id' : 'rowid';
            $ids = $rows->pluck('rowid')->take(self::MAX_IDS_SHOWN)->implode(', ');
            $this->problem("{$relation} : {$rows->count()} ligne(s) orpheline(s), {$key} : {$ids}");
        }

        if ($orphans->isEmpty()) {
            $this->line('   OK');
        }
    }

    private function compareCounts(Connection $sqlite, Connection $pgsql): bool
    {
        $this->line('<comment>4. Comparaison SQLite / PostgreSQL</comment>');
        $this->line('   (avant la copie, PostgreSQL est vide : c\'est normal. Relance la commande après pgloader.)');

        $rows = [];

        foreach ($this->copiedTables($pgsql) as $table) {
            $inSqlite = $sqlite->getSchemaBuilder()->hasTable($table) ? $sqlite->table($table)->count() : 0;
            $inPgsql = $pgsql->table($table)->count();
            $rows[] = [$table, $inSqlite, $inPgsql, $inSqlite === $inPgsql ? 'OK' : 'différent'];
        }

        $sqliteForeignKeys = 0;

        foreach ($this->copiedTables($pgsql) as $table) {
            if ($sqlite->getSchemaBuilder()->hasTable($table)) {
                $sqliteForeignKeys += count(collect($sqlite->select("PRAGMA foreign_key_list(\"{$table}\")"))->unique('id'));
            }
        }

        $pgsqlForeignKeys = (int) $pgsql->scalar("SELECT COUNT(*) FROM pg_constraint WHERE contype = 'f'");
        $rows[] = ['(clés étrangères)', $sqliteForeignKeys, $pgsqlForeignKeys, $sqliteForeignKeys === $pgsqlForeignKeys ? 'OK' : 'différent'];

        $this->table(['Table', 'SQLite', 'PostgreSQL', ''], $rows);

        if ($pgsqlForeignKeys < $sqliteForeignKeys) {
            $this->warn('Des clés étrangères manquent dans PostgreSQL (souvent après une copie pgloader qui a échoué).');
            $this->warn('Repars d\'une base PostgreSQL neuve (étape 16 du tutoriel), puis relance pgloader.');
        }

        return collect($rows)->every(fn (array $row) => $row[3] === 'OK');
    }

    /**
     * @return list<string>
     */
    private function copiedTables(Connection $pgsql): array
    {
        return collect($pgsql->getSchemaBuilder()->getTableListing(schemaQualified: false))
            ->reject(fn (string $table) => in_array($table, self::SKIPPED_TABLES, true))
            ->sort()
            ->values()
            ->all();
    }

    private function report(Connection $sqlite, string $table, string $key, string $condition, string $message): void
    {
        $ids = $sqlite->table($table)->whereRaw($condition)->orderBy($key)->pluck($key);

        if ($ids->isNotEmpty()) {
            $this->problem("{$message} — {$ids->count()} ligne(s), {$key} : ".$ids->take(self::MAX_IDS_SHOWN)->implode(', '));
        }
    }

    /**
     * Avec --corriger, applique $changes à chaque ligne qui vérifie $condition.
     *
     * @param  callable(object): array<string, mixed>  $changes
     */
    private function fix(Connection $sqlite, string $table, string $condition, callable $changes, string $message): void
    {
        if (! $this->option('corriger')) {
            return;
        }

        $rows = $sqlite->table($table)->select('*')->selectRaw('rowid AS __rowid')->whereRaw($condition)->get();

        foreach ($rows as $row) {
            $sqlite->table($table)->where('rowid', $row->__rowid)->update($changes($row));
        }

        if ($rows->isNotEmpty()) {
            $this->line("   <fg=green>✓</> {$message} ({$rows->count()} ligne(s))");
        }
    }

    private function problem(string $message): void
    {
        $this->problems++;
        $this->line("   <fg=red>✗</> {$message}");
    }
}
