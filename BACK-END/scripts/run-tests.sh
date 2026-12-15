#!/bin/bash

# Скрипт для запуска тестов проекта

echo "Запуск тестов проекта..."

# Проверяем, установлен ли Node.js
if ! command -v node &> /dev/null
then
    echo "Node.js не найден. Пожалуйста, установите Node.js"
    exit 1
fi

# Проверяем, установлен ли npm
if ! command -v npm &> /dev/null
then
    echo "npm не найден. Пожалуйста, установите npm"
    exit 1
fi

# Запуск всех тестов
if [ "$1" = "watch" ]; then
    echo "Запуск тестов в режиме наблюдения..."
    npm test -- --watch
elif [ "$1" = "coverage" ]; then
    echo "Запуск тестов с покрытием кода..."
    npm test -- --coverage
else
    echo "Запуск всех тестов..."
    npm test
fi

echo "Тесты завершены."