/* eslint-disable */
import * as types from './graphql';
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n  query FioSuggestions($query: String!, $count: Int) {\n    fioSuggestions(query: $query, count: $count) {\n      value\n      name\n      surname\n      patronymic\n    }\n  }\n  ": typeof types.FioSuggestionsDocument,
    "\n  query CleanFio($query: String!) {\n    cleanFio(query: $query) {\n      result\n      surname\n      name\n      patronymic\n      gender\n      qc\n    }\n  }\n": typeof types.CleanFioDocument,
    "\n    query Hello {\n        hello\n    }\n": typeof types.HelloDocument,
    "\n  query InvitePreview($token: String!) {\n    invitePreview(token: $token) {\n      email\n      firstName\n    }\n  }\n": typeof types.InvitePreviewDocument,
    "\n  mutation AcceptInvite($input: AcceptInviteInput!) {\n    acceptInvite(input: $input)\n  }\n": typeof types.AcceptInviteDocument,
    "\n  mutation ResendInvite($userId: String!) {\n    resendInvite(userId: $userId)\n  }\n": typeof types.ResendInviteDocument,
    "\n  mutation Login($input: LoginInput!) {\n    login(input: $input) {\n        id\n        firstName\n        lastName\n        email\n        role\n        themeMode\n        density\n    }\n  }\n": typeof types.LoginDocument,
    "\n  mutation Logout {\n    logout\n  }\n": typeof types.LogoutDocument,
    "\n  query Me {\n    me {\n      id\n      email\n      firstName\n      middleName\n      lastName\n      role\n      jobTitle\n      avatarUrl\n      phone\n      telegram\n      whatsapp\n      maxAccount\n      birthDate\n      themeMode\n      density\n    }\n  }\n": typeof types.MeDocument,
    "\n  mutation UpdateMyProfile($input: UpdateMyProfileInput!) {\n    updateMyProfile(input: $input) {\n      id\n      email\n      firstName\n      middleName\n      lastName\n      role\n      jobTitle\n      avatarUrl\n      phone\n      telegram\n      whatsapp\n      maxAccount\n      birthDate\n    }\n  }\n": typeof types.UpdateMyProfileDocument,
    "\n  mutation UpdateMyUiSettings($input: UpdateMyUiSettingsInput!) {\n    updateMyUiSettings(input: $input) {\n      id\n      themeMode\n      density\n    }\n  }\n": typeof types.UpdateMyUiSettingsDocument,
    "\n  mutation ChangePassword($input: ChangePasswordInput!) {\n    changePassword(input: $input)\n  }\n": typeof types.ChangePasswordDocument,
    "\n  mutation DeleteMyAvatar {\n    deleteMyAvatar {\n      id\n      avatarUrl\n    }\n  }\n": typeof types.DeleteMyAvatarDocument,
    "\n  mutation RevokeOtherSessions {\n    revokeOtherSessions\n  }\n": typeof types.RevokeOtherSessionsDocument,
    "\n  query MyUserHistory {\n    myUserHistory {\n      id\n      createdAt\n      type\n      previousRole\n      newRole\n      actorName\n    }\n  }\n": typeof types.MyUserHistoryDocument,
    "\n  query MySessions {\n      mySessions {\n      id\n      isCurrent\n      issuedAt\n      browser\n      os\n      deviceType\n      }\n  }\n": typeof types.MySessionsDocument,
    "\n  mutation RevokeSession($id: ID!) {\n      revokeSession(id: $id)\n  }\n": typeof types.RevokeSessionDocument,
    "\n  query GetUsers($input: UsersListInput) {\n    users(input: $input) {\n      items {\n          id\n          email\n          firstName\n          middleName\n          lastName\n          phone\n          avatarUrl\n          role\n          birthDate\n          jobTitle\n          telegram\n          whatsapp\n          maxAccount\n          isActive\n          archivedAt\n          inviteStatus\n      }\n        total\n    }\n  }\n": typeof types.GetUsersDocument,
    "\n  mutation CreateUser($createUserInput: CreateUserInput!) {\n    createUser(createUserInput: $createUserInput) {\n      id\n      email\n      firstName\n      middleName\n      lastName\n      phone\n      avatarUrl\n      role\n      birthDate\n      jobTitle\n      telegram\n      whatsapp\n      maxAccount\n      isActive\n      inviteStatus\n    }\n  }\n": typeof types.CreateUserDocument,
    "\n  mutation DeactivateUser($userId: String!) {\n    deactivateUser(userId: $userId) {\n      id\n      email\n      firstName\n      middleName\n      lastName\n      phone\n      avatarUrl\n      role\n      birthDate\n      jobTitle\n      telegram\n      whatsapp\n      maxAccount\n      isActive\n      inviteStatus\n    }\n  }\n": typeof types.DeactivateUserDocument,
    "\n  mutation ActivateUser($userId: String!) {\n    activateUser(userId: $userId) {\n      id\n      email\n      firstName\n      middleName\n      lastName\n      phone\n      avatarUrl\n      role\n      birthDate\n      jobTitle\n      telegram\n      whatsapp\n      maxAccount\n      isActive\n      inviteStatus\n    }\n  }\n": typeof types.ActivateUserDocument,
    "\n  mutation UpdateUser($userId: String!, $updateUserInput: UpdateUserInput!) {\n    updateUser(userId: $userId, updateUserInput: $updateUserInput) {\n      id\n      email\n      firstName\n      middleName\n      lastName\n      phone\n      avatarUrl\n      role\n      birthDate\n      jobTitle\n      telegram\n      whatsapp\n      maxAccount\n      isActive\n      inviteStatus\n    }\n  }\n": typeof types.UpdateUserDocument,
    "\n  query GetUserHistory($userId: String!) {\n      userHistory(userId: $userId) {\n          id\n          type\n          createdAt\n          actorUserId\n          actorName\n          previousRole\n          newRole\n      }\n  }\n": typeof types.GetUserHistoryDocument,
    "\n  mutation ArchiveUser($userId: String!) {\n      archiveUser(userId: $userId) {\n          id\n          isActive\n          archivedAt\n          __typename\n      }\n  }\n": typeof types.ArchiveUserDocument,
    "\n  mutation RestoreUser($userId: String!) {\n      restoreUser(userId: $userId) {\n          id\n          isActive\n          archivedAt\n          __typename\n      }\n  }\n": typeof types.RestoreUserDocument,
    "\n    query GetUserHistoryFeedPage($type: UserHistoryEventType, $after: String, $subjectUserId: String) {\n        userHistoryFeedPage(type: $type, after: $after, subjectUserId: $subjectUserId) {\n            items {\n                id\n                type\n                createdAt\n                actorUserId\n                actorName\n                subjectUserId\n                subjectName\n                previousRole\n                newRole\n            }\n            nextCursor\n        }\n    }\n": typeof types.GetUserHistoryFeedPageDocument,
    "\n    query GetUserHistorySubjects($input: UserHistorySubjectInput!) {\n        userHistorySubjects(input: $input) {\n            total\n            items {\n                id\n                name\n                lastEvent {\n                    type\n                    createdAt\n                }\n            }\n        }\n    }\n": typeof types.GetUserHistorySubjectsDocument,
};
const documents: Documents = {
    "\n  query FioSuggestions($query: String!, $count: Int) {\n    fioSuggestions(query: $query, count: $count) {\n      value\n      name\n      surname\n      patronymic\n    }\n  }\n  ": types.FioSuggestionsDocument,
    "\n  query CleanFio($query: String!) {\n    cleanFio(query: $query) {\n      result\n      surname\n      name\n      patronymic\n      gender\n      qc\n    }\n  }\n": types.CleanFioDocument,
    "\n    query Hello {\n        hello\n    }\n": types.HelloDocument,
    "\n  query InvitePreview($token: String!) {\n    invitePreview(token: $token) {\n      email\n      firstName\n    }\n  }\n": types.InvitePreviewDocument,
    "\n  mutation AcceptInvite($input: AcceptInviteInput!) {\n    acceptInvite(input: $input)\n  }\n": types.AcceptInviteDocument,
    "\n  mutation ResendInvite($userId: String!) {\n    resendInvite(userId: $userId)\n  }\n": types.ResendInviteDocument,
    "\n  mutation Login($input: LoginInput!) {\n    login(input: $input) {\n        id\n        firstName\n        lastName\n        email\n        role\n        themeMode\n        density\n    }\n  }\n": types.LoginDocument,
    "\n  mutation Logout {\n    logout\n  }\n": types.LogoutDocument,
    "\n  query Me {\n    me {\n      id\n      email\n      firstName\n      middleName\n      lastName\n      role\n      jobTitle\n      avatarUrl\n      phone\n      telegram\n      whatsapp\n      maxAccount\n      birthDate\n      themeMode\n      density\n    }\n  }\n": types.MeDocument,
    "\n  mutation UpdateMyProfile($input: UpdateMyProfileInput!) {\n    updateMyProfile(input: $input) {\n      id\n      email\n      firstName\n      middleName\n      lastName\n      role\n      jobTitle\n      avatarUrl\n      phone\n      telegram\n      whatsapp\n      maxAccount\n      birthDate\n    }\n  }\n": types.UpdateMyProfileDocument,
    "\n  mutation UpdateMyUiSettings($input: UpdateMyUiSettingsInput!) {\n    updateMyUiSettings(input: $input) {\n      id\n      themeMode\n      density\n    }\n  }\n": types.UpdateMyUiSettingsDocument,
    "\n  mutation ChangePassword($input: ChangePasswordInput!) {\n    changePassword(input: $input)\n  }\n": types.ChangePasswordDocument,
    "\n  mutation DeleteMyAvatar {\n    deleteMyAvatar {\n      id\n      avatarUrl\n    }\n  }\n": types.DeleteMyAvatarDocument,
    "\n  mutation RevokeOtherSessions {\n    revokeOtherSessions\n  }\n": types.RevokeOtherSessionsDocument,
    "\n  query MyUserHistory {\n    myUserHistory {\n      id\n      createdAt\n      type\n      previousRole\n      newRole\n      actorName\n    }\n  }\n": types.MyUserHistoryDocument,
    "\n  query MySessions {\n      mySessions {\n      id\n      isCurrent\n      issuedAt\n      browser\n      os\n      deviceType\n      }\n  }\n": types.MySessionsDocument,
    "\n  mutation RevokeSession($id: ID!) {\n      revokeSession(id: $id)\n  }\n": types.RevokeSessionDocument,
    "\n  query GetUsers($input: UsersListInput) {\n    users(input: $input) {\n      items {\n          id\n          email\n          firstName\n          middleName\n          lastName\n          phone\n          avatarUrl\n          role\n          birthDate\n          jobTitle\n          telegram\n          whatsapp\n          maxAccount\n          isActive\n          archivedAt\n          inviteStatus\n      }\n        total\n    }\n  }\n": types.GetUsersDocument,
    "\n  mutation CreateUser($createUserInput: CreateUserInput!) {\n    createUser(createUserInput: $createUserInput) {\n      id\n      email\n      firstName\n      middleName\n      lastName\n      phone\n      avatarUrl\n      role\n      birthDate\n      jobTitle\n      telegram\n      whatsapp\n      maxAccount\n      isActive\n      inviteStatus\n    }\n  }\n": types.CreateUserDocument,
    "\n  mutation DeactivateUser($userId: String!) {\n    deactivateUser(userId: $userId) {\n      id\n      email\n      firstName\n      middleName\n      lastName\n      phone\n      avatarUrl\n      role\n      birthDate\n      jobTitle\n      telegram\n      whatsapp\n      maxAccount\n      isActive\n      inviteStatus\n    }\n  }\n": types.DeactivateUserDocument,
    "\n  mutation ActivateUser($userId: String!) {\n    activateUser(userId: $userId) {\n      id\n      email\n      firstName\n      middleName\n      lastName\n      phone\n      avatarUrl\n      role\n      birthDate\n      jobTitle\n      telegram\n      whatsapp\n      maxAccount\n      isActive\n      inviteStatus\n    }\n  }\n": types.ActivateUserDocument,
    "\n  mutation UpdateUser($userId: String!, $updateUserInput: UpdateUserInput!) {\n    updateUser(userId: $userId, updateUserInput: $updateUserInput) {\n      id\n      email\n      firstName\n      middleName\n      lastName\n      phone\n      avatarUrl\n      role\n      birthDate\n      jobTitle\n      telegram\n      whatsapp\n      maxAccount\n      isActive\n      inviteStatus\n    }\n  }\n": types.UpdateUserDocument,
    "\n  query GetUserHistory($userId: String!) {\n      userHistory(userId: $userId) {\n          id\n          type\n          createdAt\n          actorUserId\n          actorName\n          previousRole\n          newRole\n      }\n  }\n": types.GetUserHistoryDocument,
    "\n  mutation ArchiveUser($userId: String!) {\n      archiveUser(userId: $userId) {\n          id\n          isActive\n          archivedAt\n          __typename\n      }\n  }\n": types.ArchiveUserDocument,
    "\n  mutation RestoreUser($userId: String!) {\n      restoreUser(userId: $userId) {\n          id\n          isActive\n          archivedAt\n          __typename\n      }\n  }\n": types.RestoreUserDocument,
    "\n    query GetUserHistoryFeedPage($type: UserHistoryEventType, $after: String, $subjectUserId: String) {\n        userHistoryFeedPage(type: $type, after: $after, subjectUserId: $subjectUserId) {\n            items {\n                id\n                type\n                createdAt\n                actorUserId\n                actorName\n                subjectUserId\n                subjectName\n                previousRole\n                newRole\n            }\n            nextCursor\n        }\n    }\n": types.GetUserHistoryFeedPageDocument,
    "\n    query GetUserHistorySubjects($input: UserHistorySubjectInput!) {\n        userHistorySubjects(input: $input) {\n            total\n            items {\n                id\n                name\n                lastEvent {\n                    type\n                    createdAt\n                }\n            }\n        }\n    }\n": types.GetUserHistorySubjectsDocument,
};

/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = gql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function gql(source: string): unknown;

/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query FioSuggestions($query: String!, $count: Int) {\n    fioSuggestions(query: $query, count: $count) {\n      value\n      name\n      surname\n      patronymic\n    }\n  }\n  "): (typeof documents)["\n  query FioSuggestions($query: String!, $count: Int) {\n    fioSuggestions(query: $query, count: $count) {\n      value\n      name\n      surname\n      patronymic\n    }\n  }\n  "];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query CleanFio($query: String!) {\n    cleanFio(query: $query) {\n      result\n      surname\n      name\n      patronymic\n      gender\n      qc\n    }\n  }\n"): (typeof documents)["\n  query CleanFio($query: String!) {\n    cleanFio(query: $query) {\n      result\n      surname\n      name\n      patronymic\n      gender\n      qc\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n    query Hello {\n        hello\n    }\n"): (typeof documents)["\n    query Hello {\n        hello\n    }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query InvitePreview($token: String!) {\n    invitePreview(token: $token) {\n      email\n      firstName\n    }\n  }\n"): (typeof documents)["\n  query InvitePreview($token: String!) {\n    invitePreview(token: $token) {\n      email\n      firstName\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation AcceptInvite($input: AcceptInviteInput!) {\n    acceptInvite(input: $input)\n  }\n"): (typeof documents)["\n  mutation AcceptInvite($input: AcceptInviteInput!) {\n    acceptInvite(input: $input)\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation ResendInvite($userId: String!) {\n    resendInvite(userId: $userId)\n  }\n"): (typeof documents)["\n  mutation ResendInvite($userId: String!) {\n    resendInvite(userId: $userId)\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation Login($input: LoginInput!) {\n    login(input: $input) {\n        id\n        firstName\n        lastName\n        email\n        role\n        themeMode\n        density\n    }\n  }\n"): (typeof documents)["\n  mutation Login($input: LoginInput!) {\n    login(input: $input) {\n        id\n        firstName\n        lastName\n        email\n        role\n        themeMode\n        density\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation Logout {\n    logout\n  }\n"): (typeof documents)["\n  mutation Logout {\n    logout\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query Me {\n    me {\n      id\n      email\n      firstName\n      middleName\n      lastName\n      role\n      jobTitle\n      avatarUrl\n      phone\n      telegram\n      whatsapp\n      maxAccount\n      birthDate\n      themeMode\n      density\n    }\n  }\n"): (typeof documents)["\n  query Me {\n    me {\n      id\n      email\n      firstName\n      middleName\n      lastName\n      role\n      jobTitle\n      avatarUrl\n      phone\n      telegram\n      whatsapp\n      maxAccount\n      birthDate\n      themeMode\n      density\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation UpdateMyProfile($input: UpdateMyProfileInput!) {\n    updateMyProfile(input: $input) {\n      id\n      email\n      firstName\n      middleName\n      lastName\n      role\n      jobTitle\n      avatarUrl\n      phone\n      telegram\n      whatsapp\n      maxAccount\n      birthDate\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateMyProfile($input: UpdateMyProfileInput!) {\n    updateMyProfile(input: $input) {\n      id\n      email\n      firstName\n      middleName\n      lastName\n      role\n      jobTitle\n      avatarUrl\n      phone\n      telegram\n      whatsapp\n      maxAccount\n      birthDate\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation UpdateMyUiSettings($input: UpdateMyUiSettingsInput!) {\n    updateMyUiSettings(input: $input) {\n      id\n      themeMode\n      density\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateMyUiSettings($input: UpdateMyUiSettingsInput!) {\n    updateMyUiSettings(input: $input) {\n      id\n      themeMode\n      density\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation ChangePassword($input: ChangePasswordInput!) {\n    changePassword(input: $input)\n  }\n"): (typeof documents)["\n  mutation ChangePassword($input: ChangePasswordInput!) {\n    changePassword(input: $input)\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation DeleteMyAvatar {\n    deleteMyAvatar {\n      id\n      avatarUrl\n    }\n  }\n"): (typeof documents)["\n  mutation DeleteMyAvatar {\n    deleteMyAvatar {\n      id\n      avatarUrl\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation RevokeOtherSessions {\n    revokeOtherSessions\n  }\n"): (typeof documents)["\n  mutation RevokeOtherSessions {\n    revokeOtherSessions\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query MyUserHistory {\n    myUserHistory {\n      id\n      createdAt\n      type\n      previousRole\n      newRole\n      actorName\n    }\n  }\n"): (typeof documents)["\n  query MyUserHistory {\n    myUserHistory {\n      id\n      createdAt\n      type\n      previousRole\n      newRole\n      actorName\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query MySessions {\n      mySessions {\n      id\n      isCurrent\n      issuedAt\n      browser\n      os\n      deviceType\n      }\n  }\n"): (typeof documents)["\n  query MySessions {\n      mySessions {\n      id\n      isCurrent\n      issuedAt\n      browser\n      os\n      deviceType\n      }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation RevokeSession($id: ID!) {\n      revokeSession(id: $id)\n  }\n"): (typeof documents)["\n  mutation RevokeSession($id: ID!) {\n      revokeSession(id: $id)\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query GetUsers($input: UsersListInput) {\n    users(input: $input) {\n      items {\n          id\n          email\n          firstName\n          middleName\n          lastName\n          phone\n          avatarUrl\n          role\n          birthDate\n          jobTitle\n          telegram\n          whatsapp\n          maxAccount\n          isActive\n          archivedAt\n          inviteStatus\n      }\n        total\n    }\n  }\n"): (typeof documents)["\n  query GetUsers($input: UsersListInput) {\n    users(input: $input) {\n      items {\n          id\n          email\n          firstName\n          middleName\n          lastName\n          phone\n          avatarUrl\n          role\n          birthDate\n          jobTitle\n          telegram\n          whatsapp\n          maxAccount\n          isActive\n          archivedAt\n          inviteStatus\n      }\n        total\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation CreateUser($createUserInput: CreateUserInput!) {\n    createUser(createUserInput: $createUserInput) {\n      id\n      email\n      firstName\n      middleName\n      lastName\n      phone\n      avatarUrl\n      role\n      birthDate\n      jobTitle\n      telegram\n      whatsapp\n      maxAccount\n      isActive\n      inviteStatus\n    }\n  }\n"): (typeof documents)["\n  mutation CreateUser($createUserInput: CreateUserInput!) {\n    createUser(createUserInput: $createUserInput) {\n      id\n      email\n      firstName\n      middleName\n      lastName\n      phone\n      avatarUrl\n      role\n      birthDate\n      jobTitle\n      telegram\n      whatsapp\n      maxAccount\n      isActive\n      inviteStatus\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation DeactivateUser($userId: String!) {\n    deactivateUser(userId: $userId) {\n      id\n      email\n      firstName\n      middleName\n      lastName\n      phone\n      avatarUrl\n      role\n      birthDate\n      jobTitle\n      telegram\n      whatsapp\n      maxAccount\n      isActive\n      inviteStatus\n    }\n  }\n"): (typeof documents)["\n  mutation DeactivateUser($userId: String!) {\n    deactivateUser(userId: $userId) {\n      id\n      email\n      firstName\n      middleName\n      lastName\n      phone\n      avatarUrl\n      role\n      birthDate\n      jobTitle\n      telegram\n      whatsapp\n      maxAccount\n      isActive\n      inviteStatus\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation ActivateUser($userId: String!) {\n    activateUser(userId: $userId) {\n      id\n      email\n      firstName\n      middleName\n      lastName\n      phone\n      avatarUrl\n      role\n      birthDate\n      jobTitle\n      telegram\n      whatsapp\n      maxAccount\n      isActive\n      inviteStatus\n    }\n  }\n"): (typeof documents)["\n  mutation ActivateUser($userId: String!) {\n    activateUser(userId: $userId) {\n      id\n      email\n      firstName\n      middleName\n      lastName\n      phone\n      avatarUrl\n      role\n      birthDate\n      jobTitle\n      telegram\n      whatsapp\n      maxAccount\n      isActive\n      inviteStatus\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation UpdateUser($userId: String!, $updateUserInput: UpdateUserInput!) {\n    updateUser(userId: $userId, updateUserInput: $updateUserInput) {\n      id\n      email\n      firstName\n      middleName\n      lastName\n      phone\n      avatarUrl\n      role\n      birthDate\n      jobTitle\n      telegram\n      whatsapp\n      maxAccount\n      isActive\n      inviteStatus\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateUser($userId: String!, $updateUserInput: UpdateUserInput!) {\n    updateUser(userId: $userId, updateUserInput: $updateUserInput) {\n      id\n      email\n      firstName\n      middleName\n      lastName\n      phone\n      avatarUrl\n      role\n      birthDate\n      jobTitle\n      telegram\n      whatsapp\n      maxAccount\n      isActive\n      inviteStatus\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query GetUserHistory($userId: String!) {\n      userHistory(userId: $userId) {\n          id\n          type\n          createdAt\n          actorUserId\n          actorName\n          previousRole\n          newRole\n      }\n  }\n"): (typeof documents)["\n  query GetUserHistory($userId: String!) {\n      userHistory(userId: $userId) {\n          id\n          type\n          createdAt\n          actorUserId\n          actorName\n          previousRole\n          newRole\n      }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation ArchiveUser($userId: String!) {\n      archiveUser(userId: $userId) {\n          id\n          isActive\n          archivedAt\n          __typename\n      }\n  }\n"): (typeof documents)["\n  mutation ArchiveUser($userId: String!) {\n      archiveUser(userId: $userId) {\n          id\n          isActive\n          archivedAt\n          __typename\n      }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation RestoreUser($userId: String!) {\n      restoreUser(userId: $userId) {\n          id\n          isActive\n          archivedAt\n          __typename\n      }\n  }\n"): (typeof documents)["\n  mutation RestoreUser($userId: String!) {\n      restoreUser(userId: $userId) {\n          id\n          isActive\n          archivedAt\n          __typename\n      }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n    query GetUserHistoryFeedPage($type: UserHistoryEventType, $after: String, $subjectUserId: String) {\n        userHistoryFeedPage(type: $type, after: $after, subjectUserId: $subjectUserId) {\n            items {\n                id\n                type\n                createdAt\n                actorUserId\n                actorName\n                subjectUserId\n                subjectName\n                previousRole\n                newRole\n            }\n            nextCursor\n        }\n    }\n"): (typeof documents)["\n    query GetUserHistoryFeedPage($type: UserHistoryEventType, $after: String, $subjectUserId: String) {\n        userHistoryFeedPage(type: $type, after: $after, subjectUserId: $subjectUserId) {\n            items {\n                id\n                type\n                createdAt\n                actorUserId\n                actorName\n                subjectUserId\n                subjectName\n                previousRole\n                newRole\n            }\n            nextCursor\n        }\n    }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n    query GetUserHistorySubjects($input: UserHistorySubjectInput!) {\n        userHistorySubjects(input: $input) {\n            total\n            items {\n                id\n                name\n                lastEvent {\n                    type\n                    createdAt\n                }\n            }\n        }\n    }\n"): (typeof documents)["\n    query GetUserHistorySubjects($input: UserHistorySubjectInput!) {\n        userHistorySubjects(input: $input) {\n            total\n            items {\n                id\n                name\n                lastEvent {\n                    type\n                    createdAt\n                }\n            }\n        }\n    }\n"];

export function gql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;