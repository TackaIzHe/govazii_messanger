import { port, proto, host } from "../../jest.config"
import axios from "axios"
import {
    IUser_get_response,
    IUser_get_all_response,
    IUser_register_request,
    IUser_set_name_response,
    IUser_set_ava_response,
    IUser_delete_response,
    IUser_register_response,
    IUser_login_request,
    IUser_get_auth_info_response,
    IUser_change_password_request,
    IUser_change_password_response,
    IUser_login_response
} from "./header"

const url = `${proto}://${host}:${port}`;

const parse_user_info = ((cookie: string):number => {
    let user_info = cookie.split(';')[0]?.split('=')[1];
    if (user_info)
        user_info = decodeURIComponent(user_info)
    user_info = user_info?.slice(2);
    
    if (user_info)
        return JSON.parse(user_info).id

    return 1;
})

/**
 * Получение пользователя по ID
 * @param id - Идентификатор пользователя
 * @returns Данные пользователя
 */
const get = (async (id: number): Promise<IUser_get_response> => {
    try {
        console.log(id)
        const response = await axios.get(`${url}/user/${id}`);
        console.log(response.data)
        return response.data;
    }
    catch (error: any) {
        console.error(`Error fetching user with id ${id}:`, error.message);
        throw error;
    }
});

/**
 * Получение всех пользователей
 * @returns Список пользователей
 */
const getAll = (async (): Promise<IUser_get_all_response[]> => {
    try {
        const response = await axios.get(`${url}/user`);
        console.log(response.data)
        return response.data;
    }
    catch (error: any) {
        console.error('Error fetching all users:', error.message);
        throw error;
    }
});

/**
 * Регистрация нового пользователя
 * @param userData - Данные пользователя
 * @returns Результат регистрации
 */
const register = (async (userData: IUser_register_request): Promise<IUser_register_response> => {
    try {
        const response = await axios.post(`${url}/user/register`, userData, {withCredentials: true});
        
        console.log(response.data)
        return response.data;
    }
    catch (error: any) {
        console.error('Error registering user:', error.message);
        throw error;
    }
});

/**
 * Вход пользователя в систему
 * @param credentials - Учетные данные пользователя
 * @returns Результат входа и токен сессии
 */
const login = (async (credentials: IUser_login_request): Promise<IUser_login_response> => {
    try {
        const response = await axios.post(`${url}/user/loggin`, credentials);
        // console.log(Array(response.headers["set-cookie"]))
        const format_res: IUser_login_response = {
            message: response.data as string,
            cookie: ""
        }

        if (response.headers["set-cookie"])
        {
            response.headers["set-cookie"].map((cookie) => {
                format_res.cookie = cookie;
            })
        }
        console.log(format_res)
        return format_res;
    }
    catch (error: any) {
        console.error('Error logging in user:', error.message);
        throw error;
    }
});

/**
 * Изменение имени пользователя
 * @param name - Новое имя
 * @param token - Токен сессии
 * @returns Результат изменения
 */
const setName = (async (name: string, token: string): Promise<IUser_set_name_response> => {
    try {
        const response = await axios.put(`${url}/user/set_name`, { name }, {
            headers: {
                'Cookie': token
            }
        });
        console.log(response.data)
        return response.data;
    }
    catch (error: any) {
        console.error('Error setting user name:', error.message);
        throw error;
    }
});

/**
 * Изменение аватара пользователя
 * @param avaFile - Файл аватара
 * @param token - Токен сессии
 * @returns Результат изменения
 */
const setAva = (async (avaFile: any, token: string): Promise<IUser_set_ava_response> => {
    try {
        const formData = new FormData();
        formData.append('ava', avaFile);
        
        const response = await axios.put(`${url}/user/set_ava`, formData, {
            headers: {
                'Cookie': `Session=${token}`,
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    }
    catch (error: any) {
        console.error('Error setting user avatar:', error.message);
        throw error;
    }
});

/**
 * Удаление пользователя
 * @param token - Токен сессии
 * @returns Результат удаления
 */
const deleteUser = (async (token: string): Promise<IUser_delete_response> => {
    try {
        const response = await axios.delete(`${url}/user`, {
            headers: {
                'Cookie': token
            }
        });
        console.log(response.data)
        return response.data;
    }
    catch (error: any) {
        console.error('Error deleting user:', error.message);
        throw error;
    }
});

/**
 * Получение информации об авторизованном пользователе
 * @param token - Токен сессии
 * @returns Информация о пользователе
 */
const getAuthUserInfo = (async (token: string): Promise<IUser_get_auth_info_response> => {
    try {
        console.log(token)
        const response = await axios.get(`${url}/user/get/auth_user`, {
            headers: {
                'Cookie': token
            }
        });

        const format_res: IUser_get_auth_info_response = {
            message: response.data as string,
            cookie: ""
        }
        
        if (response.headers["set-cookie"])
        {
            response.headers["set-cookie"].map((cookie) => {
                format_res.cookie = cookie
            })
        }
        console.log(format_res)
        return format_res;
    }
    catch (error: any) {
        console.error('Error getting auth info:', error.message);
        throw error;
    }
});

/**
 * Изменение пароля пользователя
 * @param passwords - Старый и новый пароли
 * @param token - Токен сессии
 * @returns Результат изменения пароля
 */
const changePassword = (async (passwords: IUser_change_password_request, token: string): Promise<IUser_change_password_response> => {
    try {
        const response = await axios.post(`${url}/user/chang_password`, passwords, {
            headers: {
                'Cookie': token
            }
        });
        console.log(response.data)
        return response.data;
    }
    catch (error: any) {
        console.error('Error changing password:', error.message);
        throw error;
    }
});

export {
    get,
    getAll,
    register,
    login,
    setName,
    setAva,
    deleteUser,
    getAuthUserInfo,
    changePassword,
    parse_user_info
}