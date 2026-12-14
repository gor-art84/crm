import type { ApolloCache } from "@apollo/client";

export function invalidateUsersList(cache: ApolloCache) {
  cache.evict({ fieldName: "users" });
}
