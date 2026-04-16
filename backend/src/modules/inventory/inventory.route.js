const express = require('express');
const router = express.Router();
const InventoryController = require('./inventory.controller');
const { authenticate } = require('../../shared/middlewares/auth.middleware');
const validate = require('../../shared/middlewares/validate.middleware');
const { createCategorySchema, updateCategorySchema, createItemSchema, updateItemSchema, listItemsSchema, itemIdSchema, categoryIdSchema } = require('./inventory.validation');

/**
 * @swagger
 * tags:
 *   name: Inventory
 *   description: إدارة المخزون والتصنيفات
 *
 * /inventory/summary:
 *   get:
 *     tags: [Inventory]
 *     summary: ملخص المخزون (عدد الأصناف، المنخفض، ...)
 * /inventory/categories:
 *   get:
 *     tags: [Inventory]
 *     summary: قائمة التصنيفات
 *   post:
 *     tags: [Inventory]
 *     summary: إنشاء تصنيف جديد
 * /inventory/categories/{id}:
 *   get:
 *     tags: [Inventory]
 *     summary: تفاصيل تصنيف
 *   put:
 *     tags: [Inventory]
 *     summary: تحديث تصنيف
 *   delete:
 *     tags: [Inventory]
 *     summary: حذف تصنيف
 * /inventory/items:
 *   get:
 *     tags: [Inventory]
 *     summary: قائمة الأصناف
 *   post:
 *     tags: [Inventory]
 *     summary: إنشاء صنف جديد
 * /inventory/items/{id}:
 *   get:
 *     tags: [Inventory]
 *     summary: تفاصيل صنف
 *   put:
 *     tags: [Inventory]
 *     summary: تحديث صنف
 *   delete:
 *     tags: [Inventory]
 *     summary: حذف صنف
 */

// Summary
router.get('/summary', authenticate, InventoryController.summary);

// Categories
router.get('/categories', authenticate, InventoryController.listCategories);
router.post('/categories', authenticate, validate(createCategorySchema), InventoryController.createCategory);
router.get('/categories/:id', authenticate, validate(categoryIdSchema), InventoryController.getCategoryById);
router.put('/categories/:id', authenticate, validate(updateCategorySchema), InventoryController.updateCategory);
router.delete('/categories/:id', authenticate, validate(categoryIdSchema), InventoryController.deleteCategory);

// Items
router.get('/items', authenticate, validate(listItemsSchema), InventoryController.listItems);
router.post('/items', authenticate, validate(createItemSchema), InventoryController.createItem);
router.get('/items/:id', authenticate, validate(itemIdSchema), InventoryController.getItemById);
router.put('/items/:id', authenticate, validate(updateItemSchema), InventoryController.updateItem);
router.delete('/items/:id', authenticate, validate(itemIdSchema), InventoryController.deleteItem);

module.exports = router;

