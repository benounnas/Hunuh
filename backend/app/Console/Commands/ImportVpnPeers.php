<?php

namespace App\Console\Commands;

use App\Models\VpnPeer;
use Illuminate\Console\Command;

class ImportVpnPeers extends Command
{
    protected $signature = 'hunah:import-vpn-peers {path : JSON file with [{name, config, public_key?}] entries}';

    protected $description = 'Import or update WireGuard client peer configs (encrypted in the database).';

    public function handle(): int
    {
        $path = (string) $this->argument('path');
        if (! is_file($path)) {
            $this->error("File not found: {$path}");

            return self::FAILURE;
        }

        $entries = json_decode((string) file_get_contents($path), true);
        if (! is_array($entries)) {
            $this->error('Invalid JSON.');

            return self::FAILURE;
        }

        $count = 0;
        foreach ($entries as $entry) {
            $name = $entry['name'] ?? null;
            $config = $entry['config'] ?? null;
            if (! is_string($name) || $name === '' || ! is_string($config) || trim($config) === '') {
                continue;
            }
            VpnPeer::query()->updateOrCreate(
                ['name' => $name],
                ['config' => trim($config)."\n", 'public_key' => $entry['public_key'] ?? null],
            );
            $count++;
        }

        $this->info("Imported {$count} VPN peers.");

        return self::SUCCESS;
    }
}
