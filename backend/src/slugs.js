// "Mokoena Trading (Pty) Ltd" becomes "mokoena-trading".
export const slugify = (companyName) => {
  const slug = companyName
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\(pty\)|\b(ltd|limited|cc|inc)\b/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 30)
    .replace(/^-+|-+$/g, "");
  return slug || "company";
};

// Adds a number when another company already uses the same short name.
export const findFreeSlug = async (db, companyName) => {
  const base = slugify(companyName);
  const { rows } = await db.query(
    "select slug from accounts where slug = $1 or slug like $1 || '-%'",
    [base]
  );
  const taken = new Set(rows.map((row) => row.slug));
  if (!taken.has(base)) return base;
  let number = 2;
  while (taken.has(`${base}-${number}`)) number += 1;
  return `${base}-${number}`;
};
