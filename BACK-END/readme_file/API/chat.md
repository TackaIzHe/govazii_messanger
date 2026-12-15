#### Получить чат по id
Method: `GET`

Path: `/chat/:id`

Response:

	`status: 200`
``` json
	json:
	{
		id:number,
		name:string,
		ava:string,
		members:Array<User>
	}
```
Errors:

	`badData: {status: 406, json: "Bad Data!!!!"}`
	`notFound: {status: 404, json: "Not found"}`
	`serverError: {status: 500, json: "Internal server error!!!!"}`
- - -
#### Получить все чаты
Method: `GET`

Path: `/chat/`

Response:

	`status: 200`
``` json
	json:
	[
		{
			id:number,
			name:string,
			ava:string,
			members:Array<User>
		}, 
		...
	]
```
Errors:

	`notFound: {status: 404, json: "Not found"}`
	`serverError: {status: 500, json: "Internal server error!!!!"}`
- - -
#### Создать чат
Method: `POST`

Path: `/chat/`

Request:
``` JSON
	Body:
	{
		name:string,
		members:Array<number>
	}
```
Response:

	`status: 201, json: "Чат создан"`
Errors:

	`badData: {status: 406, json: "Bad Data!!!!"}`
	`serverError: {status: 500, json: "Internal server error!!!!"}`
- - -
#### Изменить чат
Method: `PUT`

Path: `/chat/`

Request:
``` JSON
	Body:
	{
		id:number,
		name?:string,
		members?:Array<number>
	}
```
Response:

	`status: 200, json: "Чат изменен"`
Errors:

	`badData: {status: 406, json: "Bad Data!!!!"}`
	`notFound: {status: 404, json: "Not found"}`
	`serverError: {status: 500, json: "Internal server error!!!!"}`
- - -
#### Удалить чат
Method: `DELETE`

Path: `/chat/:id`

Request:

	`cookie: {Session: token}`
Response:

	`status: 200, json: "Чат удален"`
Errors:

	`badData: {status: 406, json: "Bad Data!!!!"}`
	`notFound: {status: 404, json: "Not found"}`
	`serverError: {status: 500, json: "Internal server error!!!!"}`
- - -
#### Добавить пользователя в чат
Method: `POST`

Path: `/chat/add`

Request:
``` JSON
	Body:
	{
		chatId:number,
		userId:number
	}
```
Response:

	`status: 200, json: "Пользователь добавлен"`
Errors:

	`badData: {status: 406, json: "Bad Data!!!!"}`
	`notFound: {status: 404, json: "Not found"}`
	`serverError: {status: 500, json: "Internal server error!!!!"}`
- - -
#### Изменить имя чата
Method: `POST`

Path: `/chat/set_name`

Request:
``` JSON
	Body:
	{
		id:number,
		name:string
	}
```
Response:

	`status: 200, json: "Имя изменено"`
Errors:

	`badData: {status: 406, json: "Bad Data!!!!"}`
	`notFound: {status: 404, json: "Not found"}`
	`serverError: {status: 500, json: "Internal server error!!!!"}`
- - -
#### Изменить аватарку чата
Method: `POST`

Path: `/chat/set_ava`

Request:
``` JSON
	Body:
	{
		id:number,
		ava:<form-data>File
	}
```
Response:

	`status:200, json: "Аватарка изменена"`
Errors:

	`badData: {status: 406, json: "Bad Data!!!!"}`
	`notFound: {status: 404, json: "Not found"}`
	`serverError: {status: 500, json: "Internal server error!!!!"}`
- - -