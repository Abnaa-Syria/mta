const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

// Helper: date X days from now (can be negative)
const daysFromNow = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
};

async function main() {
  console.log('🌱 Seeding database...');

  // ==================== PERMISSIONS ====================
  const permissionModules = {
    users: ['users.view', 'users.create', 'users.update', 'users.delete'],
    roles: ['roles.view', 'roles.create', 'roles.update', 'roles.delete'],
    tasks: ['tasks.view', 'tasks.create', 'tasks.update', 'tasks.delete'],
    appointments: ['appointments.view', 'appointments.create', 'appointments.update', 'appointments.delete'],
    employees: ['employees.view', 'employees.create', 'employees.update', 'employees.delete'],
    vehicles: ['vehicles.view', 'vehicles.create', 'vehicles.update', 'vehicles.delete'],
    finance: ['finance.view', 'finance.create', 'finance.update', 'finance.delete'],
    inventory: ['inventory.view', 'inventory.create', 'inventory.update', 'inventory.delete'],
    notifications: ['notifications.view', 'notifications.manage'],
    settings: ['settings.view', 'settings.update'],
    audit: ['audit.view'],
    dashboard: ['dashboard.view'],
  };

  const permissionNameAr = {
    'users.view': 'عرض المستخدمين',
    'users.create': 'إنشاء مستخدم',
    'users.update': 'تعديل مستخدم',
    'users.delete': 'حذف مستخدم',
    'roles.view': 'عرض الأدوار',
    'roles.create': 'إنشاء دور',
    'roles.update': 'تعديل دور',
    'roles.delete': 'حذف دور',
    'tasks.view': 'عرض المهام',
    'tasks.create': 'إنشاء مهمة',
    'tasks.update': 'تعديل مهمة',
    'tasks.delete': 'حذف مهمة',
    'appointments.view': 'عرض المواعيد',
    'appointments.create': 'إنشاء موعد',
    'appointments.update': 'تعديل موعد',
    'appointments.delete': 'حذف موعد',
    'employees.view': 'عرض الموظفين',
    'employees.create': 'إنشاء موظف',
    'employees.update': 'تعديل موظف',
    'employees.delete': 'حذف موظف',
    'vehicles.view': 'عرض المركبات',
    'vehicles.create': 'إنشاء مركبة',
    'vehicles.update': 'تعديل مركبة',
    'vehicles.delete': 'حذف مركبة',
    'finance.view': 'عرض المالية',
    'finance.create': 'إنشاء معاملة مالية',
    'finance.update': 'تعديل معاملة مالية',
    'finance.delete': 'حذف معاملة مالية',
    'inventory.view': 'عرض المخزون',
    'inventory.create': 'إنشاء صنف',
    'inventory.update': 'تعديل صنف',
    'inventory.delete': 'حذف صنف',
    'notifications.view': 'عرض الإشعارات',
    'notifications.manage': 'إدارة الإشعارات',
    'settings.view': 'عرض الإعدادات',
    'settings.update': 'تعديل الإعدادات',
    'audit.view': 'عرض سجل النشاط',
    'dashboard.view': 'عرض لوحة التحكم',
  };

  const allPermissions = [];
  for (const [module, keys] of Object.entries(permissionModules)) {
    for (const key of keys) {
      allPermissions.push({
        key,
        nameAr: permissionNameAr[key] || key,
        module,
        description: `Permission: ${key}`,
      });
    }
  }

  for (const perm of allPermissions) {
    await prisma.permission.upsert({
      where: { key: perm.key },
      update: { nameAr: perm.nameAr, module: perm.module },
      create: perm,
    });
  }
  console.log(`✅ ${allPermissions.length} permissions seeded`);

  // ==================== ROLES ====================
  const roles = [
    { name: 'super_admin', nameAr: 'مدير النظام', description: 'Full system access', isSystem: true },
    { name: 'admin', nameAr: 'مشرف', description: 'Administrative access', isSystem: true },
    { name: 'manager', nameAr: 'مدير', description: 'Management access', isSystem: false },
    { name: 'viewer', nameAr: 'مشاهد', description: 'Read-only access', isSystem: false },
  ];

  for (const role of roles) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: { nameAr: role.nameAr, description: role.description },
      create: role,
    });
  }
  console.log('✅ 4 roles seeded');

  // Assign all permissions to super_admin
  const superAdminRole = await prisma.role.findUnique({ where: { name: 'super_admin' } });
  const allPerms = await prisma.permission.findMany();

  for (const perm of allPerms) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: superAdminRole.id, permissionId: perm.id } },
      update: {},
      create: { roleId: superAdminRole.id, permissionId: perm.id },
    });
  }
  console.log('✅ All permissions assigned to super_admin');

  // Assign view permissions to admin
  const adminRole = await prisma.role.findUnique({ where: { name: 'admin' } });
  const adminPerms = allPerms.filter(
    (p) => !p.key.includes('roles.delete') && !p.key.includes('users.delete')
  );
  for (const perm of adminPerms) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: adminRole.id, permissionId: perm.id } },
      update: {},
      create: { roleId: adminRole.id, permissionId: perm.id },
    });
  }
  console.log('✅ Admin permissions assigned');

  // Assign view permissions to viewer
  const viewerRole = await prisma.role.findUnique({ where: { name: 'viewer' } });
  const viewPerms = allPerms.filter((p) => p.key.includes('.view'));
  for (const perm of viewPerms) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: viewerRole.id, permissionId: perm.id } },
      update: {},
      create: { roleId: viewerRole.id, permissionId: perm.id },
    });
  }
  console.log('✅ Viewer permissions assigned');

  // ==================== CORE USERS ====================
  const hashedPassword = await bcrypt.hash('Admin@123', 12);

  const superAdminUser = await prisma.user.upsert({
    where: { email: 'admin@mta.com' },
    update: {},
    create: {
      fullName: 'مدير النظام',
      email: 'admin@mta.com',
      phone: '0500000000',
      password: hashedPassword,
      roleId: superAdminRole.id,
      status: 'active',
    },
  });

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin.office@mta.com' },
    update: {},
    create: {
      fullName: 'مشرف المكتب',
      email: 'admin.office@mta.com',
      phone: '0500000001',
      password: hashedPassword,
      roleId: adminRole.id,
      status: 'active',
    },
  });

  const managerUser = await prisma.user.upsert({
    where: { email: 'manager@mta.com' },
    update: {},
    create: {
      fullName: 'مدير العمليات',
      email: 'manager@mta.com',
      phone: '0500000002',
      password: hashedPassword,
      roleId: viewerRole.id, // يمكن لاحقاً تحويله لدور manager مخصّص
      status: 'active',
    },
  });

  const viewerUser = await prisma.user.upsert({
    where: { email: 'viewer@mta.com' },
    update: {},
    create: {
      fullName: 'مشاهد التقارير',
      email: 'viewer@mta.com',
      phone: '0500000003',
      password: hashedPassword,
      roleId: viewerRole.id,
      status: 'active',
    },
  });

  console.log('✅ Core demo users seeded (super_admin, admin, manager, viewer)');

  // ==================== DEFAULT SETTINGS ====================
  const defaultSettings = [
    { key: 'office_name', value: 'المكتب الخاص', group: 'general' },
    { key: 'office_name_en', value: 'Private Office', group: 'general' },
    { key: 'default_language', value: 'ar', group: 'general' },
    { key: 'expiry_alert_days', value: '30', group: 'alerts' },
    { key: 'appointment_reminder_hours', value: '24', group: 'alerts' },
    { key: 'app_version', value: '1.0.0', group: 'system' },
  ];

  for (const setting of defaultSettings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting,
    });
  }
  console.log('✅ Default settings seeded');

  // ==================== EMPLOYEES ====================
  await prisma.employee.deleteMany();

  const employees = await prisma.employee.createMany({
    data: [
      {
        fullName: 'أحمد العتيبي',
        profession: 'مدير مكتب',
        nationalIdOrIqamaNumber: '1020304050',
        iqamaExpiryDate: daysFromNow(20),
        medicalInsuranceExpiryDate: daysFromNow(40),
        nationality: 'سعودي',
        joiningDate: daysFromNow(-365),
        employeeCode: 'EMP-001',
        phone: '0501111111',
        emergencyContact: '0502222222',
        status: 'active',
      },
      {
        fullName: 'سارة القحطاني',
        profession: 'منسقة مواعيد',
        nationalIdOrIqamaNumber: '2030405060',
        iqamaExpiryDate: daysFromNow(5),
        medicalInsuranceExpiryDate: daysFromNow(10),
        nationality: 'سعودية',
        joiningDate: daysFromNow(-180),
        employeeCode: 'EMP-002',
        phone: '0503333333',
        emergencyContact: '0504444444',
        status: 'active',
      },
      {
        fullName: 'خالد الدوسري',
        profession: 'سائق خاص',
        nationalIdOrIqamaNumber: '3040506070',
        iqamaExpiryDate: daysFromNow(60),
        medicalInsuranceExpiryDate: daysFromNow(-10),
        nationality: 'مصري',
        joiningDate: daysFromNow(-730),
        employeeCode: 'EMP-003',
        phone: '0505555555',
        emergencyContact: '0506666666',
        status: 'active',
      },
      {
        fullName: 'نورة الشمري',
        profession: 'محاسبة',
        nationalIdOrIqamaNumber: '4050607080',
        iqamaExpiryDate: daysFromNow(90),
        medicalInsuranceExpiryDate: daysFromNow(25),
        nationality: 'سعودية',
        joiningDate: daysFromNow(-400),
        employeeCode: 'EMP-004',
        phone: '0507777777',
        emergencyContact: '0508888888',
        status: 'active',
      },
    ],
  });
  console.log(`✅ Employees seeded (${employees.count})`);

  // ==================== VEHICLES ====================
  await prisma.vehicle.deleteMany();

  const vehicles = await prisma.vehicle.createMany({
    data: [
      {
        vehicleNameOrModel: 'تويوتا كامري',
        brand: 'Toyota',
        year: 2022,
        color: 'أبيض',
        plateNumber: 'أ ب ج 1234',
        registrationExpiryDate: daysFromNow(25),
        insuranceExpiryDate: daysFromNow(10),
        periodicInspectionExpiryDate: daysFromNow(5),
        status: 'active',
      },
      {
        vehicleNameOrModel: 'لكزس LS',
        brand: 'Lexus',
        year: 2021,
        color: 'أسود',
        plateNumber: 'د ر س 5678',
        registrationExpiryDate: daysFromNow(60),
        insuranceExpiryDate: daysFromNow(-2),
        periodicInspectionExpiryDate: daysFromNow(30),
        status: 'active',
      },
      {
        vehicleNameOrModel: 'هيونداي سوناتا',
        brand: 'Hyundai',
        year: 2020,
        color: 'فضي',
        plateNumber: 'ص ض ط 9876',
        registrationExpiryDate: daysFromNow(7),
        insuranceExpiryDate: daysFromNow(90),
        periodicInspectionExpiryDate: daysFromNow(15),
        status: 'maintenance',
      },
    ],
  });
  console.log(`✅ Vehicles seeded (${vehicles.count})`);

  // ==================== INVENTORY ====================
  await prisma.inventoryItem.deleteMany();
  await prisma.inventoryCategory.deleteMany();

  const officeCategory = await prisma.inventoryCategory.create({
    data: {
      name: 'أدوات مكتبية',
      notes: 'أقلام، أوراق، ملفات وأدوات مكتبية عامة',
    },
  });

  const techCategory = await prisma.inventoryCategory.create({
    data: {
      name: 'معدات تقنية',
      notes: 'أجهزة حاسب، طابعات، شاشات',
    },
  });

  const hospitalityCategory = await prisma.inventoryCategory.create({
    data: {
      name: 'ضيافة',
      notes: 'مستلزمات القهوة والشاي والماء',
    },
  });

  const inventoryItems = await prisma.inventoryItem.createMany({
    data: [
      {
        name: 'أوراق A4',
        quantity: 10,
        minStock: 5,
        unit: 'رزمة',
        categoryId: officeCategory.id,
        status: 'available',
      },
      {
        name: 'أقلام حبر',
        quantity: 4,
        minStock: 10,
        unit: 'علبة',
        categoryId: officeCategory.id,
        status: 'available',
      },
      {
        name: 'جهاز حاسب مكتبي',
        quantity: 3,
        minStock: 2,
        unit: 'جهاز',
        categoryId: techCategory.id,
        status: 'available',
      },
      {
        name: 'طابعة ليزر',
        quantity: 1,
        minStock: 1,
        unit: 'جهاز',
        categoryId: techCategory.id,
        status: 'available',
      },
      {
        name: 'بن قهوة عربية',
        quantity: 2,
        minStock: 5,
        unit: 'كرتون',
        categoryId: hospitalityCategory.id,
        status: 'available',
      },
      {
        name: 'مياه صغيرة',
        quantity: 48,
        minStock: 24,
        unit: 'حبة',
        categoryId: hospitalityCategory.id,
        status: 'available',
      },
    ],
  });
  console.log(`✅ Inventory categories & items seeded (${inventoryItems.count} items)`);

  // ==================== FINANCIAL TRANSACTIONS ====================
  await prisma.financialTransaction.deleteMany();

  const financeRecords = await prisma.financialTransaction.createMany({
    data: [
      {
        type: 'transfer',
        amount: 15000.0,
        transactionDate: daysFromNow(-7),
        category: 'تحويل من الحساب الرئيسي',
        sourceOrDestination: 'حساب رئيسي → صندوق المكتب',
        notes: 'تمويل أولي لصندوق المكتب',
        createdById: superAdminUser.id,
      },
      {
        type: 'expense',
        amount: 1200.5,
        transactionDate: daysFromNow(-3),
        category: 'صيانة سيارات',
        sourceOrDestination: 'ورشة صيانة',
        notes: 'صيانة دورية للمركبة تويوتا كامري',
        createdById: adminUser.id,
      },
      {
        type: 'expense',
        amount: 850.0,
        transactionDate: daysFromNow(-1),
        category: 'ضيافة',
        sourceOrDestination: 'محل تموينات',
        notes: 'شراء مستلزمات ضيافة للاجتماعات',
        createdById: adminUser.id,
      },
      {
        type: 'custody',
        amount: 2000.0,
        transactionDate: daysFromNow(-2),
        category: 'عهدة موظف',
        sourceOrDestination: 'أحمد العتيبي',
        notes: 'عهدة شهرية لمصاريف تشغيلية',
        createdById: managerUser.id,
      },
      {
        type: 'expense',
        amount: 500.0,
        transactionDate: daysFromNow(0),
        category: 'مستلزمات مكتبية',
        sourceOrDestination: 'مكتبة',
        notes: 'شراء أوراق وأقلام وملفات',
        createdById: adminUser.id,
      },
    ],
  });
  console.log(`✅ Financial transactions seeded (${financeRecords.count})`);

  // ==================== TASKS ====================
  await prisma.task.deleteMany();

  const tasks = await prisma.task.createMany({
    data: [
      {
        title: 'تحضير تقرير أسبوعي للمدير',
        description: 'تقرير عن المهام المنجزة والمعلقة خلال الأسبوع',
        assignedToId: adminUser.id,
        status: 'in_progress',
        priority: 'high',
        dueDate: daysFromNow(1),
        notes: 'التركيز على المهام ذات الأولوية العالية',
        createdById: superAdminUser.id,
      },
      {
        title: 'تجديد تأمين المركبات',
        description: 'مراجعة وثائق التأمين وتجديد المنتهي',
        assignedToId: managerUser.id,
        status: 'pending',
        priority: 'high',
        dueDate: daysFromNow(5),
        notes: 'تجديد تأمين مركبة لكزس أولاً لأن التأمين منتهي',
        createdById: superAdminUser.id,
      },
      {
        title: 'ترتيب ملفات الموظفين',
        description: 'تحديث ملفات الموظفين وإضافة المستندات الناقصة',
        assignedToId: adminUser.id,
        status: 'pending',
        priority: 'medium',
        dueDate: daysFromNow(10),
        notes: 'البدء بالموظفين الذين لديهم انتهاء قريب في الإقامة أو التأمين الطبي',
        createdById: managerUser.id,
      },
      {
        title: 'إعداد جدول المواعيد لشهر قادم',
        description: 'تنسيق المواعيد والاجتماعات مع الإدارة',
        assignedToId: viewerUser.id,
        status: 'completed',
        priority: 'low',
        dueDate: daysFromNow(-2),
        notes: 'تمت المراجعة من قبل مدير المكتب',
        createdById: adminUser.id,
      },
      {
        title: 'مراجعة أرصدة العهد',
        description: 'التأكد من صرف عهدة الموظفين حسب السياسة',
        assignedToId: managerUser.id,
        status: 'in_progress',
        priority: 'medium',
        dueDate: daysFromNow(3),
        notes: 'متابعة مع المحاسبة في حال وجود فروقات',
        createdById: superAdminUser.id,
      },
    ],
  });
  console.log(`✅ Tasks seeded (${tasks.count})`);

  // ==================== APPOINTMENTS ====================
  await prisma.appointment.deleteMany();

  const today = new Date();

  const appointments = await prisma.appointment.createMany({
    data: [
      {
        personName: 'صاحب السمو',
        appointmentDate: today,
        appointmentTime: '10:00',
        doctorName: 'اجتماع إداري',
        department: 'إدارة المكتب',
        location: 'قاعة الاجتماعات الرئيسية',
        notes: 'مناقشة خطة الربع القادم',
        status: 'scheduled',
        createdById: superAdminUser.id,
      },
      {
        personName: 'شركة الصيانة',
        appointmentDate: daysFromNow(1),
        appointmentTime: '12:30',
        doctorName: 'زيارة صيانة',
        department: 'الخدمات',
        location: 'مواقف المكتب',
        notes: 'فحص أنظمة التكييف والمولدات',
        status: 'scheduled',
        createdById: adminUser.id,
      },
      {
        personName: 'ممثل البنك',
        appointmentDate: daysFromNow(7),
        appointmentTime: '09:00',
        doctorName: 'اجتماع مالي',
        department: 'المالية',
        location: 'مكتب المدير المالي',
        notes: 'مناقشة خيارات الاستثمار الحالية',
        status: 'scheduled',
        createdById: managerUser.id,
      },
      {
        personName: 'شركة التأمين',
        appointmentDate: daysFromNow(-3),
        appointmentTime: '11:15',
        doctorName: 'مراجعة وثائق التأمين',
        department: 'المالية',
        location: 'قاعة الاجتماعات 2',
        notes: 'تم الانتهاء وتحديث الوثائق',
        status: 'completed',
        createdById: adminUser.id,
      },
      {
        personName: 'مورد الضيافة',
        appointmentDate: daysFromNow(2),
        appointmentTime: '14:00',
        doctorName: 'اجتماع توريد',
        department: 'الخدمات',
        location: 'استقبال المكتب',
        notes: 'مناقشة قائمة الضيافة الجديدة',
        status: 'scheduled',
        createdById: adminUser.id,
      },
    ],
  });
  console.log(`✅ Appointments seeded (${appointments.count})`);

  // ==================== NOTIFICATIONS ====================
  await prisma.notification.deleteMany();

  const notificationsData = [
    {
      userId: superAdminUser.id,
      title: 'تنبيه انتهاء إقامة موظف',
      body: 'إقامة الموظف سارة القحطاني ستنتهي خلال 5 أيام.',
      type: 'employee_expiry',
      relatedId: 'employee:2',
    },
    {
      userId: adminUser.id,
      title: 'انتهاء تأمين مركبة',
      body: 'تأمين مركبة لكزس LS منتهي، يرجى التجديد فوراً.',
      type: 'vehicle_expiry',
      relatedId: 'vehicle:2',
    },
    {
      userId: adminUser.id,
      title: 'موعد اليوم',
      body: 'لديك اجتماع مع صاحب السمو اليوم الساعة 10:00 صباحاً.',
      type: 'appointment_reminder',
      relatedId: 'appointment:1',
    },
    {
      userId: managerUser.id,
      title: 'مهمة ذات أولوية عالية',
      body: 'تحضير تقرير أسبوعي للمدير مستحق خلال 24 ساعة.',
      type: 'task_reminder',
      relatedId: 'task:1',
    },
    {
      userId: viewerUser.id,
      title: 'مرحبا بك في لوحة التحكم',
      body: 'يمكنك الآن استعراض التقارير والملخصات من لوحة التحكم.',
      type: 'system',
      relatedId: null,
    },
  ];

  await prisma.notification.createMany({ data: notificationsData });
  console.log(`✅ Notifications seeded (${notificationsData.length})`);

  // ==================== AUDIT LOGS ====================
  await prisma.auditLog.deleteMany();

  const auditLogsData = [
    {
      userId: superAdminUser.id,
      action: 'login',
      module: 'auth',
      recordId: null,
      details: 'تسجيل دخول ناجح لمدير النظام',
      ipAddress: '127.0.0.1',
    },
    {
      userId: superAdminUser.id,
      action: 'create',
      module: 'users',
      recordId: String(adminUser.id),
      details: 'إنشاء مستخدم جديد من نوع مشرف المكتب',
      ipAddress: '127.0.0.1',
    },
    {
      userId: adminUser.id,
      action: 'create',
      module: 'tasks',
      recordId: '1',
      details: 'إنشاء مهمة تحضير تقرير أسبوعي',
      ipAddress: '127.0.0.1',
    },
    {
      userId: adminUser.id,
      action: 'create',
      module: 'appointments',
      recordId: '1',
      details: 'إضافة موعد اجتماع مع صاحب السمو',
      ipAddress: '127.0.0.1',
    },
    {
      userId: managerUser.id,
      action: 'update',
      module: 'finance',
      recordId: '1',
      details: 'تحديث رصيد صندوق المكتب بعد المصاريف',
      ipAddress: '127.0.0.1',
    },
  ];

  await prisma.auditLog.createMany({ data: auditLogsData });
  console.log(`✅ Audit logs seeded (${auditLogsData.length})`);

  console.log('\n🎉 Database seeding completed with rich demo data!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

