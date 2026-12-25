
import { useEffect, useState } from "react";

import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    LinearProgress,
    Stack,
    TextField,
    Typography,
} from "@mui/material";

import {
    AccessError,
    assignTopicAdmin,
    listTopicAdmins,
    messageOf,
    removeTopicAdmin,
    searchTopicAdminCandidates,
} from "../topicApi";

import type { TopicAdminsDialogProps, TopicAdminUser } from "../types";

function usernameQuery(value: string) {
    return value.trim().replace(/^@/, "");
}

export default function TopicAdminsDialog({
    topic,
    onClose,
    onDenied,
}: TopicAdminsDialogProps) {
    const [admins, setAdmins] = useState<TopicAdminUser[] | null>(null);
    const [matches, setMatches] = useState<TopicAdminUser[] | null>(null);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [removed, setRemoved] = useState<TopicAdminUser | null>(null);
    const [pendingId, setPendingId] = useState<number | null>(null);
    const [revision, setRevision] = useState(0);

    const saving = pendingId !== null;
    const query = usernameQuery(search);

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;

        listTopicAdmins(topic.id, signal)
            .then((users) => {
                if (!signal.aborted) {
                    setAdmins(users);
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
    }, [topic.id, revision, onDenied]);

    useEffect(() => {
        if (!query || !admins) {
            return;
        }

        const controller = new AbortController();
        const { signal } = controller;

        const timer = window.setTimeout(() => {
            searchTopicAdminCandidates(topic.id, query, signal)
                .then((users) => {
                    if (!signal.aborted) {
                        setMatches(users);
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
        }, 250);

        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [topic.id, query, admins, onDenied]);

    function reload() {
        setAdmins(null);
        setMatches(null);
        setError("");
        setRevision((n) => n + 1);
    }

    async function change(user: TopicAdminUser, assign: boolean) {
        if (saving) {
            return;
        }

        setPendingId(user.id);
        setError("");

        if (!assign || user.id !== removed?.id) {
            setNotice("");
            setRemoved(null);
        }

        try {
            if (assign) {
                await assignTopicAdmin(topic.id, user.id);

                setRemoved(null);
                setNotice(`Assigned @${user.username}.`);
            } else {
                await removeTopicAdmin(topic.id, user.id);

                setRemoved(user);
                setNotice(`Removed @${user.username} from this topic's admins.`);
            }

            reload();
        } catch (err) {
            if (err instanceof AccessError) {
                onDenied(err.message);
            } else {
                setError(messageOf(err));
            }
        } finally {
            setPendingId(null);
        }
    }

    function userRow(user: TopicAdminUser, assign: boolean) {
        const label = assign ? "Assign" : "Remove";
        const progress = assign ? "Assigning…" : "Removing…";

        return (
            <Box
                key={user.id}
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 2,
                }}
            >
                <Typography
                    sx={{
                        overflowWrap: "anywhere",
                    }}
                >
                    @{user.username}
                </Typography>

                <Button
                    color={assign ? "primary" : "error"}
                    disabled={saving}
                    aria-label={`${label} @${user.username}`}
                    onClick={() => change(user, assign)}
                >
                    {pendingId === user.id ? progress : label}
                </Button>
            </Box>
        );
    }

    return (
        <Dialog
            open
            fullWidth
            maxWidth="sm"
            aria-labelledby="admins-title"
            onClose={() => {
                if (!saving) {
                    onClose();
                }
            }}
        >
            <DialogTitle
                id="admins-title"
                sx={{
                    overflowWrap: "anywhere",
                }}
            >
                Topic admins · {topic.name}
            </DialogTitle>

            <DialogContent dividers>
                <Stack spacing={2}>
                    {error && (
                        <Alert
                            severity="error"
                            action={
                                <Button
                                    disabled={saving}
                                    onClick={reload}
                                >
                                    Refresh
                                </Button>
                            }
                        >
                            {error}
                        </Alert>
                    )}

                    {notice && (
                        <Alert
                            severity="success"
                            role="status"
                            sx={{
                                overflowWrap: "anywhere",
                            }}
                            action={
                                removed && (
                                    <Button
                                        color="inherit"
                                        size="small"
                                        disabled={saving}
                                        aria-label={`Undo removal of @${removed.username}`}
                                        onClick={() => change(removed, true)}
                                    >
                                        {pendingId === removed.id ? "Restoring…" : "Undo"}
                                    </Button>
                                )
                            }
                        >
                            {notice}
                        </Alert>
                    )}

                    {!admins && !error && (
                        <LinearProgress aria-label="Loading admins" />
                    )}

                    {admins && (
                        <>
                            <TextField
                                autoFocus
                                size="small"
                                type="search"
                                label="Search by username"
                                value={search}
                                disabled={saving}
                                onChange={(e) => {
                                    const value = e.target.value;

                                    if (usernameQuery(value) !== query) {
                                        setMatches(null);
                                        setError("");
                                    }

                                    setSearch(value);
                                    setNotice("");
                                    setRemoved(null);
                                }}
                            />

                            {query && (
                                <Box>
                                    <Typography
                                        variant="subtitle2"
                                        sx={{
                                            mb: 1,
                                        }}
                                    >
                                        Matching users
                                    </Typography>

                                    {!matches && !error && (
                                        <LinearProgress aria-label="Searching users" />
                                    )}

                                    {matches?.length === 0 && (
                                        <Typography>
                                            No matching users to assign.
                                        </Typography>
                                    )}

                                    <Box
                                        sx={{
                                            maxHeight: 200,
                                            overflowY: "auto",
                                        }}
                                    >
                                        {matches?.map((user) => userRow(user, true))}
                                    </Box>
                                </Box>
                            )}

                            <Box>
                                <Typography
                                    variant="subtitle2"
                                    sx={{
                                        mb: 1,
                                    }}
                                >
                                    Current admins ({admins.length})
                                </Typography>

                                {admins.length === 0 && (
                                    <Typography>
                                        No admins assigned.
                                    </Typography>
                                )}

                                {admins.map((user) => userRow(user, false))}
                            </Box>
                        </>
                    )}
                </Stack>
            </DialogContent>

            <DialogActions>
                <Button
                    onClick={onClose}
                    disabled={saving}
                >
                    Done
                </Button>
            </DialogActions>
        </Dialog>
    );
}
