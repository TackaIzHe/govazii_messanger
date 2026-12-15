import { port, proto, host } from "../../jest.config"
import io from "socket.io-client"

// Интерфейс для сокетного соединения
interface ISocketConnection {
    connected: boolean;
    disconnected: boolean;
    emit(event: string, data: any): void;
    on(event: string, callback: Function): void;
    disconnect(): void;
}

const url = `${proto}://${host}:${port}`;

/**
 * Подключение к сокету
 * @returns Сокетное соединение
 */
const connect = ((): ISocketConnection => {
    try {
        const socket = io(url, {
            transports: ['websocket'],
            withCredentials: true
        });
        return socket;
    }
    catch (error: any) {
        console.error('Error connecting to socket:', error.message);
        throw error;
    }
});

/**
 * Отправка сообщения через сокет
 * @param socket - Сокетное соединение
 * @param event - Событие
 * @param data - Данные
 */
const emit = ((socket: ISocketConnection, event: string, data: any): void => {
    try {
        socket.emit(event, data);
    }
    catch (error: any) {
        console.error(`Error emitting event ${event}:`, error.message);
        throw error;
    }
});

/**
 * Подписка на событие через сокет
 * @param socket - Сокетное соединение
 * @param event - Событие
 * @param callback - Обработчик события
 */
const on = ((socket: ISocketConnection, event: string, callback: Function): void => {
    try {
        socket.on(event, callback);
    }
    catch (error: any) {
        console.error(`Error subscribing to event ${event}:`, error.message);
        throw error;
    }
});

/**
 * Отключение от сокета
 * @param socket - Сокетное соединение
 */
const disconnect = ((socket: ISocketConnection): void => {
    try {
        socket.disconnect();
    }
    catch (error: any) {
        console.error('Error disconnecting from socket:', error.message);
        throw error;
    }
});

export {
    connect,
    emit,
    on,
    disconnect,
    ISocketConnection
}