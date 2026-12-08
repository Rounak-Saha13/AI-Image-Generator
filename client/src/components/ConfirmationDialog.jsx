import React from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";

const ConfirmationDialog = ({
  open,
  title,
  message,
  confirmLabel,
  busyLabel,
  busy = false,
  onCancel,
  onConfirm,
}) => (
  <Dialog
    open={open}
    onClose={() => {
      if (!busy) onCancel();
    }}
    fullWidth
    maxWidth="xs"
    PaperProps={{
      sx: {
        color: "#f5f2ff",
        background: "#1c1b29",
        border: "1px solid #ffffff20",
        borderRadius: "16px",
      },
    }}
  >
    <DialogTitle sx={{ fontSize: 19, fontWeight: 700 }}>{title}</DialogTitle>
    <DialogContent sx={{ color: "#aaa6ba", fontSize: 13, lineHeight: 1.7 }}>
      {message}
    </DialogContent>
    <DialogActions sx={{ gap: 1, px: 3, pb: 2.5 }}>
      <Button
        onClick={onCancel}
        disabled={busy}
        sx={{ color: "#c5c0d3", textTransform: "none" }}
      >
        Cancel
      </Button>
      <Button
        variant="contained"
        onClick={onConfirm}
        disabled={busy}
        sx={{
          borderRadius: "9px",
          background: "linear-gradient(110deg, #7350df, #a16ae9)",
          textTransform: "none",
          "&:hover": {
            background: "linear-gradient(110deg, #8060e7, #ad78ed)",
          },
        }}
      >
        {busy ? busyLabel : confirmLabel}
      </Button>
    </DialogActions>
  </Dialog>
);

export default ConfirmationDialog;
