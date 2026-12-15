# Руководство по тестированию API

## Общая структура тестов

Тесты в проекте разделены на две основные категории:
1. **API тесты** - находятся в `src/tests/API/`
2. **Тесты базы данных** - находятся в `src/tests/data_base/`

## Структура файлов
```
src/tests/
├── API/                    # API тесты
│   ├── methods/            # Методы для тестирования API
│   │   ├── user.ts         # Методы для работы с пользователями
│   │   ├── chat.ts         # Методы для работы с чатами
│   │   ├── message.ts      # Методы для работы с сообщениями
│   │   ├── reaction.ts     # Методы для работы с реакциями
│   │   ├── review.ts       # Методы для работы с отзывами
│   │   ├── socket.ts       # Методы для работы с сокетами
│   │   └── header.d.ts     # Типы данных для тестов
│   ├── user.test.ts        # Основные тесты для пользователей
│   ├── user.integration.test.ts # Интеграционные тесты для пользователей
│   ├── connection.test.ts  # Тесты подключения к API
│   └── test-data.ts        # Тестовые данные
├── data_base/              # Тесты базы данных
│   ├── user_db.test.ts     # Тесты для пользовательской БД
│   ├── chat_db.test.ts     # Тесты для чатов БД
│   ├── message_db.test.ts  # Тесты для сообщений БД
│   ├── reaction_db.test.ts # Тесты для реакций БД
│   ├── review_db.test.ts   # Тесты для отзывов БД
│   └── socket_db.test.ts   # Тесты для сокетов БД
└── jest.config.ts          # Конфигурация Jest для тестов API
```

### Как использовать методы тестирования

Все методы для тестирования API находятся в папке `src/tests/API/methods/`. Каждый файл содержит функции, соответствующие API endpoint'ам.

#### Пример использования метода для пользователей:

```typescript
import { get, getAll, register, login } from './methods/user';

// Получение пользователя по ID
const user = await get(1);

// Получение всех пользователей
const users = await getAll();

// Регистрация нового пользователя
const newUser = await register({
  name: 'John Doe',
  email: 'john@example.com',
  password: 'password123'
});

// Вход пользователя
const loginResult = await login({
  email: 'john@example.com',
  password: 'password123'
});
```

## Тесты базы данных

Тесты базы данных находятся в `src/tests/data_base/` и предназначены для проверки работы с базой данных напрямую, без использования API.

## Запуск тестов

### Запуск всех тестов
```bash
npm test
```

### Запуск всех тестов с отслеживанием изменений
```bash
npm run test:watch
```

### Запуск тестов с покрытием кода
```bash
npm run test:coverage
```

### Запуск конкретных тестов
```bash
npm test -- src/tests/API/user.test.ts
```

### Запуск тестов через скрипт
```bash
./scripts/run-tests.sh          # Запуск всех тестов
./scripts/run-tests.sh watch    # Запуск тестов в режиме наблюдения
./scripts/run-tests.sh coverage # Запуск тестов с покрытием кода
```

## Добавление новых тестов

1. Для API тестов добавляйте новые функции в соответствующие файлы в `src/tests/API/methods/`
2. Создавайте тестовые файлы с расширением `.test.ts` в `src/tests/API/`
3. Используйте описательные названия тестов и добавляйте комментарии к сложным частям

## Лучшие практики тестирования

1. **Изоляция тестов**: Каждый тест должен быть независимым и не полагаться на состояние других тестов
2. **Уникальные тестовые данные**: Используйте уникальные данные для каждого теста, чтобы избежать конфликтов
3. **Очистка данных**: После тестов удаляйте созданные данные, если это возможно
4. **Проверка ошибок**: Тестируйте не только успешные сценарии, но и обработку ошибок
5. **Документирование**: Добавляйте комментарии к тестам для объяснения их назначения

## Пример полного теста

```typescript
import { register, login, setName } from './methods/user';

describe('User API Complete Flow', () => {
  test('Full user registration and profile update flow', async () => {
    // 1. Регистрация пользователя
    const registerResponse = await register({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123'
    });
    
    expect(registerResponse.message).toBe('Пользователь зареган');
    
    // 2. Вход в систему
    const loginResponse = await login({
      email: 'test@example.com',
      password: 'password123'
    });
    
    expect(loginResponse.message).toBe('Авторизован');
    
    // 3. Изменение имени пользователя (требует токен)
    // const nameChangeResponse = await setName('New Name', authToken);
    // expect(nameChangeResponse.message).toBe('Имя изменино');
  });
});

## Тестовые данные

В файле `src/tests/test-data.ts` содержатся предопределенные тестовые данные, которые можно использовать в тестах:

```typescript
import { testUsers, testPasswords, testNames } from './test-data';

// Использование тестовых данных
const newUser = await register(testUsers.validUser);
```