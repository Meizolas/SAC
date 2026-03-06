import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function calculateAverage(values: number[]): number {
  if (!values.length) return 0

  const sum = values.reduce((acc, value) => acc + value, 0)
  return Number((sum / values.length).toFixed(2))
}

export function formatPercentage(value: number): string {
  return `${Number(value).toFixed(1)}%`
}

export function formatDate(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value)

  if (Number.isNaN(date.getTime())) {
    return "-"
  }

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date)
}

export function formatScore(value: number): string {
  return Number(value).toFixed(1)
}

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, "")
}