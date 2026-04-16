const Joi = require('joi');

const createCategorySchema = {
  body: Joi.object({
    name: Joi.string().min(2).max(100).required().messages({ 'any.required': 'اسم التصنيف مطلوب' }),
    notes: Joi.string().allow('', null),
  }),
};

const updateCategorySchema = {
  params: Joi.object({ id: Joi.number().integer().required() }),
  body: Joi.object({
    name: Joi.string().min(2).max(100),
    notes: Joi.string().allow('', null),
  }).min(1),
};

const createItemSchema = {
  body: Joi.object({
    name: Joi.string().min(2).max(150).required().messages({ 'any.required': 'اسم الصنف مطلوب' }),
    quantity: Joi.number().integer().min(0).default(0),
    minStock: Joi.number().integer().min(0).allow(null),
    unit: Joi.string().max(30).allow('', null),
    categoryId: Joi.number().integer().required().messages({ 'any.required': 'التصنيف مطلوب' }),
    notes: Joi.string().allow('', null),
    status: Joi.string().valid('available', 'unavailable').default('available'),
  }),
};

const updateItemSchema = {
  params: Joi.object({ id: Joi.number().integer().required() }),
  body: Joi.object({
    name: Joi.string().min(2).max(150),
    quantity: Joi.number().integer().min(0),
    minStock: Joi.number().integer().min(0).allow(null),
    unit: Joi.string().max(30).allow('', null),
    categoryId: Joi.number().integer(),
    notes: Joi.string().allow('', null),
    status: Joi.string().valid('available', 'unavailable'),
  }).min(1),
};

const listItemsSchema = {
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    search: Joi.string().allow(''),
    categoryId: Joi.number().integer().empty(''),
    status: Joi.string().valid('available', 'unavailable').empty(''),
    lowStock: Joi.boolean(),
    sortBy: Joi.string().valid('createdAt', 'name', 'quantity').default('createdAt'),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
  }),
};

const itemIdSchema = { params: Joi.object({ id: Joi.number().integer().required() }) };
const categoryIdSchema = { params: Joi.object({ id: Joi.number().integer().required() }) };

module.exports = { createCategorySchema, updateCategorySchema, createItemSchema, updateItemSchema, listItemsSchema, itemIdSchema, categoryIdSchema };

