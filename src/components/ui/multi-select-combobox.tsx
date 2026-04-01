
"use client";

import * as React from "react";
import { Check, X, ChevronsUpDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";

export type Option = {
  value: string;
  label: string;
};

interface MultiSelectComboboxProps {
  options: Option[];
  selected: string[];
  onChange: (value: string[]) => void;
  className?: string;
  placeholder?: string;
}

export function MultiSelectCombobox({
  options,
  selected,
  onChange,
  className,
  placeholder = "Select options",
}: MultiSelectComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [inputValue, setInputValue] = React.useState("");

  const handleUnselect = (value: string) => {
    onChange(selected.filter((s) => s !== value));
  };
  
  const handleSelect = (value: string) => {
    setInputValue("");
    if (!selected.includes(value)) {
        onChange([...selected, value]);
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" && inputValue) {
        e.preventDefault();
        const existingOption = options.find(option => option.label.toLowerCase() === inputValue.toLowerCase());
        const valueToAdd = existingOption ? existingOption.value : inputValue;

        if (valueToAdd && !selected.includes(valueToAdd)) {
            onChange([...selected, valueToAdd]);
            setInputValue("");
        }
    }

    if (e.key === "Backspace" && !inputValue && selected.length > 0) {
        handleUnselect(selected[selected.length - 1]);
    }
  };
  
  const selectedOptions = selected.map(value => options.find(o => o.value === value) || { value, label: value });

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className={cn("w-full justify-between h-auto min-h-10", className)}
        >
            <div className="flex flex-wrap gap-1">
                 {selectedOptions.length > 0 ? selectedOptions.map((option) => (
                    <Badge key={option.value} variant="secondary">
                        {option.label}
                        <button
                        className="ml-1 rounded-full outline-none ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2"
                        onKeyDown={(e) => {
                            if (e.key === "Enter") handleUnselect(option.value);
                        }}
                        onMouseDown={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                        }}
                        onClick={() => handleUnselect(option.value)}
                        >
                            <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                        </button>
                    </Badge>
                )) : <span className="text-muted-foreground">{placeholder}</span>}
            </div>
            <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
        <Command onKeyDown={handleKeyDown}>
            <CommandInput 
                placeholder="Buscar..."
                value={inputValue}
                onValueChange={setInputValue}
            />
            <CommandList>
                <CommandEmpty>No se encontraron resultados.</CommandEmpty>
                <CommandGroup>
                    {options.map((option) => (
                    <CommandItem
                        key={option.value}
                        onSelect={() => handleSelect(option.value)}
                        className="cursor-pointer"
                    >
                        <Check
                            className={cn(
                                "mr-2 h-4 w-4",
                                selected.includes(option.value) ? "opacity-100" : "opacity-0"
                            )}
                        />
                        {option.label}
                    </CommandItem>
                    ))}
                </CommandGroup>
            </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
