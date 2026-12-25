import { useEffect, useState } from "react";

import {
    Alert,
    Box,
    Button,
    LinearProgress,
    Paper,
    Snackbar,
    Stack,
    TextField,
    Typography,
} from "@mui/material";

import { AccessError, listTopics, messageOf } from "../topicApi";
import type { AdminSectionProps, Topic, TopicAction } from "../types";

import TopicAdminsDialog from "./TopicAdminsDialog";
import TopicDialog from "./TopicDialog";

const date = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
});

export default function TopicAdmin({ onDenied }: AdminSectionProps) {
    const [topics, setTopics] = useState<Topic[] | null>(null);
    const [search, setSearch] = useState("");
    const [revision, setRevision] = useState(0);
    const [action, setAction] = useState<TopicAction | null>(null);
    const [adminTopic, setAdminTopic] = useState<Topic | null>(null);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;

        const timer = window.setTimeout(() => {
            listTopics(search, signal)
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
        }, search ? 300 : 0);

        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [search, revision, onDenied]);

    function refresh() {
        setTopics(null);
        setError("");
        setRevision((value) => value + 1);
    }

    function saved(message: string) {
        if (action?.kind === "create") {
            setSearch("");
        }

        setAction(null);
        setNotice(message);
        refresh();
    }

    return (
        <>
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
                        component="h1"
                        variant="h5"
                        sx={{
                            fontWeight: 700,
                        }}
                    >
                        Topics
                    </Typography>

                    <Button
                        variant="contained"
                        disabled={!topics}
                        onClick={() => setAction({ kind: "create" })}
                    >
                        Create topic
                    </Button>
                </Box>

                <Stack
                    direction="row"
                    spacing={1}
                >
                    <TextField
                        fullWidth
                        size="small"
                        type="search"
                        label="Search topics"
                        value={search}
                        onChange={(event) => {
                            setSearch(event.target.value);
                            setTopics(null);
                            setError("");
                        }}
                    />

                    <Button onClick={refresh}>
                        Refresh
                    </Button>
                </Stack>

                {error ? (
                    <Alert
                        severity="error"
                        action={
                            <Button onClick={refresh}>
                                Retry
                            </Button>
                        }
                    >
                        {error}
                    </Alert>
                ) : !topics ? (
                    <LinearProgress aria-label="Loading topics" />
                ) : topics.length === 0 ? (
                    <Typography>
                        {search.trim() ? "No matching topics." : "No topics yet."}
                    </Typography>
                ) : (
                    <Paper
                        elevation={0}
                        sx={{
                            border: "1px solid",
                            borderColor: "divider",
                            borderRadius: 3,
                            overflow: "hidden",
                        }}
                    >
                        {topics.map((topic) => (
                            <Box
                                key={topic.id}
                                sx={{
                                    display: "flex",
                                    flexDirection: {
                                        xs: "column",
                                        sm: "row",
                                    },
                                    alignItems: {
                                        sm: "center",
                                    },
                                    gap: 2,
                                    p: 2,
                                    "&:not(:last-child)": {
                                        borderBottom: 1,
                                        borderColor: "divider",
                                    },
                                }}
                            >
                                <Box
                                    sx={{
                                        flex: 1,
                                        minWidth: 0,
                                        overflowWrap: "anywhere",
                                    }}
                                >
                                    <Typography
                                        component="h2"
                                        sx={{
                                            fontWeight: 600,
                                        }}
                                    >
                                        {topic.name}
                                    </Typography>

                                    {topic.description && (
                                        <Typography
                                            variant="body2"
                                            sx={{
                                                whiteSpace: "pre-wrap",
                                            }}
                                        >
                                            {topic.description}
                                        </Typography>
                                    )}

                                    <Typography
                                        variant="caption"
                                        sx={{
                                            color: "text.secondary",
                                        }}
                                    >
                                        Created {date.format(new Date(topic.createdAt))}
                                    </Typography>
                                </Box>

                                <Stack
                                    direction="row"
                                    spacing={1}
                                    useFlexGap
                                    sx={{
                                        flexWrap: "wrap",
                                    }}
                                >
                                    <Button
                                        aria-label={`Manage admins for ${topic.name}`}
                                        onClick={() => setAdminTopic(topic)}
                                    >
                                        Manage admins
                                    </Button>

                                    <Button
                                        onClick={() => setAction({
                                            kind: "edit",
                                            topic,
                                        })}
                                    >
                                        Edit
                                    </Button>

                                    <Button
                                        color="error"
                                        onClick={() => setAction({
                                            kind: "delete",
                                            topic,
                                        })}
                                    >
                                        Delete
                                    </Button>
                                </Stack>
                            </Box>
                        ))}
                    </Paper>
                )}
            </Stack>

            {adminTopic && (
                <TopicAdminsDialog
                    key={adminTopic.id}
                    topic={adminTopic}
                    onClose={() => setAdminTopic(null)}
                    onDenied={onDenied}
                />
            )}

            {action && (
                <TopicDialog
                    action={action}
                    onClose={() => setAction(null)}
                    onSaved={saved}
                    onDenied={onDenied}
                />
            )}

            <Snackbar
                open={Boolean(notice)}
                message={notice}
                autoHideDuration={3000}
                onClose={() => setNotice("")}
            />
        </>
    );
}
