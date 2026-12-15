// import { connect, emit, on, disconnect, ISocketConnection } from './methods/socket';

// describe('Socket API Tests', () => {
//     let socket: ISocketConnection | null = null;

//     /* Тест подключения к сокету */
//     test('Connect to socket', async () => {
//         try {
//             socket = connect();
//             expect(socket).toBeDefined();
//             expect(socket.connected).toBe(true);
//         } catch (error) {
//             fail(`Failed to connect to socket: ${error}`);
//         }
//     });

//     /* Тест отправки сообщения через сокет */
//     test('Emit message through socket', async () => {
//         if (socket !== null && socket !== undefined) {
//             try {
//                 // Проверяем, что сокет подключен
//                 expect(socket.connected).toBe(true);
                
//                 // Отправляем тестовое сообщение
//                 emit(socket, 'test_event', { message: 'Hello, world!' });
                
//                 // Если мы дошли до этой точки, значит отправка прошла успешно
//                 expect(true).toBe(true);
//             } catch (error) {
//                 fail(`Failed to emit message through socket: ${error}`);
//             }
//         } else {
//             /* Пропускаем тест, если сокет не был подключен */
//             console.warn('Skipping emit message test - no socket connection available');
//         }
//     });

//     /* Тест подписки на событие через сокет */
//     test('Subscribe to event through socket', async () => {
//         if (socket !== null && socket !== undefined) {
//             try {
//                 // Подписываемся на тестовое событие
//                 on(socket, 'test_response', (data: any) => {
//                     expect(data).toBeDefined();
//                 });
                
//                 // Если мы дошли до этой точки, значит подписка прошла успешно
//                 expect(true).toBe(true);
//             } catch (error) {
//                 fail(`Failed to subscribe to event through socket: ${error}`);
//             }
//         } else {
//             /* Пропускаем тест, если сокет не был подключен */
//             console.warn('Skipping subscribe to event test - no socket connection available');
//         }
//     });

//     /* Тест отключения от сокета */
//     test('Disconnect from socket', async () => {
//         if (socket !== null && socket !== undefined) {
//             try {
//                 disconnect(socket);
//                 // Проверяем, что сокет отключен
//                 expect(socket.disconnected).toBe(true);
//             } catch (error) {
//                 fail(`Failed to disconnect from socket: ${error}`);
//             }
//         } else {
//             /* Пропускаем тест, если сокет не был подключен */
//             console.warn('Skipping disconnect test - no socket connection available');
//         }
//     });
// });