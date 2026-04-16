const prisma = require('../../config/prisma');
const AppError = require('../../shared/utils/AppError');

class SettingsService {
  static async getAll() {
    const settings = await prisma.setting.findMany({ orderBy: { group: 'asc' } });
    // Group by group field
    const grouped = {};
    settings.forEach((s) => {
      const group = s.group || 'general';
      if (!grouped[group]) grouped[group] = [];
      grouped[group].push(s);
    });
    return grouped;
  }

  static async getByKey(key) {
    const setting = await prisma.setting.findUnique({ where: { key } });
    if (!setting) throw AppError.notFound('الإعداد غير موجود');
    return setting;
  }

  static async update(key, value) {
    return prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  static async updateBulk(settings) {
    const results = [];
    for (const { key, value } of settings) {
      const result = await prisma.setting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      });
      results.push(result);
    }
    return results;
  }
}

module.exports = SettingsService;

