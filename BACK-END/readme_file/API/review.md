#### Получить отзыв по id
Method: `GET`

Path: `/review/:id`

Response:

	`status: 200`
``` json
	json:
	{
		id:number,
		text:string,
		userId:number,
		targetId:number,
		createdAt:string
	}
```
Errors:

	`badData: {status: 406, json: "Bad Data!!!!"}`
	`notFound: {status: 404, json: "Not found"}`
	`serverError: {status: 500, json: "Internal server error!!!!"}`
- - -
#### Получить все отзывы
Method: `GET`

Path: `/review/`

Response:

	`status: 200`
``` json
	json:
	[
		{
			id:number,
			text:string,
			userId:number,
			targetId:number,
			createdAt:string
		}, 
		...
	]
```
Errors:

	`notFound: {status: 404, json: "Not found"}`
	`serverError: {status: 500, json: "Internal server error!!!!"}`
- - -
#### Создать отзыв
Method: `POST`

Path: `/review/`

Request:
``` JSON
	Body:
	{
		text:string,
		userId:number,
		targetId:number
	}
```
Response:

	`status: 201, json: "Отзыв создан"`
Errors:

	`badData: {status: 406, json: "Bad Data!!!!"}`
	`serverError: {status: 500, json: "Internal server error!!!!"}`
- - -
#### Изменить отзыв
Method: `PUT`

Path: `/review/`

Request:
``` JSON
	Body:
	{
		id:number,
		text?:string
	}
```
Response:

	`status: 200, json: "Отзыв изменен"`
Errors:

	`badData: {status: 406, json: "Bad Data!!!!"}`
	`notFound: {status: 404, json: "Not found"}`
	`serverError: {status: 500, json: "Internal server error!!!!"}`
- - -
#### Удалить отзыв
Method: `DELETE`

Path: `/review/:id`

Request:

	`cookie: {Session: token}`
Response:

	`status: 200, json: "Отзыв удален"`
Errors:

	`badData: {status: 406, json: "Bad Data!!!!"}`
	`notFound: {status: 404, json: "Not found"}`
	`serverError: {status: 500, json: "Internal server error!!!!"}`
- - -