function buildDefaultFieldMapping(category = null) {
  const base = {
    full_name: 'name',
    name: 'name',
    phone_number: 'phone',
    phone: 'phone',
    email: 'email',
    company_name: 'company'
  };

  if (!category || typeof category !== 'object') {
    return base;
  }

  const subTypes = Array.isArray(category.subTypes) ? category.subTypes : [];
  if (subTypes.length > 0) {
    base.sub_type = 'subType';
  }

  const fieldsSchema = Array.isArray(category.fieldsSchema) ? category.fieldsSchema : [];
  for (const field of fieldsSchema) {
    const key = String(field?.key || '').trim();
    if (!key) continue;
    base[key.toLowerCase()] = `categoryData.${key}`;
  }

  return base;
}

module.exports = {
  buildDefaultFieldMapping
};
