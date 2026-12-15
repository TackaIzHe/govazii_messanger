import { port, proto, host } from "../../jest.config"
import axios from "axios"
import {
    IReaction_post_request,
    IReaction_post_response,
    IReaction_get_response,
    IReaction_get_all_response,
    IReaction_put_request,
    IReaction_put_response,
    IReaction_del_response
} from "./header"

const url = `${proto}://${host}:${port}`;

/**
 * Добавление реакции к сообщению
 * @param reactionData - Данные реакции
 * @param token - Токен сессии
 * @returns Результат добавления реакции
 */
const post = (async (reactionData: IReaction_post_request, token: string): Promise<IReaction_post_response> => {
    try {
        const response = await axios.post(`${url}/reaction`, reactionData, {
            headers: {
                'Cookie': `Session=${token}`
            }
        });
        return response.data;
    }
    catch (error: any) {
        console.error('Error adding reaction:', error.message);
        throw error;
    }
});

/**
 * Получение реакции по ID
 * @param id - Идентификатор реакции
 * @param token - Токен сессии
 * @returns Данные реакции
 */
const get = (async (id: number, token: string): Promise<IReaction_get_response> => {
    try {
        const response = await axios.get(`${url}/reaction/${id}`, {
            headers: {
                'Cookie': `Session=${token}`
            }
        });
        return response.data;
    }
    catch (error: any) {
        console.error(`Error fetching reaction with id ${id}:`, error.message);
        throw error;
    }
});

/**
 * Получение всех реакций на сообщение
 * @param messageId - Идентификатор сообщения
 * @param token - Токен сессии
 * @returns Список реакций
 */
const getAll = (async (messageId: number, token: string): Promise<IReaction_get_all_response[]> => {
    try {
        const response = await axios.get(`${url}/reaction/message/${messageId}`, {
            headers: {
                'Cookie': `Session=${token}`
            }
        });
        return response.data;
    }
    catch (error: any) {
        console.error(`Error fetching all reactions for message ${messageId}:`, error.message);
        throw error;
    }
});

/**
 * Изменение типа реакции
 * @param id - Идентификатор реакции
 * @param type - Новый тип реакции
 * @param token - Токен сессии
 * @returns Результат изменения
 */
const put = (async (id: number, type: string, token: string): Promise<IReaction_put_response> => {
    try {
        const response = await axios.put(`${url}/reaction/${id}`, { type }, {
            headers: {
                'Cookie': `Session=${token}`
            }
        });
        return response.data;
    }
    catch (error: any) {
        console.error('Error updating reaction:', error.message);
        throw error;
    }
});

/**
 * Удаление реакции
 * @param id - Идентификатор реакции
 * @param token - Токен сессии
 * @returns Результат удаления
 */
const del = (async (id: number, token: string): Promise<IReaction_del_response> => {
    try {
        const response = await axios.delete(`${url}/reaction/${id}`, {
            headers: {
                'Cookie': `Session=${token}`
            }
        });
        return response.data;
    }
    catch (error: any) {
        console.error(`Error deleting reaction with id ${id}:`, error.message);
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