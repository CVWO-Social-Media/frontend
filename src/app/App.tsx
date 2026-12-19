import { Box } from "@mui/material";
import Header from "../components/Header";

export default function App() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        backgroundColor: "background.default",
      }}
    >
      <Header />
    </Box>
  );
}