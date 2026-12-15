// import { post, get, getAll, put, del } from './methods/review';
// import {
//     IReview_post_request,
//     IReview_get_response,
//     IReview_get_all_response,
//     IReview_put_request,
//     IReview_put_response,
//     IReview_del_response
// } from './methods/header';

// describe('Review API Tests', () => {
//     let authToken: string | null = null;
//     let reviewId: number | null = null;

//     /* Тест добавления отзыва */
//     test('Add review', async () => {
//         const reviewData: IReview_post_request = {
//             text: 'Great service!',
//             rating: 5
//         };
        
//         /* Проверяем, что authToken был установлен */
//         if (authToken !== null && authToken !== undefined) {
//             try {
//                 const response: IReview_post_response = await post(reviewData, authToken);
//                 expect(response).toHaveProperty('id');
//                 expect(response).toHaveProperty('message');
//                 reviewId = response.id;
//             } catch (error) {
//                 fail(`Failed to add review: ${error}`);
//             }
//         } else {
//             /* Пропускаем тест, если authToken не был установлен */
//             console.warn('Skipping add review test - no auth token available');
//         }
//     });

//     /* Тест получения отзыва по ID */
//     test('Get review by ID', async () => {
//         /* Проверяем, что reviewId и authToken были установлены */
//         if (reviewId !== null && reviewId !== undefined && authToken !== null && authToken !== undefined) {
//             try {
//                 const review: IReview_get_response = await get(reviewId, authToken);
//                 expect(review).toHaveProperty('id');
//                 expect(review).toHaveProperty('text');
//                 expect(review).toHaveProperty('rating');
//                 expect(review).toHaveProperty('userId');
//                 expect(review).toHaveProperty('timestamp');
//             } catch (error) {
//                 fail(`Failed to get review by ID: ${error}`);
//             }
//         } else {
//             /* Пропускаем тест, если reviewId или authToken не были установлены */
//             console.warn('Skipping get review by ID test - no review ID or auth token available');
//         }
//     });

//     /* Тест получения всех отзывов */
//     test('Get all reviews', async () => {
//         /* Проверяем, что authToken был установлен */
//         if (authToken !== null && authToken !== undefined) {
//             try {
//                 const reviews: IReview_get_all_response[] = await getAll(authToken);
//                 expect(Array.isArray(reviews)).toBe(true);
//             } catch (error) {
//                 fail(`Failed to get all reviews: ${error}`);
//             }
//         } else {
//             /* Пропускаем тест, если authToken не был установлен */
//             console.warn('Skipping get all reviews test - no auth token available');
//         }
//     });

//     /* Тест изменения текста отзыва */
//     test('Update review text', async () => {
//         /* Проверяем, что reviewId и authToken были установлены */
//         if (reviewId !== null && reviewId !== undefined && authToken !== null && authToken !== undefined) {
//             try {
//                 const response: IReview_put_response = await put(reviewId, 'Excellent service!', authToken);
//                 expect(response).toHaveProperty('message');
//             } catch (error) {
//                 fail(`Failed to update review: ${error}`);
//             }
//         } else {
//             /* Пропускаем тест, если reviewId или authToken не были установлены */
//             console.warn('Skipping update review test - no review ID or auth token available');
//         }
//     });

//     /* Тест удаления отзыва */
//     test('Delete review', async () => {
//         /* Проверяем, что reviewId и authToken были установлены */
//         if (reviewId !== null && reviewId !== undefined && authToken !== null && authToken !== undefined) {
//             try {
//                 const response: IReview_del_response = await del(reviewId, authToken);
//                 expect(response).toHaveProperty('message');
//             } catch (error) {
//                 fail(`Failed to delete review: ${error}`);
//             }
//         } else {
//             /* Пропускаем тест, если reviewId или authToken не были установлены */
//             console.warn('Skipping delete review test - no review ID or auth token available');
//         }
//     });
// });