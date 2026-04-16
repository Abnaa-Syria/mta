const Joi = require('joi');

const createAppointmentSchema = {
  body: Joi.object({
    personName: Joi.string().min(2).max(100).required().messages({ 'any.required': 'اسم الشخص مطلوب' }),
    appointmentDate: Joi.date().iso().required().messages({ 'any.required': 'تاريخ الموعد مطلوب' }),
    appointmentTime: Joi.string().max(10).allow('', null),
    doctorName: Joi.string().max(100).allow('', null),
    department: Joi.string().max(100).allow('', null),
    location: Joi.string().max(200).allow('', null),
    notes: Joi.string().allow('', null),
    status: Joi.string().valid('scheduled', 'completed', 'cancelled', 'postponed').default('scheduled'),
  }),
};

const updateAppointmentSchema = {
  params: Joi.object({ id: Joi.number().integer().required() }),
  body: Joi.object({
    personName: Joi.string().min(2).max(100),
    appointmentDate: Joi.date().iso(),
    appointmentTime: Joi.string().max(10).allow('', null),
    doctorName: Joi.string().max(100).allow('', null),
    department: Joi.string().max(100).allow('', null),
    location: Joi.string().max(200).allow('', null),
    notes: Joi.string().allow('', null),
    status: Joi.string().valid('scheduled', 'completed', 'cancelled', 'postponed'),
  }).min(1),
};

const listAppointmentsSchema = {
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    search: Joi.string().allow(''),
    status: Joi.string().valid('scheduled', 'completed', 'cancelled', 'postponed').empty(''),
    dateFrom: Joi.date().iso(),
    dateTo: Joi.date().iso(),
    sortBy: Joi.string().valid('createdAt', 'appointmentDate').default('appointmentDate'),
    sortOrder: Joi.string().valid('asc', 'desc').default('asc'),
  }),
};

const appointmentIdSchema = {
  params: Joi.object({ id: Joi.number().integer().required() }),
};

module.exports = { createAppointmentSchema, updateAppointmentSchema, listAppointmentsSchema, appointmentIdSchema };

