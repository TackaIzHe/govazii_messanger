#### Получить реакцию по id
Method: `GET`

Path: `/reaction/:id`

Response:

	`status: 200`
``` json
	json:
	{
		id:number,
		type:string,
		userId:number,
		messageId:number
	}
```
Errors:

	`badData: {status: 406, json: "Bad Data!!!!"}`
	`notFound: {status: 404, json: "Not found"}`
	`serverError: {status: 500, json: "Internal server error!!!!"}`
- - -
#### Получить все реакции
Method: `GET`

Path: `/reaction/`

Response:

	`status: 200`
``` json
	json:
	[
		{
			id:number,
			type:string,
			userId:number,
			messageId:number
		}, 
		...
	]
```
Errors:

	`notFound: {status: 404, json: "Not found"}`
	`serverError: {status: 500, json: "Internal server error!!!!"}`
- - -
#### Создать реакцию
Method: `POST`

Path: `/reaction/`

Request:
``` JSON
	Body:
	{
		type:string,
		userId:number,
		messageId:number
	}
```
Response:

	`status: 201, json: "Реакция создана"`
Errors:

	`badData: {status: 406, json: "Bad Data!!!!"}`
	`serverError: {status: 500, json: "Internal server error!!!!"}`
- - -
#### Изменить реакцию
Method: `PUT`

Path: `/reaction/`

Request:
``` JSON
	Body:
	{
		id:number,
		type?:string
	}
```
Response:

	`status: 200, json: "Реакция изменена"`
Errors:

	`badData: {status: 406, json: "Bad Data!!!!"}`
	`notFound: {status: 404, json: "Not found"}`
	`serverError: {status: 500, json: "Internal server error!!!!"}`
- - -
#### Удалить реакцию
Method: `DELETE`

Path: `/reaction/:id`

Request:

	`cookie: {Session: token}`
Response:

	`status: 200, json: "Реакция удалена"`
Errors:

	`badData: {status: 406, json: "Bad Data!!!!"}`
	`notFound: {status: 404, json: "Not found"}`
	`serverError: {status: 500, json: "Internal server error!!!!"}`
- - -