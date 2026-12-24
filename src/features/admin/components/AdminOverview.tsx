
import { useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";

import {
    Alert,
    Box,
    Button,
    LinearProgress,
    Paper,
    Stack,
    Typography,
} from "@mui/material";

import { AccessError, listTopics, messageOf } from "../topicApi";
import type { AdminSectionProps, Topic } from "../types";

const date = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
});

export default function AdminOverview({ onDenied }: AdminSectionProps) {
    const [topics, setTopics] = useState<Topic[] | null>(null);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;

        listTopics("", signal)
            .then((data) => {
                if (!signal.aborted) {
                    setTopics(data);
                }
            })
            .catch((err) => {
                if (signal.aborted) {
                    return;
                }

                if (err instanceof AccessError) {
                    onDenied(err.message);
                } else {
                    setError(messageOf(err));
                }
            });

        return () => controller.abort();
    }, [attempt, onDenied]);

    if (error) {
        return (
            <Alert
                severity="error"
                action={
                    <Button
                        onClick={() => {
                            setError("");
                            setAttempt((n) => n + 1);
                        }}
                    >
                        Retry
                    </Button>
                }
            >
                {error}
            </Alert>
        );
    }

    if (!topics) {
        return <LinearProgress aria-label="Loading overview" />;
    }

    const recent = [...topics]
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
        .slice(0, 5);

    return (
        <Stack spacing={3}>
            <Typography
                component="h1"
                variant="h5"
                sx={{
                    fontWeight: 700,
                }}
            >
                Overview
            </Typography>

            <Paper
                elevation={0}
                sx={{
                    p: { xs: 3, sm: 4 },
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 3,
                }}
            >
                <Stack spacing={3}>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            flexWrap: "wrap",
                            gap: 2,
                        }}
                    >
                        <Typography
                            component="h2"
                            variant="h6"
                        >
                            {topics.length} {topics.length === 1 ? "topic" : "topics"}
                        </Typography>

                        <Button
                            component={RouterLink}
                            to="/admin/topics"
                            variant="outlined"
                        >
                            Manage topics
                        </Button>
                    </Box>

                    {recent.length > 0 && (
                        <Box>
                            <Typography
                                variant="subtitle2"
                                sx={{
                                    color: "text.secondary",
                                    mb: 1,
                                }}
                            >
                                Recently created
                            </Typography>

                            {recent.map((topic) => (
                                <Box
                                    key={topic.id}
                                    sx={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "baseline",
                                        gap: 2,
                                        py: 1.5,
                                        borderTop: "1px solid",
                                        borderColor: "divider",
                                    }}
                                >
                                    <Typography
                                        sx={{
                                            overflowWrap: "anywhere",
                                        }}
                                    >
                                        {topic.name}
                                    </Typography>

                                    <Typography
                                        variant="body2"
                                        sx={{
                                            color: "text.secondary",
                                            flexShrink: 0,
                                        }}
                                    >
                                        {date.format(new Date(topic.createdAt))}
                                    </Typography>
                                </Box>
                            ))}
                        </Box>
                    )}
                </Stack>
            </Paper>
        </Stack>
    );
}