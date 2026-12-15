"use client";

import { useQuery } from "@apollo/client/react";
import {
  Alert,
  Box,
  Button,
  ButtonBase,
  MenuItem,
  Pagination,
  Paper,
  Skeleton,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import dayjs from "dayjs";
import { type ReactNode, useEffect, useState } from "react";
import { EVENT_LABELS } from "@/app/(crm)/users/details/user-history-section";
import type { UserHistoryEventType } from "@/generated/graphql";
import { GET_USER_HISTORY_FEED_PAGE, GET_USER_HISTORY_SUBJECTS } from "@/shared/api/graphql/users";
import { ROLE_LABELS } from "@/shared/model/roles";
import { SearchField } from "@/shared/ui/search-field";

const journalGrid = {
  gridTemplateColumns: {
    xs: "minmax(0, 1fr)",
    md: "minmax(0, 1.3fr) repeat(2, minmax(0, 1fr)) 136px",
  },
  columnGap: 2,
  alignItems: "start",
  px: { xs: 1.5, md: 2 },
} as const;

const SUBJECTS_PAGE_SIZE = 20;
const SUBJECTS_SEARCH_DELAY_MS = 300;

export default function ActivityJournalPage() {
  const [subjectsQuery, setSubjectsQuery] = useState({ page: 1, search: "" });
  const { page: subjectsPage, search } = subjectsQuery;

  const [lastTotal, setLastTotal] = useState<{ search: string; total: number } | null>(null);
  const [searchText, setSearchText] = useState("");
  const draftSearch = searchText.trim();
  const searchPending = draftSearch !== search;
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const {
    data: subjectsData,
    loading: subjectsLoading,
    error: subjectsError,
    previousData: subjectsPreviousData,
  } = useQuery(GET_USER_HISTORY_SUBJECTS, {
    ssr: false,
    fetchPolicy: "network-only",
    variables: {
      input: { page: subjectsPage, pageSize: SUBJECTS_PAGE_SIZE, search: search || undefined },
    },
  });

  const subjects =
    subjectsData?.userHistorySubjects.items ??
    (subjectsLoading ? subjectsPreviousData?.userHistorySubjects.items : undefined) ??
    [];

  const subjectsUpdating = searchPending || subjectsLoading;

  const currentTotal = subjectsData?.userHistorySubjects.total;

  useEffect(() => {
    if (draftSearch === search) return;

    const timer = setTimeout(() => {
      setSubjectsQuery({ page: 1, search: draftSearch });
      setSelectedSubjectId(null);
    }, SUBJECTS_SEARCH_DELAY_MS);

    return () => clearTimeout(timer);
  }, [draftSearch, search]);

  useEffect(() => {
    if (subjectsLoading || subjectsError || currentTotal === undefined) return;

    setLastTotal({ search, total: currentTotal });
  }, [currentTotal, search, subjectsError, subjectsLoading]);

  const totalForSameSearch = lastTotal?.search === search ? lastTotal.total : undefined;
  const total = subjectsLoading ? totalForSameSearch : currentTotal;

  const pageCount = Math.ceil((total ?? 0) / SUBJECTS_PAGE_SIZE);

  let subjectsContent: ReactNode;

  if (subjectsLoading && subjects.length === 0) {
    subjectsContent = <Skeleton variant="rounded" height={40} />;
  } else if (subjectsError) {
    subjectsContent = <Alert severity="error">Не удалось загрузить список сотрудников</Alert>;
  } else if (subjects.length === 0) {
    subjectsContent = (
      <Typography variant="body2" color="text.secondary">
        {search ? "Сотрудники не найдены" : "Нет сотрудников с историей"}
      </Typography>
    );
  } else {
    subjectsContent = (
      <TableContainer>
        <Table size="small" aria-label="Сотрудники с историей">
          <TableHead>
            <TableRow>
              <TableCell>Сотрудник</TableCell>
              <TableCell>Последнее событие</TableCell>
              <TableCell>Дата и время</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {subjects.map((subject) => {
              const lastEvent = subject.lastEvent;

              return (
                <TableRow key={subject.id} selected={selectedSubjectId === subject.id}>
                  <TableCell>
                    <ButtonBase
                      type="button"
                      disabled={subjectsUpdating}
                      onClick={() => setSelectedSubjectId(subject.id)}
                    >
                      {subject.name}
                    </ButtonBase>
                  </TableCell>
                  <TableCell>{lastEvent ? EVENT_LABELS[lastEvent.type] : "—"}</TableCell>
                  <TableCell>
                    {lastEvent ? dayjs(lastEvent.createdAt).format("DD.MM.YYYY HH:mm") : "—"}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    );
  }

  return (
    <Stack sx={{ gap: 2 }}>
      <Typography component="h1" variant="h2">
        Журнал действий
      </Typography>
      <Tabs value="users" aria-label="Сущности журнала">
        <Tab
          label="Пользователи"
          value="users"
          id="journal-users-tab"
          aria-controls="journal-users-panel"
        />
      </Tabs>

      <Stack
        role="tabpanel"
        id="journal-users-panel"
        aria-labelledby="journal-users-tab"
        tabIndex={0}
        sx={{ gap: 2 }}
      >
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Stack sx={{ gap: 2 }}>
            <Box sx={{ width: { xs: "100%", sm: 360 } }}>
              <SearchField label="Поиск по ФИО" value={searchText} onChange={setSearchText} />
            </Box>
            <Box
              aria-busy={subjectsLoading}
              sx={{ opacity: subjectsLoading && subjects.length > 0 ? 0.65 : 1 }}
            >
              {subjectsContent}
            </Box>

            {pageCount > 1 && !subjectsError && (
              <Pagination
                aria-label="Страницы сотрудников журнала"
                count={pageCount}
                page={subjectsPage}
                disabled={subjectsUpdating}
                onChange={(_, nextPage) => {
                  if (nextPage === subjectsPage) return;

                  setSubjectsQuery((current) => ({ ...current, page: nextPage }));
                  setSelectedSubjectId(null);
                }}
                sx={{ alignSelf: "center" }}
              />
            )}
          </Stack>
        </Paper>

        {selectedSubjectId !== null && (
          <UserHistoryEvents
            key={selectedSubjectId}
            subjectUserId={selectedSubjectId}
            onClose={() => setSelectedSubjectId(null)}
          />
        )}
      </Stack>
    </Stack>
  );
}

function UserHistoryEvents({
  subjectUserId,
  onClose,
}: {
  subjectUserId: string;
  onClose: () => void;
}) {
  const [selectedType, setSelectedType] = useState<UserHistoryEventType | "all">("all");
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(false);
  const { data, loading, error, fetchMore } = useQuery(GET_USER_HISTORY_FEED_PAGE, {
    ssr: false,
    fetchPolicy: "network-only",
    variables: {
      type: selectedType === "all" ? undefined : selectedType,
      subjectUserId,
    },
  });
  const events = data?.userHistoryFeedPage.items ?? [];
  const nextCursor = data?.userHistoryFeedPage.nextCursor;

  let content: ReactNode;

  async function handleLoadMore() {
    if (!nextCursor || loading || loadingMore) return;
    setLoadingMore(true);
    setLoadMoreError(false);

    try {
      await fetchMore({
        variables: { after: nextCursor },
        updateQuery(previous, { fetchMoreResult }) {
          const previousPage = previous.userHistoryFeedPage;
          const nextPage = fetchMoreResult.userHistoryFeedPage;

          return {
            ...previous,
            userHistoryFeedPage: {
              ...nextPage,
              items: [...previousPage.items, ...nextPage.items],
            },
          };
        },
      });
    } catch {
      setLoadMoreError(true);
    } finally {
      setLoadingMore(false);
    }
  }

  if (loading && !loadingMore) {
    content = (
      <Stack sx={{ p: 2, gap: 1 }}>
        {["first", "second", "third"].map((row) => (
          <Skeleton key={row} variant="rounded" height={40} />
        ))}
      </Stack>
    );
  } else if (error) {
    content = (
      <Box sx={{ p: 2 }}>
        <Alert severity="error">Не удалось загрузить журнал действий</Alert>
      </Box>
    );
  } else if (events.length === 0) {
    content = (
      <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>
        Событий пока нет
      </Typography>
    );
  } else {
    content = (
      <>
        <Box
          sx={{
            ...journalGrid,
            display: { xs: "none", md: "grid" },
            py: 1,
            borderBottom: 1,
            borderColor: "divider",
          }}
        >
          {["Действие", "Сотрудник", "Кто выполнил", "Дата и время"].map((label) => (
            <Typography key={label} variant="caption" color="text.secondary">
              {label}
            </Typography>
          ))}
        </Box>
        <Stack component="ul" sx={{ m: 0, p: 0, listStyle: "none" }}>
          {events.map((event) => (
            <Box
              component="li"
              key={event.id}
              sx={{
                ...journalGrid,
                display: "grid",
                rowGap: 0.5,
                py: 1.25,
                "&:not(:last-child)": {
                  borderBottom: 1,
                  borderColor: "divider",
                },
              }}
            >
              <Stack sx={{ gap: 0.25 }}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {EVENT_LABELS[event.type]}
                </Typography>

                {event.previousRole && event.newRole && (
                  <Typography variant="caption" color="text.secondary">
                    {ROLE_LABELS[event.previousRole]} → {ROLE_LABELS[event.newRole]}
                  </Typography>
                )}
              </Stack>

              <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>
                <Typography
                  component="span"
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: { xs: "inline", md: "none" }, mr: 1 }}
                >
                  Сотрудник
                </Typography>
                {event.subjectName}
              </Typography>

              <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>
                <Typography
                  component="span"
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: { xs: "inline", md: "none" }, mr: 1 }}
                >
                  Автор
                </Typography>
                {event.actorName}
              </Typography>

              <Typography
                component="time"
                dateTime={event.createdAt}
                variant="caption"
                color="text.secondary"
                sx={{ fontVariantNumeric: "tabular-nums" }}
              >
                {dayjs(event.createdAt).format("DD.MM.YYYY HH:mm")}
              </Typography>
            </Box>
          ))}
        </Stack>
      </>
    );
  }
  return (
    <Stack sx={{ gap: 2 }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        sx={{ gap: 1, justifyContent: "space-between" }}
      >
        <TextField
          select
          size="small"
          label="Тип события"
          value={selectedType}
          disabled={loadingMore}
          onChange={(event) => {
            setLoadMoreError(false);
            setSelectedType(event.target.value as UserHistoryEventType | "all");
          }}
          sx={{ width: { xs: "100%", sm: 280 } }}
        >
          <MenuItem value="all">Все события</MenuItem>

          {Object.entries(EVENT_LABELS).map(([type, label]) => (
            <MenuItem key={type} value={type}>
              {label}
            </MenuItem>
          ))}
        </TextField>
        <Button type="button" onClick={onClose}>
          Закрыть историю
        </Button>
      </Stack>

      <Paper variant="outlined">
        {content}
        {(nextCursor || loadMoreError) && (
          <Stack sx={{ p: 2, gap: 1, alignItems: "flex-start" }}>
            {loadMoreError && <Alert severity="error">Не удалось загрузить ещё события</Alert>}

            {nextCursor && (
              <Button disabled={loading || loadingMore} onClick={() => void handleLoadMore()}>
                {loadingMore ? "Загрузка…" : "Показать ещё"}
              </Button>
            )}
          </Stack>
        )}
      </Paper>
    </Stack>
  );
}
