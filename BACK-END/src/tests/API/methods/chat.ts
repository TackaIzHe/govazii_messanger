import { port, proto, host } from "../../jest.config"
import axios from "axios"
import {
    IChat_post_request,
    IChat_post_response,
    IChat_get_response,
    IChat_get_all_response,
    IChat_set_name_request,
    IChat_set_name_response,
    IChat_add_user_response,
    IChat_del_response
} from "./header"

const url = `${proto}://${host}:${port}`;

/**
 * Создание нового чата
 * @param chatData - Данные чата
 * @param token - Токен сессии
 * @returns Результат создания чата
 */
const post = (async (chatData: IChat_post_request, token: string): Promise<IChat_post_response> => {
    try {
        const response = await axios.post(`${url}/chat`, chatData, {
            headers: {
                'Cookie': `Session=${token}`
            }
        });
        return response.data;
    }
    catch (error: any) {
        console.error('Error creating chat:', error.message);
        throw error;
    }
});

/**
 * Получение чата по ID
 * @param id - Идентификатор чата
 * @param token - Токен сессии
 * @returns Данные чата
 */
const get = (async (id: number, token: string): Promise<IChat_get_response> => {
    try {
        const response = await axios.get(`${url}/chat/${id}`, {
            headers: {
                'Cookie': `Session=${token}`
            }
        });
        return response.data;
    }
    catch (error: any) {
        console.error(`Error fetching chat with id ${id}:`, error.message);
        throw error;
    }
});

/**
 * Получение всех чатов пользователя
 * @param token - Токен сессии
 * @returns Список чатов
 */
const getAll = (async (token: string): Promise<IChat_get_all_response[]> => {
    try {
        const response = await axios.get(`${url}/chat`, {
            headers: {
                'Cookie': `Session=${token}`
            }
        });
        return response.data;
    }
    catch (error: any) {
        console.error('Error fetching all chats:', error.message);
        throw error;
    }
});

/**
 * Изменение названия чата
 * @param id - Идентификатор чата
 * @param name - Новое название
 * @param token - Токен сессии
 * @returns Результат изменения
 */
const setName = (async (id: number, name: string, token: string): Promise<IChat_set_name_response> => {
    try {
        const response = await axios.put(`${url}/chat/${id}/set_name`, { name }, {
            headers: {
                'Cookie': `Session=${token}`
            }
        });
        return response.data;
    }
    catch (error: any) {
        console.error('Error setting chat name:', error.message);
        throw error;
    }
});

/**
 * Добавление пользователя в чат
 * @param chatId - Идентификатор чата
 * @param userId - Идентификатор пользователя
 * @param token - Токен сессии
 * @returns Результат добавления
 */
const addUser = (async (chatId: number, userId: number, token: string): Promise<IChat_add_user_response> => {
    try {
        const response = await axios.post(`${url}/chat/${chatId}/add_user/${userId}`, {}, {
            headers: {
                'Cookie': `Session=${token}`
            }
        });
        return response.data;
    }
    catch (error: any) {
        console.error('Error adding user to chat:', error.message);
        throw error;
    }
});

/**
 * Удаление чата
 * @param id - Идентификатор чата
 * @param token - Токен сессии
 * @returns Результат удаления
 */
const del = (async (id: number, token: string): Promise<IChat_del_response> => {
    try {
        const response = await axios.delete(`${url}/chat/${id}`, {
            headers: {
                'Cookie': `Session=${token}`
            }
        });
        return response.data;
    }
    catch (error: any) {
        console.error(`Error deleting chat with id ${id}:`, error.message);
        throw error;
    }
});

export {
    post,
    get,
    getAll,
    setName,
    addUser,
    del
}