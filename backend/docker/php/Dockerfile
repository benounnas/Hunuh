FROM php:8.4-cli-bookworm

RUN apt-get update && apt-get install -y --no-install-recommends \
        git unzip zip libzip-dev libpng-dev libjpeg62-turbo-dev libfreetype6-dev \
        libonig-dev libxml2-dev libicu-dev libpq-dev sqlite3 libsqlite3-dev \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install -j"$(nproc)" pdo pdo_sqlite pdo_pgsql mbstring xml zip bcmath gd intl \
    && rm -rf /var/lib/apt/lists/*

COPY docker/php/hunah.ini /usr/local/etc/php/conf.d/hunah.ini

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

ARG USER_ID=1000
ARG GROUP_ID=1000
RUN groupadd -g "${GROUP_ID}" app \
    && useradd -m -u "${USER_ID}" -g "${GROUP_ID}" -s /bin/bash app \
    && mkdir -p /home/app/.composer/cache \
    && chown -R app:app /home/app

ENV HOME=/home/app
ENV COMPOSER_HOME=/home/app/.composer

USER app
WORKDIR /app
