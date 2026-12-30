<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

class CreateSuperAdmin extends Command
{
    protected $signature = 'hunah:super-admin
        {identifier : Email or phone used to sign in}
        {password : Account password (minimum 6 characters)}
        {--name=Admin : Display name of the super admin}
        {--reset : Update name, identifier and password when the account already exists}';

    protected $description = 'Create the first Hunah super admin account (idempotent).';

    public function handle(): int
    {
        $name = trim((string) $this->option('name'));
        $identifier = trim((string) $this->argument('identifier'));
        $password = (string) $this->argument('password');

        if ($name === '') {
            $this->error('Name is required.');

            return self::FAILURE;
        }
        if (! User::isValidIdentifier($identifier)) {
            $this->error('Identifier must be a valid email address or a phone number of 8 to 15 digits.');

            return self::FAILURE;
        }
        if (strlen($password) < 6) {
            $this->error('Password must be at least 6 characters.');

            return self::FAILURE;
        }

        $normalized = User::normalizeIdentifier($identifier);
        $user = User::query()
            ->where('role', 'super_admin')
            ->where(function ($query) use ($normalized) {
                if ($normalized['email'] !== null) {
                    $query->where('email', $normalized['email']);
                } else {
                    $query->where('phone', $normalized['phone']);
                }
            })
            ->first();

        if (! $user) {
            $user = User::query()
                ->where('role', 'super_admin')
                ->where('name', $name)
                ->first();
        }

        if ($user) {
            if ($this->option('reset')) {
                $user->name = $name;
                $user->setIdentifier($identifier);
                $user->setPassword($password);
                $user->save();
                $this->info("Super admin updated for {$name}.");

                return self::SUCCESS;
            }
            $this->info("Super admin {$name} already exists. Use --reset to update the credentials.");

            return self::SUCCESS;
        }

        $user = User::create([
            'name' => $name,
            'pin_hash' => 'pending',
            'role' => 'super_admin',
        ]);
        $user->setIdentifier($identifier);
        $user->setPassword($password);
        $user->save();

        $this->info("Super admin {$name} created.");

        return self::SUCCESS;
    }
}
