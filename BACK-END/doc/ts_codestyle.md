## callback
    Стрелочные функции обязательно оборачиваются в круглые скобки как на примере
``` ts
    sum_func(1, 2, (async (e:Error, res: Responce) => {
        /* Код */
    }));
```

## функции
    Название функции должно отображать что она делает
``` ts
    const method = (async (): Any => {
        let i:number = 1;

        /* Код */
    });
```

## Условия
``` ts
    const method = ((): number => {
        let i:number = 1;

        if (i)
            return i;

        if (i + 1)
        {
            return i;
        }
        else
        {
            return i - 1;
        }
    });
```

## Интерфейсы
``` ts
interface IUser_res {
    id: number;
    name: string;
    messages: Message<number, string>;
}
```

## Классы
    У каждого класса должен быть интерфейс
``` ts
class User_api: IUser_api {
    some_method(arg_1: number, arg_2: string): string | number {
        if (arg_1 > 100)
            return arg_1;

        if (arg_1 < 100)
            return arg_2;
    }

    some_method_2(arg_1: number, arg_2: string): string | number {
        if (arg_1 > 100)
            return arg_1;

        if (arg_1 < 100)
            return arg_2;
    }
    /* Остальные функции */
}
```

## Длинна строки 
    Длинна строки не должна превышать 120 символов

## Перенос аргементов функции
```ts
const some_method = (
    (
        arg_1: number, 
        arg_2: string, 
        arg_3: number, 
        arg_4: string, 
        arg_5: number, 
        arg_6: string
    ): string | number => {
    if (arg_1 > 100)
        return arg_1;

    if (arg_1 < 100)
        return arg_2;
})
```

## Перечисления
    Если функция или сервер возвращает код или тип он должен быть указан как тип перечисления
``` ts
enum EHttp_res {
    EOk = 200,
    ENot_ok = 404,
}

enum ESocket_msg_type {
    EMsg = 1,
    EStream_voice = 2,
    EStream_video,
    EHealth
}
```

## Json объекты
    Улюбого созданного обекта должен быть интерфейс
``` ts
const res: IUser_api_res = {
    name: res_name,
    password: res_pass,
    avatar: res_avatar
}
```

## fetch и тд.
``` ts
    try {
        const res = axios.get("url")

        if (res.data)
            return res;
    }
    catch (e) {
        /* Обработка если требуется */
        console.log(e);
    }
```

## Коментарии
``` ts
/**
 * Коментраии всегда много строчные. Такой можно
 */

/* Такой можно */

//
// Такие нельзя (его можно использовать только если нужно дикларировать типы, если без него не обойтись)
//
some_func(123);
```

## Типизация параметров API
``` ts
interface IUserCreateRequest {
    name: string;
    email: string;
    password: string;
}

interface IUserCreateResponse {
    id: number;
    name: string;
    email: string;
    createdAt: string;
}

const createUser = (async (userData: IUserCreateRequest): Promise<IUserCreateResponse> => {
    try {
        const response = await axios.post('/user', userData);

        return response.data;
    } catch (error) {
        throw error;
    }
});
```

## Обработка ошибок в API
``` ts
const fetchUserData = (async (userId: string): Promise<User | null> => {
    try {
        const response = await axios.get(`/user/${userId}`);

        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error))
        {
            console.error(`Error fetching user ${userId}:`, error.response?.status, error.message);
        }
        else
        {
            console.error('Unexpected error:', error);
        }

        return null;
    }
});
```

## Структура тестов
``` ts
describe('User API methods', (() => {
    test('should create user successfully', (async () => {
        const userData = {
            name: 'Test User',
            email: 'test@example.com',
            password: 'password123'
        };
        
        const result = await user.post(userData);

        expect(result).toHaveProperty('id');
        expect(result.name).toBe(userData.name);
    }));
}));
```

## Типизация для массивов и opcionals
``` ts
interface IUser {
    id: number;
    name: string;
    email?: string; // Optional property
    roles: string[]; // Array of strings
    preferences?: Record<string, any>; // Optional dictionary
}

const getUsers = (async (): Promise<IUser[]> => {
    const response = await axios.get('/users');

    return response.data;
});
```

## Паттерн обработки ответов API
``` ts
interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    code?: number;
}

const handleApiResponse = (async <T>(request: Promise< AxiosResponse<T>>): Promise<ApiResponse<T>> => {
    try {
        const response = await request;

        return {
            success: true,
            data: response.data
        };
    } catch (error) {
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
            code: error.response?.status
        };
    }
});
```

## Рекомендации по типизации в тестах
``` ts
// В тестах для явной типизации
const userTestData: IUserCreateRequest = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123'
};

// При работе с асинхронными данными
let users: IUser[] = [];
const fetchedUsers = await user.getAll() as IUser[];
```

## Константы и переменые
    Константы и переменые должны быть с отступом от блока кода и от return в одну строчку
``` ts
const some_func = (() => {
    const res_1 = 1;
    let res_2 = 2;

    if (res_1 == 1)
    {
        return res_2;
    }
    else if (res_2 == 1)
    {
        return res_1;
    }

    const res_3 = 3;

    return res_3;
})
```