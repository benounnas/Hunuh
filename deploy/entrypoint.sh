#!/bin/sh
set -e

mkdir -p \
    storage/framework/cache \
    storage/framework/sessions \
    storage/framework/views \
    storage/logs \
    storage/app/private \
    storage/app/public \
    storage/app/private/voice-notes

chown -R www-data:www-data storage bootstrap/cache

exec "$@"
