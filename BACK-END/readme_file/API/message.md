#### Получить сообщение по id
Method: `GET`

Path: `/message/:id`

Response:

	`status: 200`
``` json
	json:
	{
		id:number,
		text:string,
		authorId:number,
		chatId:number,
		createdAt:string
	}
```
Errors:

	`badData: {status: 406, json: "Bad Data!!!!"}`
	`notFound: {status: 404, json: "Not found"}`
	`serverError: {status: 500, json: "Internal server error!!!!"}`
- - -
#### Получить все сообщения
Method: `GET`

Path: `/message/`

Response:

	`status: 200`
``` json
	json:
	[
		{
			id:number,
			text:string,
			authorId:number,
			chatId:number,
			createdAt:string
		}, 
		...
	]
```
Errors:

	`notFound: {status: 404, json: "Not found"}`
	`serverError: {status: 500, json: "Internal server error!!!!"}`
- - -
#### Получить сообщения в чате
Method: `GET`

Path: `/message/get_all/:id`

Response:

	`status: 200`
``` json
	json:
	[
		{
			id:number,
			text:string,
			authorId:number,
			chatId:number,
			createdAt:string
		}, 
		...
	]
```
Errors:

	`notFound: {status: 404, json: "Not found"}`
	`serverError: {status: 500, json: "Internal server error!!!!"}`
- - -
#### Создать сообщение
Method: `POST`

Path: `/message/`

Request:
``` JSON
	Body:
	{
		text:string,
		authorId:number,
		chatId:number
	}
```
Response:

	`status: 201, json: "Сообщение создано"`
Errors:

	`badData: {status: 406, json: "Bad Data!!!!"}`
	`serverError: {status: 500, json: "Internal server error!!!!"}`
- - -
#### Изменить сообщение
Method: `PUT`

Path: `/message/`

Request:
``` JSON
	Body:
	{
		id:number,
		text?:string
	}
```
Response:

	`status: 200, json: "Сообщение изменено"`
Errors:

	`badData: {status: 406, json: "Bad Data!!!!"}`
	`notFound: {status: 404, json: "Not found"}`
	`serverError: {status: 500, json: "Internal server error!!!!"}`
- - -
#### Удалить сообщение
Method: `DELETE`

Path: `/message/:id`

Request:

	`cookie: {Session: token}`
Response:

	`status: 200, json: "Сообщение удалено"`
Errors:

	`badData: {status: 406, json: "Bad Data!!!!"}`
	`notFound: {status: 404, json: "Not found"}`
	`serverError: {status: 500, json: "Internal server error!!!!"}`
- - -