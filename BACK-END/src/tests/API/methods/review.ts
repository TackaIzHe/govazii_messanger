import { port, proto, host } from "../../jest.config"
import axios from "axios"
import {
    IReview_post_request,
    IReview_post_response,
    IReview_get_response,
    IReview_get_all_response,
    IReview_put_request,
    IReview_put_response,
    IReview_del_response
} from "./header"

const url = `${proto}://${host}:${port}`;

/**
 * Добавление отзыва
 * @param reviewData - Данные отзыва
 * @param token - Токен сессии
 * @returns Результат добавления отзыва
 */
const post = (async (reviewData: IReview_post_request, token: string): Promise<IReview_post_response> => {
    try {
        const response = await axios.post(`${url}/review`, reviewData, {
            headers: {
                'Cookie': `Session=${token}`
            }
        });
        return response.data;
    }
    catch (error: any) {
        console.error('Error adding review:', error.message);
        throw error;
    }
});

/**
 * Получение отзыва по ID
 * @param id - Идентификатор отзыва
 * @param token - Токен сессии
 * @returns Данные отзыва
 */
const get = (async (id: number, token: string): Promise<IReview_get_response> => {
    try {
        const response = await axios.get(`${url}/review/${id}`, {
            headers: {
                'Cookie': `Session=${token}`
            }
        });
        return response.data;
    }
    catch (error: any) {
        console.error(`Error fetching review with id ${id}:`, error.message);
        throw error;
    }
});

/**
 * Получение всех отзывов
 * @param token - Токен сессии
 * @returns Список отзывов
 */
const getAll = (async (token: string): Promise<IReview_get_all_response[]> => {
    try {
        const response = await axios.get(`${url}/review`, {
            headers: {
                'Cookie': `Session=${token}`
            }
        });
        return response.data;
    }
    catch (error: any) {
        console.error('Error fetching all reviews:', error.message);
        throw error;
    }
});

/**
 * Изменение текста отзыва
 * @param id - Идентификатор отзыва
 * @param text - Новый текст
 * @param token - Токен сессии
 * @returns Результат изменения
 */
const put = (async (id: number, text: string, token: string): Promise<IReview_put_response> => {
    try {
        const response = await axios.put(`${url}/review/${id}`, { text }, {
            headers: {
                'Cookie': `Session=${token}`
            }
        });
        return response.data;
    }
    catch (error: any) {
        console.error('Error updating review:', error.message);
        throw error;
    }
});

/**
 * Удаление отзыва
 * @param id - Идентификатор отзыва
 * @param token - Токен сессии
 * @returns Результат удаления
 */
const del = (async (id: number, token: string): Promise<IReview_del_response> => {
    try {
        const response = await axios.delete(`${url}/review/${id}`, {
            headers: {
                'Cookie': `Session=${token}`
            }
        });
        return response.data;
    }
    catch (error: any) {
        console.error(`Error deleting review with id ${id}:`, error.message);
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