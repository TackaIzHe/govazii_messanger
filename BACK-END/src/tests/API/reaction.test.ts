// import { post, get, getAll, put, del } from './methods/reaction';
// import {
//     IReaction_post_request,
//     IReaction_get_response,
//     IReaction_get_all_response,
//     IReaction_put_request,
//     IReaction_put_response,
//     IReaction_del_response
// } from './methods/header';

// describe('Reaction API Tests', () => {
//     let authToken: string | null = null;
//     let reactionId: number | null = null;
//     let messageId: number | null = null;

//     /* Тест добавления реакции */
//     test('Add reaction to message', async () => {
//         /* Проверяем, что messageId был установлен */
//         if (messageId !== null && messageId !== undefined) {
//             const reactionData: IReaction_post_request = {
//                 messageId: messageId,
//                 type: 'like'
//             };
            
//             /* Проверяем, что authToken был установлен */
//             if (authToken !== null && authToken !== undefined) {
//                 try {
//                     const response: IReaction_post_response = await post(reactionData, authToken);
//                     expect(response).toHaveProperty('id');
//                     expect(response).toHaveProperty('message');
//                     reactionId = response.id;
//                 } catch (error) {
//                     fail(`Failed to add reaction: ${error}`);
//                 }
//             } else {
//                 /* Пропускаем тест, если authToken не был установлен */
//                 console.warn('Skipping add reaction test - no auth token available');
//             }
//         } else {
//             /* Пропускаем тест, если messageId не был установлен */
//             console.warn('Skipping add reaction test - no message ID available');
//         }
//     });

//     /* Тест получения реакции по ID */
//     test('Get reaction by ID', async () => {
//         /* Проверяем, что reactionId и authToken были установлены */
//         if (reactionId !== null && reactionId !== undefined && authToken !== null && authToken !== undefined) {
//             try {
//                 const reaction: IReaction_get_response = await get(reactionId, authToken);
//                 expect(reaction).toHaveProperty('id');
//                 expect(reaction).toHaveProperty('type');
//                 expect(reaction).toHaveProperty('userId');
//                 expect(reaction).toHaveProperty('timestamp');
//             } catch (error) {
//                 fail(`Failed to get reaction by ID: ${error}`);
//             }
//         } else {
//             /* Пропускаем тест, если reactionId или authToken не были установлены */
//             console.warn('Skipping get reaction by ID test - no reaction ID or auth token available');
//         }
//     });

//     /* Тест получения всех реакций на сообщение */
//     test('Get all reactions on message', async () => {
//         /* Проверяем, что messageId и authToken были установлены */
//         if (messageId !== null && messageId !== undefined && authToken !== null && authToken !== undefined) {
//             try {
//                 const reactions: IReaction_get_all_response[] = await getAll(messageId, authToken);
//                 expect(Array.isArray(reactions)).toBe(true);
//             } catch (error) {
//                 fail(`Failed to get all reactions: ${error}`);
//             }
//         } else {
//             /* Пропускаем тест, если messageId или authToken не были установлены */
//             console.warn('Skipping get all reactions test - no message ID or auth token available');
//         }
//     });

//     /* Тест изменения типа реакции */
//     test('Update reaction type', async () => {
//         /* Проверяем, что reactionId и authToken были установлены */
//         if (reactionId !== null && reactionId !== undefined && authToken !== null && authToken !== undefined) {
//             try {
//                 const response: IReaction_put_response = await put(reactionId, 'heart', authToken);
//                 expect(response).toHaveProperty('message');
//             } catch (error) {
//                 fail(`Failed to update reaction: ${error}`);
//             }
//         } else {
//             /* Пропускаем тест, если reactionId или authToken не были установлены */
//             console.warn('Skipping update reaction test - no reaction ID or auth token available');
//         }
//     });

//     /* Тест удаления реакции */
//     test('Delete reaction', async () => {
//         /* Проверяем, что reactionId и authToken были установлены */
//         if (reactionId !== null && reactionId !== undefined && authToken !== null && authToken !== undefined) {
//             try {
//                 const response: IReaction_del_response = await del(reactionId, authToken);
//                 expect(response).toHaveProperty('message');
//             } catch (error) {
//                 fail(`Failed to delete reaction: ${error}`);
//             }
//         } else {
//             /* Пропускаем тест, если reactionId или authToken не были установлены */
//             console.warn('Skipping delete reaction test - no reaction ID or auth token available');
//         }
//     });
// });