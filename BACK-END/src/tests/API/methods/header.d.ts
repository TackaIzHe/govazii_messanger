import { User } from "../../../entity/user"
import { Review } from "../../../entity/review"


/*--------------------------------------- Пользователи --------------------------------*/
interface IUser_get_response {
    id: number;
    name: string;
    ava: string;
    reviews: Review[] | undefined;
}

interface IUser_get_all_response {
    id: number;
    name: string;
    ava: string;
    reviews: Review[] | undefined;
}

interface IUser_register_request {
    name: string;
    email: string;
    password: string;
}

interface IUser_register_response {
    message: string;
}

interface IUser_login_request {
    email: string;
    password: string;
}

interface IUser_cookie {
    session: string;
    auth: string;
}

interface IUser_login_response {
    message: string;
    cookie: string;
}

interface IUser_change_password_request {
    oldPassword: string;
    newPassword: string;
}

interface IUser_change_password_response {
    message: string;
}

interface IUser_set_name_request {
    name: string;
}

interface IUser_set_name_response {
    message: string;
}

interface IUser_set_ava_request {
    ava: any; // Формат данных для загрузки файла
}

interface IUser_set_ava_response {
    message: string;
}

interface IUser_delete_response {
    message: string;
}

interface IUser_get_auth_info_response {
    message: string;
    cookie: string;
}


/*--------------------------------------- Чаты --------------------------------*/
interface IChat_post_request {
    name: string;
    userIds: number[];
}

interface IChat_post_response {
    id: number;
    message: string;
}

interface IChat_get_response {
    id: number;
    name: string;
    avatar: string;
    users: number[];
}

interface IChat_get_all_response {
    id: number;
    name: string;
    avatar: string;
    users: number[];
}

interface IChat_set_name_request {
    name: string;
}

interface IChat_set_name_response {
    message: string;
}

interface IChat_add_user_response {
    message: string;
}

interface IChat_del_response {
    message: string;
}


/*--------------------------------------- Сообщения --------------------------------*/
interface IMessage_post_request {
    chatId: number;
    text: string;
}

interface IMessage_post_response {
    id: number;
    message: string;
}

interface IMessage_get_response {
    id: number;
    text: string;
    userId: number;
    timestamp: string;
}

interface IMessage_get_all_response {
    id: number;
    text: string;
    userId: number;
    timestamp: string;
}

interface IMessage_put_request {
    text: string;
}

interface IMessage_put_response {
    message: string;
}

interface IMessage_del_response {
    message: string;
}


/*--------------------------------------- Реакции --------------------------------*/
interface IReaction_post_request {
    messageId: number;
    type: string;
}

interface IReaction_post_response {
    id: number;
    message: string;
}

interface IReaction_get_response {
    id: number;
    type: string;
    userId: number;
    timestamp: string;
}

interface IReaction_get_all_response {
    id: number;
    type: string;
    userId: number;
    timestamp: string;
}

interface IReaction_put_request {
    type: string;
}

interface IReaction_put_response {
    message: string;
}

interface IReaction_del_response {
    message: string;
}


/*--------------------------------------- Отзывы --------------------------------*/
interface IReview_post_request {
    text: string;
    rating: number;
}

interface IReview_post_response {
    id: number;
    message: string;
}

interface IReview_get_response {
    id: number;
    text: string;
    rating: number;
    userId: number;
    timestamp: string;
}

interface IReview_get_all_response {
    id: number;
    text: string;
    rating: number;
    userId: number;
    timestamp: string;
}

interface IReview_put_request {
    text: string;
}

interface IReview_put_response {
    message: string;
}

interface IReview_del_response {
    message: string;
}

export {
    IUser_get_response,
    IUser_get_all_response,
    IUser_register_request,
    IUser_register_response,
    IUser_login_request,
    IUser_login_response,
    IUser_cookie,
    IUser_change_password_request,
    IUser_change_password_response,
    IUser_set_name_request,
    IUser_set_name_response,
    IUser_set_ava_request,
    IUser_set_ava_response,
    IUser_delete_response,
    IUser_get_auth_info_response,
    
    IChat_post_request,
    IChat_post_response,
    IChat_get_response,
    IChat_get_all_response,
    IChat_set_name_request,
    IChat_set_name_response,
    IChat_add_user_response,
    IChat_del_response,
    
    IMessage_post_request,
    IMessage_post_response,
    IMessage_get_response,
    IMessage_get_all_response,
    IMessage_put_request,
    IMessage_put_response,
    IMessage_del_response,
    
    IReaction_post_request,
    IReaction_post_response,
    IReaction_get_response,
    IReaction_get_all_response,
    IReaction_put_request,
    IReaction_put_response,
    IReaction_del_response,
    
    IReview_post_request,
    IReview_post_response,
    IReview_get_response,
    IReview_get_all_response,
    IReview_put_request,
    IReview_put_response,
    IReview_del_response
}