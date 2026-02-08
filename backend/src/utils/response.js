// Utilitário para respostas padronizadas
const success = (res, data, message = 'Sucesso', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data
  });
};

const error = (res, message = 'Erro', statusCode = 500, details = null) => {
  return res.status(statusCode).json({
    success: false,
    error: message,
    ...(details && { details })
  });
};

const created = (res, data, message = 'Recurso criado com sucesso') => {
  return success(res, data, message, 201);
};

const noContent = (res) => {
  return res.status(204).send();
};

const badRequest = (res, message = 'Requisição inválida', details = null) => {
  return error(res, message, 400, details);
};

const unauthorized = (res, message = 'Não autorizado') => {
  return error(res, message, 401);
};

const forbidden = (res, message = 'Acesso negado') => {
  return error(res, message, 403);
};

const notFound = (res, message = 'Recurso não encontrado') => {
  return error(res, message, 404);
};

const conflict = (res, message = 'Conflito de dados') => {
  return error(res, message, 409);
};

const serverError = (res, message = 'Erro interno do servidor') => {
  return error(res, message, 500);
};

const paginated = (res, data, page, limit, total) => {
  return success(res, {
    data,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      totalPages: Math.ceil(total / limit)
    }
  });
};

module.exports = {
  success,
  error,
  created,
  noContent,
  badRequest,
  unauthorized,
  forbidden,
  notFound,
  conflict,
  serverError,
  paginated
};
