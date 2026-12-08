import React from "react";
import { Alert, Snackbar } from "@mui/material";

const FeedbackToast = ({ open, message, severity = "success", onClose }) => (
  <Snackbar
    open={open}
    autoHideDuration={4000}
    anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
    onClose={onClose}
  >
    <Alert
      onClose={onClose}
      severity={severity}
      variant="filled"
      sx={{ width: "100%" }}
    >
      {message}
    </Alert>
  </Snackbar>
);

export default FeedbackToast;
