"use client";

import type { ApolloCache } from "@apollo/client";
import { useMutation, useQuery } from "@apollo/client/react";
import {
  Alert,
  Box,
  Button,
  Drawer,
  Pagination,
  Paper,
  Skeleton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import type { Theme } from "@mui/material/styles";
import { usePathname, useSearchParams } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { UserDetailsContent } from "@/app/(crm)/users/details/user-details-content";
import { UserHistorySection } from "@/app/(crm)/users/details/user-history-section";
import { UserFormContent } from "@/app/(crm)/users/form/user-form-content";
import { invalidateUsersList } from "@/app/(crm)/users/list/invalidate-users-list";
import type { UserRow } from "@/app/(crm)/users/ui/user-row";
import { RESEND_INVITE } from "@/shared/api/graphql/invites";
import { ME } from "@/shared/api/graphql/me";
import {
  ACTIVATE_USER,
  ARCHIVE_USER,
  DEACTIVATE_USER,
  GET_USER_HISTORY,
  GET_USERS,
  RESTORE_USER,
} from "@/shared/api/graphql/users";
import { formatFullName } from "@/shared/lib/person-name";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import {
  parseUsersFilters,
  type UsersFiltersType,
  usersFiltersToSearchParams,
} from "./list/filter-users";
import { UsersFilters } from "./list/users-filters";
import { UsersTable } from "./list/users-table";

const SKELETON_ROWS = ["row-1", "row-2", "row-3", "row-4", "row-5"];
const URL_UPDATE_DELAY_MS = 300;
const PAGE_SIZE = 20;

const API_STATUS_BY_FILTER = {
  "": undefined,
  active: "ACTIVE",
  inactive: "INACTIVE",
  archived: "ARCHIVED",
} as const;

type UserAction = { kind: "archive" | "restore"; user: UserRow };

type PanelState =
  | { type: "closed" }
  | { type: "create" }
  | { type: "view"; userId: string }
  | { type: "edit"; userId: string }
  | { type: "history"; userId: string };

const panelSurface = (theme: Theme) => ({
  backgroundColor: theme.vars.palette.background.paper,
  backgroundImage: `radial-gradient(
    ellipse at top right,
    color-mix(in srgb, ${theme.vars.palette.primary.main} 10%, transparent),
    transparent 65%
  )`,
  borderColor: `color-mix(
    in srgb,
    ${theme.vars.palette.primary.main} 22%,
    ${theme.vars.palette.divider}
  )`,
});

export const UsersList = () => {
  const { data: meData } = useQuery(ME);

  const [deactivateUser, { error: deactivateError }] = useMutation(DEACTIVATE_USER);

  const [activateUser, { error: activateError }] = useMutation(ACTIVATE_USER);

  const [resendInvite, { error: resendError }] = useMutation(RESEND_INVITE, {
    refetchQueries: [GET_USERS],
  });

  const [userAction, setUserAction] = useState<UserAction | null>(null);
  const [actionOpen, setActionOpen] = useState(false);

  const [archiveUser, { loading: archiveLoading, error: archiveError, reset: resetArchive }] =
    useMutation(ARCHIVE_USER);

  const [restoreUser, { loading: restoreLoading, error: restoreError, reset: resetRestore }] =
    useMutation(RESTORE_USER);

  const [pendingUserId, setPendingUserId] = useState<string | null>(null);
  const [panel, setPanel] = useState<PanelState>({ type: "closed" });
  const closePanel = () => setPanel({ type: "closed" });
  const theme = useTheme();
  const isWideScreen = useMediaQuery(theme.breakpoints.up("lg"));

  const pathName = usePathname();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.toString();

  const appliedFilters = parseUsersFilters(new URLSearchParams(urlQuery));

  const parsedPage = Number(searchParams.get("page"));

  const page =
    Number.isInteger(parsedPage) && parsedPage >= 1 && parsedPage <= 2_147_483_647 ? parsedPage : 1;

  const { data, loading, error } = useQuery(GET_USERS, {
    variables: {
      input: {
        page,
        pageSize: PAGE_SIZE,
        search: appliedFilters.q.trim() || undefined,
        role: appliedFilters.role || undefined,
        status: API_STATUS_BY_FILTER[appliedFilters.status],
      },
    },
  });

  const [filters, setLocalFilters] = useState<UsersFiltersType>(() =>
    parseUsersFilters(searchParams),
  );

  const urlTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastWrittenQueryRef = useRef<string | null>(null);

  useEffect(() => {
    const actualQuery = new URLSearchParams(window.location.search).toString();

    if (urlQuery !== actualQuery) return;

    if (lastWrittenQueryRef.current === urlQuery) {
      lastWrittenQueryRef.current = null;
      return;
    }

    if (urlTimerRef.current !== null) {
      clearTimeout(urlTimerRef.current);
      urlTimerRef.current = null;
    }

    lastWrittenQueryRef.current = null;

    setLocalFilters(parseUsersFilters(new URLSearchParams(urlQuery)));
  }, [urlQuery]);

  useEffect(() => {
    const handlePopState = () => {
      if (urlTimerRef.current !== null) {
        clearTimeout(urlTimerRef.current);
        urlTimerRef.current = null;
      }

      lastWrittenQueryRef.current = null;

      setLocalFilters(parseUsersFilters(new URLSearchParams(window.location.search)));
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);

      if (urlTimerRef.current !== null) {
        clearTimeout(urlTimerRef.current);
        urlTimerRef.current = null;
      }
    };
  }, []);

  const setFilters = (next: UsersFiltersType) => {
    setLocalFilters(next);
    if (urlTimerRef.current !== null) {
      clearTimeout(urlTimerRef.current);
    }
    const params = usersFiltersToSearchParams(next);
    const query = params.toString();
    const sourceQuery = new URLSearchParams(window.location.search).toString();
    urlTimerRef.current = setTimeout(() => {
      urlTimerRef.current = null;

      const currentQuery = new URLSearchParams(window.location.search).toString();

      if (window.location.pathname !== pathName || currentQuery !== sourceQuery) {
        return;
      }

      if (currentQuery === query) return;

      lastWrittenQueryRef.current = query;

      window.history.replaceState(null, "", query ? `${pathName}?${query}` : pathName);
    }, URL_UPDATE_DELAY_MS);
  };

  const handlePageChange = (nextPage: number) => {
    const params = new URLSearchParams(window.location.search);

    if (nextPage === 1) {
      params.delete("page");
    } else {
      params.set("page", String(nextPage));
    }

    const query = params.toString();
    window.history.pushState(null, "", query ? `${pathName}?${query}` : pathName);
  };

  const items = data?.users.items ?? [];
  const total = data?.users.total;
  const pageCount = Math.ceil((total ?? 0) / PAGE_SIZE);

  const appliedFiltersKey = usersFiltersToSearchParams(appliedFilters).toString();
  const filtersPending = usersFiltersToSearchParams(filters).toString() !== appliedFiltersKey;

  const [lastTotal, setLastTotal] = useState<{ filtersKey: string; total: number } | null>(null);

  useEffect(() => {
    if (loading || error || total === undefined) return;

    setLastTotal({
      filtersKey: appliedFiltersKey,
      total,
    });
  }, [appliedFiltersKey, error, loading, total]);

  const displayedTotal =
    total ?? (loading && lastTotal?.filtersKey === appliedFiltersKey ? lastTotal.total : undefined);

  useEffect(() => {
    if (loading || error || !data || filtersPending) return;

    const lastPage = Math.max(1, pageCount);
    if (page <= lastPage) return;

    const params = new URLSearchParams(window.location.search);

    if (window.location.pathname !== pathName || params.toString() !== urlQuery) {
      return;
    }

    if (lastPage === 1) {
      params.delete("page");
    } else {
      params.set("page", String(lastPage));
    }

    const query = params.toString();
    window.history.replaceState(null, "", query ? `${pathName}?${query}` : pathName);
  }, [data, error, filtersPending, loading, page, pageCount, pathName, urlQuery]);

  const hasActiveFilters = Boolean(
    appliedFilters.q.trim() || appliedFilters.role || appliedFilters.status,
  );

  const handleDeactivate = async (userId: string) => {
    setPendingUserId(userId);
    try {
      await deactivateUser({
        variables: { userId },
        update: invalidateUsersList,
        refetchQueries: [GET_USERS, { query: GET_USER_HISTORY, variables: { userId } }],
      });
    } catch {
      // Ошибка отображается через состояние мутации
    } finally {
      setPendingUserId(null);
    }
  };

  const handleActivate = async (userId: string) => {
    setPendingUserId(userId);
    try {
      await activateUser({
        variables: { userId },
        update: invalidateUsersList,
        refetchQueries: [GET_USERS, { query: GET_USER_HISTORY, variables: { userId } }],
      });
    } catch {
      // Ошибка отображается через состояние мутации
    } finally {
      setPendingUserId(null);
    }
  };

  const handleResendInvite = async (userId: string) => {
    setPendingUserId(userId);
    try {
      await resendInvite({ variables: { userId } });
    } catch {
      // Ошибка отображается через состояние мутации
    } finally {
      setPendingUserId(null);
    }
  };

  const isRestore = userAction?.kind === "restore";
  const actionLoading = isRestore ? restoreLoading : archiveLoading;
  const actionError = isRestore ? restoreError : archiveError;

  const handleOpenUserAction = (kind: UserAction["kind"], user: UserRow) => {
    setUserAction({ kind, user });
    if (kind === "restore") {
      resetRestore();
    } else {
      resetArchive();
    }
    setActionOpen(true);
  };

  const handleConfirmUserAction = async () => {
    if (!userAction || actionLoading) return;

    const userId = userAction.user.id;
    const options = {
      variables: { userId },
      update(cache: ApolloCache) {
        invalidateUsersList(cache);
      },
      refetchQueries: [GET_USERS, { query: GET_USER_HISTORY, variables: { userId } }],
    };

    try {
      userAction.kind === "restore" ? await restoreUser(options) : await archiveUser(options);
      setActionOpen(false);
      closePanel();
    } catch {
      // Ошибка уже доступна через archiveError. Оставь диалог открытым.
    }
  };

  const mutationError = deactivateError ?? activateError ?? resendError;

  const selectedUserId = "userId" in panel ? panel.userId : null;
  const selectedUser = items.find((user) => user.id === selectedUserId);

  let panelContent: ReactNode = null;

  if (panel.type === "view" && selectedUser) {
    panelContent = (
      <UserDetailsContent
        onArchive={() => handleOpenUserAction("archive", selectedUser)}
        onRestore={() => handleOpenUserAction("restore", selectedUser)}
        user={selectedUser}
        currentUserId={meData?.me?.id}
        pending={pendingUserId === selectedUser.id}
        onClose={closePanel}
        onEdit={(user) => setPanel({ type: "edit", userId: user.id })}
        onResendInvite={handleResendInvite}
        onActivate={handleActivate}
        onDeactivate={handleDeactivate}
        onOpenHistory={() => setPanel({ type: "history", userId: selectedUser.id })}
      />
    );
  } else if (panel.type === "edit" && selectedUser) {
    panelContent = <UserFormContent user={selectedUser} onClose={closePanel} />;
  } else if (panel.type === "create") {
    panelContent = <UserFormContent onClose={closePanel} />;
  } else if (panel.type === "history" && selectedUser) {
    panelContent = (
      <Stack sx={{ p: 3, gap: 2 }} data-user-panel-content>
        <Button
          onClick={() => setPanel({ type: "view", userId: selectedUser.id })}
          sx={{ alignSelf: "flex-start" }}
        >
          Назад к карточке
        </Button>

        <Typography component="h2" variant="h4">
          {formatFullName(selectedUser)}
        </Typography>

        <UserHistorySection userId={selectedUser.id} />
      </Stack>
    );
  }

  const isPanelOpen = panelContent !== null;
  const showInlinePanel = isWideScreen && isPanelOpen;

  let listContent: ReactNode;

  if (loading && !data) {
    listContent = (
      <Paper sx={{ p: 2 }}>
        <Stack sx={{ gap: 1.5 }}>
          {SKELETON_ROWS.map((row) => (
            <Skeleton key={row} variant="rounded" height={40} />
          ))}
        </Stack>
      </Paper>
    );
  } else if (error || !data) {
    listContent = <Alert severity="error">Не удалось загрузить пользователей</Alert>;
  } else if (items.length === 0) {
    listContent = (
      <Paper sx={{ p: 4, textAlign: "center" }}>
        <Typography color="text.secondary">
          {hasActiveFilters
            ? "Нет пользователей, соответствующих фильтрам"
            : "Пока нет пользователей"}
        </Typography>
        {hasActiveFilters && (
          <Button
            size="small"
            variant="text"
            color="inherit"
            onClick={() => setFilters({ q: "", role: "", status: "" })}
          >
            Сбросить фильтры
          </Button>
        )}
      </Paper>
    );
  } else {
    listContent = (
      <UsersTable
        selectedUserId={selectedUserId}
        users={items}
        onOpen={(user) => setPanel({ type: "view", userId: user.id })}
      />
    );
  }

  return (
    <>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: showInlinePanel
            ? "minmax(0, 1fr) minmax(360px, 40%)"
            : "minmax(0, 1fr)",
          alignItems: "start",
          gap: 2,
          mt: -2,
        }}
      >
        <Stack sx={{ gap: 2, minWidth: 0 }}>
          <Box
            component="section"
            aria-label="Поиск и управление пользователями"
            sx={{
              position: "sticky",
              top: 56,
              zIndex: 1,
              bgcolor: "background.paper",
              display: "flex",
              flexDirection: "column",
              gap: 2,
              pt: 4,
              pb: 2,
              borderBottom: "1px solid",
              borderColor: "divider",
            }}
          >
            <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
              <Typography variant="body2" color="text.secondary">
                {hasActiveFilters ? "Найдено" : "Всего"}: {displayedTotal ?? "—"}
              </Typography>
              <Button
                variant="contained"
                size="small"
                onClick={() => setPanel({ type: "create" })}
                sx={{ flexShrink: 0 }}
              >
                Добавить пользователя
              </Button>
            </Stack>
            <UsersFilters value={filters} onChange={setFilters} />
          </Box>
          {mutationError && <Alert severity="error">{mutationError.message}</Alert>}
          {listContent}
          {!error && pageCount > 1 && (
            <Pagination
              aria-label="Страницы пользователей"
              count={pageCount}
              page={page}
              onChange={(_, nextPage) => handlePageChange(nextPage)}
              disabled={loading || filtersPending}
              sx={{ alignSelf: "center" }}
            />
          )}
        </Stack>
        {showInlinePanel && (
          <Paper
            variant="outlined"
            sx={(theme) => ({
              ...panelSurface(theme),
              minWidth: 0,
              position: "sticky",
              top: 72,
              height: "calc(100dvh - 124px)",
              overflowY: panel.type === "view" || panel.type === "history" ? "auto" : "hidden",
              "@media (prefers-reduced-motion: no-preference)": {
                "& > [data-user-panel-content]": {
                  animation: "user-panel-fade-in 160ms ease-out",
                },
                "@keyframes user-panel-fade-in": {
                  from: { opacity: 0.82 },
                  to: { opacity: 1 },
                },
              },
            })}
          >
            {panelContent}
          </Paper>
        )}
      </Box>
      <Drawer
        anchor="right"
        open={!isWideScreen && isPanelOpen}
        onClose={closePanel}
        slotProps={{
          paper: {
            sx: (theme) => ({
              ...panelSurface(theme),
              width: { xs: "100%", sm: 420 },
            }),
          },
        }}
      >
        {!isWideScreen && panelContent}
      </Drawer>
      <ConfirmDialog
        open={actionOpen}
        loading={actionLoading}
        error={actionError?.message || null}
        title={isRestore ? "Восстановить сотрудника?" : "Отправить сотрудника в архив?"}
        confirmLabel={isRestore ? "Восстановить" : "В архив"}
        confirmColor={isRestore ? "primary" : "error"}
        description={
          isRestore
            ? `${formatFullName(userAction.user)} вернётся в основной список. Доступ останется выключенным.`
            : userAction?.user
              ? `${formatFullName(userAction?.user)} потеряет доступ. Карточка и история останутся в архиве.`
              : ""
        }
        onClose={() => setActionOpen(false)}
        onConfirm={handleConfirmUserAction}
      />
    </>
  );
};
