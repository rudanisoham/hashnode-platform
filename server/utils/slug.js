export function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export async function createUniqueSlug(Model, title, excludeId) {
  const base = slugify(title) || 'post';
  let candidate = base;
  let suffix = 2;

  while (true) {
    const query = { slug: candidate };
    if (excludeId) query._id = { $ne: excludeId };
    if (!(await Model.exists(query))) return candidate;
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
}
