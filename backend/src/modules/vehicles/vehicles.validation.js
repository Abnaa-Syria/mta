const Joi = require('joi');

const createVehicleSchema = {
  body: Joi.object({
    vehicleNameOrModel: Joi.string().min(2).max(100).required().messages({ 'any.required': 'اسم المركبة مطلوب' }),
    registrationExpiryDate: Joi.date().iso().allow(null),
    insuranceExpiryDate: Joi.date().iso().allow(null),
    periodicInspectionExpiryDate: Joi.date().iso().allow(null),
    plateNumber: Joi.string().max(30).allow('', null),
    brand: Joi.string().max(50).allow('', null),
    year: Joi.number().integer().min(1900).max(2100).allow(null),
    color: Joi.string().max(30).allow('', null),
    chassisNumber: Joi.string().max(50).allow('', null),
    notes: Joi.string().allow('', null),
    status: Joi.string().valid('active', 'inactive', 'maintenance').default('active'),
  }),
};

const updateVehicleSchema = {
  params: Joi.object({ id: Joi.number().integer().required() }),
  body: Joi.object({
    vehicleNameOrModel: Joi.string().min(2).max(100),
    registrationExpiryDate: Joi.date().iso().allow(null),
    insuranceExpiryDate: Joi.date().iso().allow(null),
    periodicInspectionExpiryDate: Joi.date().iso().allow(null),
    plateNumber: Joi.string().max(30).allow('', null),
    brand: Joi.string().max(50).allow('', null),
    year: Joi.number().integer().min(1900).max(2100).allow(null),
    color: Joi.string().max(30).allow('', null),
    chassisNumber: Joi.string().max(50).allow('', null),
    notes: Joi.string().allow('', null),
    status: Joi.string().valid('active', 'inactive', 'maintenance'),
  }).min(1),
};

const listVehiclesSchema = {
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    search: Joi.string().allow(''),
    status: Joi.string().valid('active', 'inactive', 'maintenance').empty(''),
    expiryType: Joi.string().valid('registration', 'insurance', 'inspection').empty(''),
    expiryDays: Joi.number().integer().min(1).default(30),
    sortBy: Joi.string().valid('createdAt', 'vehicleNameOrModel').default('createdAt'),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
  }),
};

const vehicleIdSchema = { params: Joi.object({ id: Joi.number().integer().required() }) };

module.exports = { createVehicleSchema, updateVehicleSchema, listVehiclesSchema, vehicleIdSchema };

