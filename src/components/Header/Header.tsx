import {
    AppBar,
    Box,
    Button,
    Skeleton,
    Toolbar,
} from "@mui/material";

import { Link } from "react-router-dom";

import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchCurrentUser } from "../../features/auth/authSlice";

import GuestActions from "./GuestActions";
import AuthenticatedActions from "./AuthenticatedActions";

import logo from "../../assets/logo.png";

export default function Header() {
    const dispatch = useAppDispatch();

    const { user, status } = useAppSelector(
        (state) => state.auth
    );

    function renderActions() {
        if (status === "idle" || status === "loading") {
            return (
                <Skeleton
                    variant="rounded"
                    width={180}
                    height={36}
                /> 
            )
        }

        if (status === "error") {
            return (
                <Button
                    onClick={() => dispatch(fetchCurrentUser())}
                >
                    Retry
                </Button>
            );
        }

        if (user) {
            return <AuthenticatedActions user={user} />
        }

        return <GuestActions />;
    }

    return (
        <AppBar
            position="static"
            color="transparent"
            elevation={0}
            sx={{
                backgroundColor: "background.paper",
                borderBottom: "1px solid",
                borderColor: "divider",
            }}
        >
            <Toolbar
                disableGutters
                sx={{
                    minHeight: "56px !important",
                    display: "flex",
                    justifyContent: "space-between",
                    px: {
                        xs: 2,
                        md: 10,
                    },
                }}
            >
                <Box
                    component={Link}
                    to="/"
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        textDecoration: "none",
                    }}
                >
                    <Box
                        component="img"
                        src={logo}
                        alt="CVWO Community"
                        sx={{
                            height: 56,
                            width: "auto",
                            objectFit: "contain",
                        }}
                    />
                </Box>
                    
                {renderActions()}
            </Toolbar>
        </AppBar>
    )
}