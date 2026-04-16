const Joi = require('joi');

const loginSchema = {
  body: Joi.object({
    email: Joi.string().email().required().messages({
      'string.email': 'البريد الإلكتروني غير صالح',
      'any.required': 'البريد الإلكتروني مطلوب',
    }),
    password: Joi.string().min(6).required().messages({
      'string.min': 'كلمة المرور يجب أن تكون 6 أحرف على الأقل',
      'any.required': 'كلمة المرور مطلوبة',
    }),
  }),
};

const changePasswordSchema = {
  body: Joi.object({
    currentPassword: Joi.string().required().messages({
      'any.required': 'كلمة المرور الحالية مطلوبة',
    }),
    newPassword: Joi.string().min(6).required().messages({
      'string.min': 'كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل',
      'any.required': 'كلمة المرور الجديدة مطلوبة',
    }),
    confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required().messages({
      'any.only': 'كلمة المرور غير متطابقة',
      'any.required': 'تأكيد كلمة المرور مطلوب',
    }),
  }),
};

const refreshTokenSchema = {
  body: Joi.object({
    refreshToken: Joi.string().required().messages({
      'any.required': 'رمز التحديث مطلوب',
    }),
  }),
};

module.exports = { loginSchema, changePasswordSchema, refreshTokenSchema };

