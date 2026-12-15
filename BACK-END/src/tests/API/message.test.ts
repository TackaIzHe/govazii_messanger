// import { post, get, getAll, put, del } from './methods/message';
// import {
//     IMessage_post_request,
//     IMessage_get_response,
//     IMessage_get_all_response,
//     IMessage_put_request,
//     IMessage_put_response,
//     IMessage_del_response
// } from './methods/header';

// describe('Message API Tests', () => {
//     let authToken: string | null = null;
//     let messageId: number | null = null;
//     let chatId: number | null = null;

//     /* Тест отправки сообщения */
//     test('Send new message', async () => {
//         /* Проверяем, что chatId был установлен */
//         if (chatId !== null && chatId !== undefined) {
//             const messageData: IMessage_post_request = {
//                 chatId: chatId,
//                 text: 'Test message'
//             };
            
//             /* Проверяем, что authToken был установлен */
//             if (authToken !== null && authToken !== undefined) {
//                 try {
//                     const response: IMessage_post_response = await post(messageData, authToken);
//                     expect(response).toHaveProperty('id');
//                     expect(response).toHaveProperty('message');
//                     messageId = response.id;
//                 } catch (error) {
//                     fail(`Failed to send message: ${error}`);
//                 }
//             } else {
//                 /* Пропускаем тест, если authToken не был установлен */
//                 console.warn('Skipping send message test - no auth token available');
//             }
//         } else {
//             /* Пропускаем тест, если chatId не был установлен */
//             console.warn('Skipping send message test - no chat ID available');
//         }
//     });

//     /* Тест получения сообщения по ID */
//     test('Get message by ID', async () => {
//         /* Проверяем, что messageId и authToken были установлены */
//         if (messageId !== null && messageId !== undefined && authToken !== null && authToken !== undefined) {
//             try {
//                 const message: IMessage_get_response = await get(messageId, authToken);
//                 expect(message).toHaveProperty('id');
//                 expect(message).toHaveProperty('text');
//                 expect(message).toHaveProperty('userId');
//                 expect(message).toHaveProperty('timestamp');
//             } catch (error) {
//                 fail(`Failed to get message by ID: ${error}`);
//             }
//         } else {
//             /* Пропускаем тест, если messageId или authToken не были установлены */
//             console.warn('Skipping get message by ID test - no message ID or auth token available');
//         }
//     });

//     /* Тест получения всех сообщений в чате */
//     test('Get all messages in chat', async () => {
//         /* Проверяем, что chatId и authToken были установлены */
//         if (chatId !== null && chatId !== undefined && authToken !== null && authToken !== undefined) {
//             try {
//                 const messages: IMessage_get_all_response[] = await getAll(chatId, authToken);
//                 expect(Array.isArray(messages)).toBe(true);
//             } catch (error) {
//                 fail(`Failed to get all messages: ${error}`);
//             }
//         } else {
//             /* Пропускаем тест, если chatId или authToken не были установлены */
//             console.warn('Skipping get all messages test - no chat ID or auth token available');
//         }
//     });

//     /* Тест изменения текста сообщения */
//     test('Update message text', async () => {
//         /* Проверяем, что messageId и authToken были установлены */
//         if (messageId !== null && messageId !== undefined && authToken !== null && authToken !== undefined) {
//             try {
//                 const response: IMessage_put_response = await put(messageId, 'Updated message text', authToken);
//                 expect(response).toHaveProperty('message');
//             } catch (error) {
//                 fail(`Failed to update message: ${error}`);
//             }
//         } else {
//             /* Пропускаем тест, если messageId или authToken не были установлены */
//             console.warn('Skipping update message test - no message ID or auth token available');
//         }
//     });

//     /* Тест удаления сообщения */
//     test('Delete message', async () => {
//         /* Проверяем, что messageId и authToken были установлены */
//         if (messageId !== null && messageId !== undefined && authToken !== null && authToken !== undefined) {
//             try {
//                 const response: IMessage_del_response = await del(messageId, authToken);
//                 expect(response).toHaveProperty('message');
//             } catch (error) {
//                 fail(`Failed to delete message: ${error}`);
//             }
//         } else {
//             /* Пропускаем тест, если messageId или authToken не были установлены */
//             console.warn('Skipping delete message test - no message ID or auth token available');
//         }
//     });
// });