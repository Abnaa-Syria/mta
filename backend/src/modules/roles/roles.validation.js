const Joi = require('joi');

const createRoleSchema = {
  body: Joi.object({
    name: Joi.string().min(2).max(50).required(),
    nameAr: Joi.string().max(50).allow('', null),
    description: Joi.string().max(255).allow('', null),
    permissionIds: Joi.array().items(Joi.number().integer()).default([]),
  }),
};

const updateRoleSchema = {
  params: Joi.object({ id: Joi.number().integer().required() }),
  body: Joi.object({
    name: Joi.string().min(2).max(50),
    nameAr: Joi.string().max(50).allow('', null),
    description: Joi.string().max(255).allow('', null),
    permissionIds: Joi.array().items(Joi.number().integer()),
  }).min(1),
};

const roleIdSchema = {
  params: Joi.object({ id: Joi.number().integer().required() }),
};

module.exports = { createRoleSchema, updateRoleSchema, roleIdSchema };

