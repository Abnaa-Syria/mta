const Joi = require('joi');

const createUserSchema = {
  body: Joi.object({
    fullName: Joi.string().min(2).max(100).required().messages({
      'any.required': 'الاسم الكامل مطلوب',
    }),
    email: Joi.string().email().required().messages({
      'string.email': 'البريد الإلكتروني غير صالح',
      'any.required': 'البريد الإلكتروني مطلوب',
    }),
    phone: Joi.string().max(20).allow('', null),
    password: Joi.string().min(6).required().messages({
      'string.min': 'كلمة المرور يجب أن تكون 6 أحرف على الأقل',
      'any.required': 'كلمة المرور مطلوبة',
    }),
    roleId: Joi.number().integer().required().messages({
      'any.required': 'الدور مطلوب',
    }),
    status: Joi.string().valid('active', 'inactive', 'suspended').default('active'),
  }),
};

const updateUserSchema = {
  params: Joi.object({
    id: Joi.number().integer().required(),
  }),
  body: Joi.object({
    fullName: Joi.string().min(2).max(100),
    email: Joi.string().email(),
    phone: Joi.string().max(20).allow('', null),
    roleId: Joi.number().integer(),
    status: Joi.string().valid('active', 'inactive', 'suspended'),
  }).min(1),
};

const listUsersSchema = {
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    search: Joi.string().allow(''),
    status: Joi.string().valid('active', 'inactive', 'suspended').empty(''),
    roleId: Joi.number().integer().empty(''),
    sortBy: Joi.string().valid('createdAt', 'fullName', 'email').default('createdAt'),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
  }),
};

const userIdSchema = {
  params: Joi.object({
    id: Joi.number().integer().required(),
  }),
};

module.exports = { createUserSchema, updateUserSchema, listUsersSchema, userIdSchema };

