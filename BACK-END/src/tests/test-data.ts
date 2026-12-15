// Тестовые данные для использования в тестах

export const testUsers = {
  validUser: {
    name: 'John Doe',
    email: 'john.doe@example.com',
    password: 'securePassword123!'
  },
  
  anotherValidUser: {
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    password: 'anotherSecurePassword456@'
  },
  
  invalidUser: {
    name: '', // Неверное имя
    email: 'invalid-email', // Неверный email
    password: '123' // Слишком короткий пароль
  }
};

export const testPasswords = {
  validPasswords: {
    oldPassword: 'securePassword123!',
    newPassword: 'newSecurePassword789#'
  },
  
  invalidPasswords: {
    oldPassword: '', // Пустой старый пароль
    newPassword: '123' // Слишком короткий новый пароль
  }
};

export const testNames = {
  validName: 'Updated User Name',
  invalidName: '' // Пустое имя
};

export const httpStatusCodes = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500
};

export const apiMessages = {
  user: {
    registered: 'Пользователь зареган',
    loggedIn: 'Авторизован',
    nameChanged: 'Имя изменино',
    avatarChanged: 'Ава изменина',
    accountDeleted: 'Ак удалён',
    passwordChanged: 'Пароль изменён'
  },
  errors: {
    badData: 'Bad Data!!!!',
    notFound: 'Not found',
    emailExists: 'Email exist',
    badLogin: 'Куда лезим',
    internalServerError: 'Internal server error!!!!'
  }
};