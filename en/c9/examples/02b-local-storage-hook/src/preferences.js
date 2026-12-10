export const preferencesKey = "lecture09:list:v1";
export const compactKey = "lecture09:compact:v1";
export const defaults = { filter: "all", sort: "title_asc", page: 1 };

export function isPreferences(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    ["all", "active", "archived"].includes(value.filter) &&
    ["title_asc", "title_desc"].includes(value.sort) &&
    Number.isSafeInteger(value.page) &&
    value.page >= 1
  );
}
export const isBoolean = (value) => typeof value === "boolean";
