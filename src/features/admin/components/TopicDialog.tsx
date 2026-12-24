
import { useEffect, useState, type FormEvent } from "react";

import {
    Alert,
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
    createTopic,
    deleteTopic,
    getTopic,
    messageOf,
    updateTopic,
} from "../topicApi";

import type { Topic, TopicAction, TopicInput } from "../types";

type Props = {
    action: TopicAction;
    onClose: () => void;
    onSaved: (message: string) => void;
    onDenied: (message: string) => void;
};

export default function TopicDialog({ action, onClose, onSaved, onDenied }: Props) {
    const [original, setOriginal] = useState<Topic | null>(null);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const editing = action.kind === "edit";
    const deleting = action.kind === "delete";
    const waiting = editing && !original;

    useEffect(() => {
        if (action.kind !== "edit") {
            return;
        }

        const controller = new AbortController();
        const { signal } = controller;

        getTopic(action.topic.id, signal)
            .then((topic) => {
                if (signal.aborted) {
                    return;
                }

                setOriginal(topic);
                setName(topic.name);
                setDescription(topic.description);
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
    }, [action, onDenied]);

    const title = deleting
        ? "Delete topic"
        : editing
            ? "Edit topic"
            : "Create topic";

    const cleanName = name.trim();
    const cleanDescription = description.trim();

    const nameLength = Array.from(cleanName).length;
    const descriptionLength = Array.from(cleanDescription).length;

    const invalid = !cleanName || nameLength > 80 || descriptionLength > 240;

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (saving || waiting || (!deleting && invalid)) {
            return;
        }

        setError("");
        setSaving(true);

        try {
            if (action.kind === "delete") {
                await deleteTopic(action.topic.id);
                onSaved("Topic deleted.");
            } else if (action.kind === "create") {
                await createTopic({
                    name: cleanName,
                    description: cleanDescription,
                });

                onSaved("Topic created.");
            } else if (original) {
                const changes: Partial<TopicInput> = {};

                if (cleanName !== original.name) {
                    changes.name = cleanName;
                }

                if (cleanDescription !== original.description) {
                    changes.description = cleanDescription;
                }

                if (Object.keys(changes).length === 0) {
                    onClose();
                    return;
                }

                await updateTopic(original.id, changes);
                onSaved("Topic updated.");
            }
        } catch (err) {
            if (err instanceof AccessError) {
                onDenied(err.message);
            } else {
                setError(messageOf(err));
            }
        } finally {
            setSaving(false);
        }
    }

    return (
        <Dialog
            open
            fullWidth
            maxWidth="sm"
            aria-labelledby="topic-title"
            onClose={() => {
                if (!saving) {
                    onClose();
                }
            }}
        >
            <form onSubmit={submit}>
                <DialogTitle id="topic-title">
                    {title}
                </DialogTitle>

                <DialogContent>
                    <Stack
                        spacing={2}
                        sx={{
                            pt: 1,
                        }}
                    >
                        {error && (
                            <Alert severity="error">
                                {error}
                            </Alert>
                        )}

                        {waiting && !error && (
                            <LinearProgress />
                        )}

                        {action.kind === "delete" ? (
                            <Typography
                                sx={{
                                    overflowWrap: "anywhere",
                                }}
                            >
                                Delete “{action.topic.name}” and its topic admin assignments?
                                This cannot be undone.
                            </Typography>
                        ) : !waiting && (
                            <>
                                <TextField
                                    required
                                    autoFocus
                                    label="Topic name"
                                    value={name}
                                    disabled={saving}
                                    onChange={(event) => setName(event.target.value)}
                                    error={nameLength > 80}
                                    helperText={`${nameLength}/80`}
                                />

                                <TextField
                                    multiline
                                    minRows={3}
                                    label="Description"
                                    value={description}
                                    disabled={saving}
                                    onChange={(event) => setDescription(event.target.value)}
                                    error={descriptionLength > 240}
                                    helperText={`${descriptionLength}/240`}
                                />
                            </>
                        )}
                    </Stack>
                </DialogContent>

                <DialogActions
                    sx={{
                        px: 3,
                        pb: 2,
                    }}
                >
                    <Button
                        type="button"
                        disabled={saving}
                        onClick={onClose}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        variant="contained"
                        color={deleting ? "error" : "primary"}
                        disabled={saving || waiting || (!deleting && invalid)}
                    >
                        {saving ? "Working…" : editing ? "Save changes" : title}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}
