
import { AppBar, Box, Toolbar, Link } from "@mui/material";

import logo from "../assets/logo.png"

export default function Header() {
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
                px: 10,
            }}
        >
            <Box
                component="a"
                href="/"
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
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 3,
                }}
            >
                <Link
                    href="/"
                    underline="none"
                    sx={{
                        color: "primary.main",
                        fontSize: 14,
                        fontWeight: 500,
                    }}
                >
                        Home
                </Link>
                <Link
                    href="/signup"
                    underline="none"
                    sx={{
                        color: "text.primary",
                        fontSize: 14,
                        fontWeight: 500,
                    }}            
                >
                    Sign Up
                </Link>

                <Link
                    href="/signin"
                    underline="none"
                    sx={{
                        color: "text.primary",
                        fontSize: 14,
                        fontWeight: 500,
                    }}            
                >
                    Sign In
                </Link>
            </Box>
        </Toolbar>
    </AppBar>
  );
}
