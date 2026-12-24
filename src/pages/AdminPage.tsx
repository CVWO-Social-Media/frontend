import { useEffect, useState } from "react";
import {
    Link,
    Navigate,
    NavLink,
    Route,
    Routes,
} from "react-router-dom";

import {
    Alert,
    Box,
    Button,
    Container,
    LinearProgress,
    ListItemButton,
    Paper,
    Stack,
    Typography,
} from "@mui/material";

import AdminOverview from "../features/admin/components/AdminOverview";
import TopicAdmin from "../features/admin/components/TopicAdmin";

const sections = [
    {
        path: "",
        label: "Overview",
        Component: AdminOverview,
    },
    {
        path: "topics",
        label: "Topics",
        Component: TopicAdmin,
    },
];

export default function AdminPage() {
    const [status, setStatus] = useState<
        "checking" | "ready" | "failed"
    >("checking");

    const [denied, setDenied] = useState("");

    useEffect(() => {
        if (status !== "checking" || denied) return;

        const controller = new AbortController();
        const { signal } = controller;

        async function checkAccess() {
            try {
                const response = await fetch("/api/v1/auth/me", {
                    credentials: "include",
                    cache: "no-store",
                    signal,
                });

                if (signal.aborted) return;

                if (response.status === 401) {
                    setDenied("Please sign in to continue.");
                    return;
                }

                if (response.status === 403) {
                    setDenied("Super admin access required.");
                    return;
                }

                if (!response.ok) {
                    throw new Error("Session check failed");
                }

                const user = await response.json();

                if (signal.aborted) return;

                if (user?.isSuperAdmin === true) {
                    setStatus("ready");
                } else {
                    setDenied("Super admin access required.");
                }
            } catch {
                if (!signal.aborted) {
                    setStatus("failed");
                }
            }
        }

        void checkAccess();

        return () => controller.abort();
    }, [status, denied]);

    if (denied) {
        return (
            <Container maxWidth="md" sx={{ py: 4 }}>
                <Alert
                    severity="warning"
                    action={
                        <Button component={Link} to="/">
                            Home
                        </Button>
                    }
                >
                    {denied}
                </Alert>
            </Container>
        );
    }

    if (status === "checking") {
        return (
            <LinearProgress aria-label="Checking admin access" />
        );
    }

    if (status === "failed") {
        return (
            <Container maxWidth="md" sx={{ py: 4 }}>
                <Alert
                    severity="error"
                    action={
                        <Button
                            onClick={() => setStatus("checking")}
                        >
                            Retry
                        </Button>
                    }
                >
                    Could not check your session.
                </Alert>
            </Container>
        );
    }

    return (
        <Container
            maxWidth="lg"
            sx={{
                py: { xs: 2, md: 4 },
            }}
        >
            <Box
                sx={{
                    display: "grid",
                    alignItems: "start",
                    gap: { xs: 2, md: 4 },
                    gridTemplateColumns: {
                        xs: "minmax(0, 1fr)",
                        md: "220px minmax(0, 1fr)",
                    },
                }}
            >
                {/* Sidebar */}
                <Paper
                    component="nav"
                    aria-label="Administration"
                    variant="outlined"
                    sx={{
                        p: 1,
                        position: { md: "sticky" },
                        top: { md: 24 },
                    }}
                >
                    <Typography
                        variant="overline"
                        sx={{
                            px: 2,
                            color: "text.secondary",
                        }}
                    >
                        Administration
                    </Typography>

                    <Stack
                        direction={{
                            xs: "row",
                            md: "column",
                        }}
                        spacing={0.5}
                        sx={{
                            overflowX: "auto",
                        }}
                    >
                        {sections.map(({ path, label }) => (
                            <ListItemButton
                                key={path}
                                component={NavLink}
                                to={path ? "/admin/" + path : "/admin"}
                                end
                                sx={{
                                    borderRadius: 1,
                                    whiteSpace: "nowrap",
                                    flexShrink: 0,

                                    "&.active": {
                                        bgcolor: "action.selected",
                                        color: "primary.main",
                                        fontWeight: 700,
                                    },
                                }}
                            >
                                {label}
                            </ListItemButton>
                        ))}
                    </Stack>
                </Paper>

                {/* Main content */}
                <Box
                    component="section"
                    aria-label="Admin content"
                    sx={{
                        minWidth: 0,
                    }}
                >
                    <Routes>
                        {sections.map(({ path, Component }) => {
                            const element = (
                                <Component onDenied={setDenied} />
                            );

                            return path ? (
                                <Route
                                    key={path}
                                    path={path}
                                    element={element}
                                />
                            ) : (
                                <Route
                                    key={path}
                                    index
                                    element={element}
                                />
                            );
                        })}

                        <Route
                            path="*"
                            element={
                                <Navigate to="/admin" replace />
                            }
                        />
                    </Routes>
                </Box>
            </Box>
        </Container>
    );
}