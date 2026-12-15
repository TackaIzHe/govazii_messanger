// import { post, get, getAll, setName, addUser, del } from './methods/chat';
// import {
//     IChat_post_request,
//     IChat_get_response,
//     IChat_get_all_response,
//     IChat_set_name_response,
//     IChat_add_user_response,
//     IChat_del_response
// } from './methods/header';

// describe('Chat API Tests', () => {
//     let authToken: string | null = null;
//     let chatId: number | null = null;

//     /* Тест создания чата */
//     test('Create new chat', async () => {
//         const chatData: IChat_post_request = {
//             name: 'Test Chat',
//             userIds: []
//         };
        
//         /* Проверяем, что authToken был установлен */
//         if (authToken !== null && authToken !== undefined) {
//             try {
//                 const response: IChat_post_response = await post(chatData, authToken);
//                 expect(response).toHaveProperty('id');
//                 expect(response).toHaveProperty('message');
//                 chatId = response.id;
//             } catch (error) {
//                 fail(`Failed to create chat: ${error}`);
//             }
//         } else {
//             /* Пропускаем тест, если authToken не был установлен */
//             console.warn('Skipping create chat test - no auth token available');
//         }
//     });

//     /* Тест получения чата по ID */
//     test('Get chat by ID', async () => {
//         /* Проверяем, что chatId и authToken были установлены */
//         if (chatId !== null && chatId !== undefined && authToken !== null && authToken !== undefined) {
//             try {
//                 const chat: IChat_get_response = await get(chatId, authToken);
//                 expect(chat).toHaveProperty('id');
//                 expect(chat).toHaveProperty('name');
//                 expect(chat).toHaveProperty('avatar');
//                 expect(chat).toHaveProperty('users');
//             } catch (error) {
//                 fail(`Failed to get chat by ID: ${error}`);
//             }
//         } else {
//             /* Пропускаем тест, если chatId или authToken не были установлены */
//             console.warn('Skipping get chat by ID test - no chat ID or auth token available');
//         }
//     });

//     /* Тест получения всех чатов */
//     test('Get all chats', async () => {
//         /* Проверяем, что authToken был установлен */
//         if (authToken !== null && authToken !== undefined) {
//             try {
//                 const chats: IChat_get_all_response[] = await getAll(authToken);
//                 expect(Array.isArray(chats)).toBe(true);
//             } catch (error) {
//                 fail(`Failed to get all chats: ${error}`);
//             }
//         } else {
//             /* Пропускаем тест, если authToken не был установлен */
//             console.warn('Skipping get all chats test - no auth token available');
//         }
//     });

//     /* Тест изменения названия чата */
//     test('Set chat name', async () => {
//         /* Проверяем, что chatId и authToken были установлены */
//         if (chatId !== null && chatId !== undefined && authToken !== null && authToken !== undefined) {
//             try {
//                 const response: IChat_set_name_response = await setName(chatId, 'Updated Chat Name', authToken);
//                 expect(response).toHaveProperty('message');
//             } catch (error) {
//                 fail(`Failed to set chat name: ${error}`);
//             }
//         } else {
//             /* Пропускаем тест, если chatId или authToken не были установлены */
//             console.warn('Skipping set chat name test - no chat ID or auth token available');
//         }
//     });

//     /* Тест добавления пользователя в чат */
//     test('Add user to chat', async () => {
//         /*
//          * Реализация зависит от наличия других пользователей в системе
//          * if (chatId && authToken) {
//          *     try {
//          *         const response = await addUser(chatId, userId, authToken);
//          *         expect(response.message).toBe('Пользователь добавлен в чат');
//          *     } catch (error) {
//          *         fail(`Failed to add user to chat: ${error}`);
//          *     }
//          * }
//          */
//     });

//     /* Тест удаления чата */
//     test('Delete chat', async () => {
//         /* Проверяем, что chatId и authToken были установлены */
//         if (chatId !== null && chatId !== undefined && authToken !== null && authToken !== undefined) {
//             try {
//                 const response: IChat_del_response = await del(chatId, authToken);
//                 expect(response).toHaveProperty('message');
//             } catch (error) {
//                 fail(`Failed to delete chat: ${error}`);
//             }
//         } else {
//             /* Пропускаем тест, если chatId или authToken не были установлены */
//             console.warn('Skipping delete chat test - no chat ID or auth token available');
//         }
//     });
// });