const Joi = require('joi');

const createEmployeeSchema = {
  body: Joi.object({
    fullName: Joi.string().min(2).max(100).required().messages({ 'any.required': 'اسم الموظف مطلوب' }),
    profession: Joi.string().max(100).allow('', null),
    nationalIdOrIqamaNumber: Joi.string().max(30).allow('', null),
    iqamaExpiryDate: Joi.date().iso().allow(null),
    medicalInsuranceExpiryDate: Joi.date().iso().allow(null),
    nationality: Joi.string().max(50).allow('', null),
    joiningDate: Joi.date().iso().allow(null),
    employeeCode: Joi.string().max(30).allow('', null),
    phone: Joi.string().max(20).allow('', null),
    emergencyContact: Joi.string().max(20).allow('', null),
    notes: Joi.string().allow('', null),
    status: Joi.string().valid('active', 'inactive').default('active'),
  }),
};

const updateEmployeeSchema = {
  params: Joi.object({ id: Joi.number().integer().required() }),
  body: Joi.object({
    fullName: Joi.string().min(2).max(100),
    profession: Joi.string().max(100).allow('', null),
    nationalIdOrIqamaNumber: Joi.string().max(30).allow('', null),
    iqamaExpiryDate: Joi.date().iso().allow(null),
    medicalInsuranceExpiryDate: Joi.date().iso().allow(null),
    nationality: Joi.string().max(50).allow('', null),
    joiningDate: Joi.date().iso().allow(null),
    employeeCode: Joi.string().max(30).allow('', null),
    phone: Joi.string().max(20).allow('', null),
    emergencyContact: Joi.string().max(20).allow('', null),
    notes: Joi.string().allow('', null),
    status: Joi.string().valid('active', 'inactive'),
  }).min(1),
};

const listEmployeesSchema = {
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    search: Joi.string().allow(''),
    status: Joi.string().valid('active', 'inactive').empty(''),
    expiryType: Joi.string().valid('iqama', 'insurance').empty(''),
    expiryDays: Joi.number().integer().min(1).default(30),
    sortBy: Joi.string().valid('createdAt', 'fullName', 'iqamaExpiryDate', 'medicalInsuranceExpiryDate').default('createdAt'),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
  }),
};

const employeeIdSchema = { params: Joi.object({ id: Joi.number().integer().required() }) };

module.exports = { createEmployeeSchema, updateEmployeeSchema, listEmployeesSchema, employeeIdSchema };

