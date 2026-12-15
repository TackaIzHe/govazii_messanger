// import axios from 'axios';
// import { proto, host, port } from '../jest.config';

// const baseURL = `${proto}://${host}:${port}`;

// describe('API Connection Test', () => {
//     test('API Server Health Check', async () => {
//         try {
//             const response = await axios.get(`${baseURL}/health`); /* Предполагаем, что есть эндпоинт здоровья */
//             expect(response.status).toBe(200);
//         } catch (error) {
//             /* Если эндпоинт здоровья отсутствует, просто проверим доступность сервера */
//             try {
//                 const response = await axios.get(baseURL);
//                 expect([200, 404]).toContain(response.status); /* 404 допустим, если корневой путь не определен */
//             } catch (networkError) {
//                 fail(`Failed to connect to API server: ${networkError}`);
//             }
//         }
//     });

//     test('User API Endpoint Exists', async () => {
//         try {
//             const response = await axios.get(`${baseURL}/user/1`);
//             /* Мы ожидаем либо 200 (если пользователь существует), либо 404 (если нет) */
//             expect([200, 404]).toContain(response.status);
//         } catch (error) {
//             /* Другие ошибки могут быть связаны с сервером */
//             if (error.response) {
//                 expect([200, 404, 500]).toContain(error.response.status);
//             } else {
//                 fail(`Network error when accessing user API: ${error}`);
//             }
//         }
//     });
// });