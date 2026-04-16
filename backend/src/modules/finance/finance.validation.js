const Joi = require('joi');

const createTransactionSchema = {
  body: Joi.object({
    type: Joi.string().valid('transfer', 'expense', 'custody').required().messages({ 'any.required': 'نوع المعاملة مطلوب' }),
    amount: Joi.number().positive().required().messages({ 'any.required': 'المبلغ مطلوب' }),
    transactionDate: Joi.date().iso().required().messages({ 'any.required': 'تاريخ المعاملة مطلوب' }),
    category: Joi.string().max(100).allow('', null),
    sourceOrDestination: Joi.string().max(200).allow('', null),
    notes: Joi.string().allow('', null),
  }),
};

const updateTransactionSchema = {
  params: Joi.object({ id: Joi.number().integer().required() }),
  body: Joi.object({
    type: Joi.string().valid('transfer', 'expense', 'custody'),
    amount: Joi.number().positive(),
    transactionDate: Joi.date().iso(),
    category: Joi.string().max(100).allow('', null),
    sourceOrDestination: Joi.string().max(200).allow('', null),
    notes: Joi.string().allow('', null),
  }).min(1),
};

const listTransactionsSchema = {
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    search: Joi.string().allow(''),
    type: Joi.string().valid('transfer', 'expense', 'custody').empty(''),
    dateFrom: Joi.date().iso(),
    dateTo: Joi.date().iso(),
    category: Joi.string().allow(''),
    sortBy: Joi.string().valid('createdAt', 'transactionDate', 'amount').default('transactionDate'),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
  }),
};

const transactionIdSchema = { params: Joi.object({ id: Joi.number().integer().required() }) };

module.exports = { createTransactionSchema, updateTransactionSchema, listTransactionsSchema, transactionIdSchema };

