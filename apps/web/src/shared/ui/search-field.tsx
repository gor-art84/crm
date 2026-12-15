import { IconButton, InputAdornment, TextField } from "@mui/material";
import { Search, X } from "lucide-react";
import { useRef } from "react";

type SearchFieldProps = {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
};

export const SearchField = ({ label, placeholder, value, onChange }: SearchFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <TextField
      label={label}
      placeholder={placeholder}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      inputRef={inputRef}
      variant="outlined"
      size="small"
      fullWidth
      sx={{
        "& .MuiOutlinedInput-root": {
          minHeight: 44,
          borderRadius: 2,
          bgcolor: "action.hover",
          "&.Mui-focused": {
            bgcolor: "background.paper",
          },
        },
      }}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start" disablePointerEvents>
              <Search size={16} strokeWidth={1.75} aria-hidden="true" />
            </InputAdornment>
          ),
          endAdornment:
            value.length > 0 ? (
              <InputAdornment position="end">
                <IconButton
                  type="button"
                  size="small"
                  aria-label="Очистить поиск"
                  onClick={() => {
                    onChange("");
                    inputRef.current?.focus();
                  }}
                  sx={{
                    width: 32,
                    height: 32,
                    color: "text.secondary",
                    "&.Mui-focusVisible": {
                      outline: "2px solid",
                      outlineColor: "primary.main",
                      outlineOffset: 2,
                    },
                  }}
                >
                  <X size={16} strokeWidth={1.75} aria-hidden="true" />
                </IconButton>
              </InputAdornment>
            ) : undefined,
        },
      }}
    />
  );
};
