import { port, proto, host } from "../../jest.config"
import axios from "axios"
import {
    IMessage_post_request,
    IMessage_post_response,
    IMessage_get_response,
    IMessage_get_all_response,
    IMessage_put_request,
    IMessage_put_response,
    IMessage_del_response
} from "./header"

const url = `${proto}://${host}:${port}`;

/**
 * Отправка нового сообщения
 * @param messageData - Данные сообщения
 * @param token - Токен сессии
 * @returns Результат отправки сообщения
 */
const post = (async (messageData: IMessage_post_request, token: string): Promise<IMessage_post_response> => {
    try {
        const response = await axios.post(`${url}/message`, messageData, {
            headers: {
                'Cookie': `Session=${token}`
            }
        });
        return response.data;
    }
    catch (error: any) {
        console.error('Error sending message:', error.message);
        throw error;
    }
});

/**
 * Получение сообщения по ID
 * @param id - Идентификатор сообщения
 * @param token - Токен сессии
 * @returns Данные сообщения
 */
const get = (async (id: number, token: string): Promise<IMessage_get_response> => {
    try {
        const response = await axios.get(`${url}/message/${id}`, {
            headers: {
                'Cookie': `Session=${token}`
            }
        });
        return response.data;
    }
    catch (error: any) {
        console.error(`Error fetching message with id ${id}:`, error.message);
        throw error;
    }
});

/**
 * Получение всех сообщений в чате
 * @param chatId - Идентификатор чата
 * @param token - Токен сессии
 * @returns Список сообщений
 */
const getAll = (async (chatId: number, token: string): Promise<IMessage_get_all_response[]> => {
    try {
        const response = await axios.get(`${url}/message/chat/${chatId}`, {
            headers: {
                'Cookie': `Session=${token}`
            }
        });
        return response.data;
    }
    catch (error: any) {
        console.error(`Error fetching all messages for chat ${chatId}:`, error.message);
        throw error;
    }
});

/**
 * Изменение текста сообщения
 * @param id - Идентификатор сообщения
 * @param text - Новый текст
 * @param token - Токен сессии
 * @returns Результат изменения
 */
const put = (async (id: number, text: string, token: string): Promise<IMessage_put_response> => {
    try {
        const response = await axios.put(`${url}/message/${id}`, { text }, {
            headers: {
                'Cookie': `Session=${token}`
            }
        });
        return response.data;
    }
    catch (error: any) {
        console.error('Error updating message:', error.message);
        throw error;
    }
});

/**
 * Удаление сообщения
 * @param id - Идентификатор сообщения
 * @param token - Токен сессии
 * @returns Результат удаления
 */
const del = (async (id: number, token: string): Promise<IMessage_del_response> => {
    try {
        const response = await axios.delete(`${url}/message/${id}`, {
            headers: {
                'Cookie': `Session=${token}`
            }
        });
        return response.data;
    }
    catch (error: any) {
        console.error(`Error deleting message with id ${id}:`, error.message);
        throw error;
    }
});

export {
    post,
    get,
    getAll,
    put,
    del
}