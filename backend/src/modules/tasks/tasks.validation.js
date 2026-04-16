const Joi = require('joi');

const createTaskSchema = {
  body: Joi.object({
    title: Joi.string().min(2).max(200).required().messages({ 'any.required': 'عنوان المهمة مطلوب' }),
    description: Joi.string().allow('', null),
    assignedToId: Joi.number().integer().allow(null),
    status: Joi.string().valid('pending', 'in_progress', 'completed', 'cancelled').default('pending'),
    priority: Joi.string().valid('low', 'medium', 'high').default('medium'),
    dueDate: Joi.date().iso().allow(null),
    notes: Joi.string().allow('', null),
  }),
};

const updateTaskSchema = {
  params: Joi.object({ id: Joi.number().integer().required() }),
  body: Joi.object({
    title: Joi.string().min(2).max(200),
    description: Joi.string().allow('', null),
    assignedToId: Joi.number().integer().allow(null),
    status: Joi.string().valid('pending', 'in_progress', 'completed', 'cancelled'),
    priority: Joi.string().valid('low', 'medium', 'high'),
    dueDate: Joi.date().iso().allow(null),
    notes: Joi.string().allow('', null),
  }).min(1),
};

const listTasksSchema = {
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    search: Joi.string().allow(''),
    status: Joi.string().valid('pending', 'in_progress', 'completed', 'cancelled').empty(''),
    priority: Joi.string().valid('low', 'medium', 'high').empty(''),
    assignedToId: Joi.number().integer().empty(''),
    dateFrom: Joi.date().iso(),
    dateTo: Joi.date().iso(),
    sortBy: Joi.string().valid('createdAt', 'dueDate', 'priority', 'status').default('createdAt'),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
  }),
};

const taskIdSchema = {
  params: Joi.object({ id: Joi.number().integer().required() }),
};

const changeStatusSchema = {
  params: Joi.object({ id: Joi.number().integer().required() }),
  body: Joi.object({
    status: Joi.string().valid('pending', 'in_progress', 'completed', 'cancelled').required(),
  }),
};

module.exports = { createTaskSchema, updateTaskSchema, listTasksSchema, taskIdSchema, changeStatusSchema };

