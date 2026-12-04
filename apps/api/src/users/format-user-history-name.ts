export function formatUserHistoryName(user: {
  lastName: string;
  firstName: string;
  middleName: string | null;
}): string {
  const userName = [user.lastName, user.firstName, user.middleName]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" ");
  return userName || "Без имени";
}
