"use client";

import { useQuery } from "@apollo/client/react";
import { Alert, Box, Paper, Skeleton, Stack, Typography } from "@mui/material";
import dayjs from "dayjs";
import type { ReactNode } from "react";
import { EVENT_LABELS } from "@/app/(crm)/users/details/user-history-section";
import { GET_USER_HISTORY_FEED } from "@/shared/api/graphql/users";
import { ROLE_LABELS } from "@/shared/model/roles";

const journalGrid = {
  gridTemplateColumns: {
    xs: "minmax(0, 1fr)",
    md: "minmax(0, 1.3fr) repeat(2, minmax(0, 1fr)) 136px",
  },
  columnGap: 2,
  alignItems: "start",
  px: { xs: 1.5, md: 2 },
} as const;

export default function ActivityJournalPage() {
  const { data, loading, error } = useQuery(GET_USER_HISTORY_FEED, {
    ssr: false,
    fetchPolicy: "network-only",
  });

  const events = data?.userHistoryFeed ?? [];

  let content: ReactNode;

  if (loading) {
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
      <Typography component="h1" variant="h2">
        Журнал действий
      </Typography>
      <Paper variant="outlined">{content}</Paper>
    </Stack>
  );
}
