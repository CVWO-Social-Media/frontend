import {
    Box,
    Paper,
    Stack,
    Typography,
} from "@mui/material";
import SignUpForm from "../features/auth/components/SignUpForm";

export default function SignUpPage() {
    return (
        <Box
            component="main"
            sx={{
                minHeight: "calc(100vh - 56px)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "background.default",
                px: 2,
                py: 4,
            }}
        >
            <Paper
                elevation={0}
                sx={{
                    width: "100%",
                    maxWidth: 420,
                    p: { xs: 3, sm: 4 },
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 3,
                }}
            >
                <Stack spacing={3}>
                    <Typography
                        component="h1"
                        variant="h5"
                        sx={{ 
                            fontWeight: 700,
                            textAlign: "center", 
                        }}
                    >
                        Create an account
                    </Typography>

                    <SignUpForm />
                </Stack>
            </Paper>
        </Box>
    );
}