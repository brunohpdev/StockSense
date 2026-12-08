import type { StockStatus } from '../types';

export const money = (value: number) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);

export const dateTime = (value: string) =>
  new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'America/Sao_Paulo'
  }).format(new Date(value));

export const stockLabel: Record<StockStatus, string> = {
  OK: 'Normal',
  LOW: 'Baixo',
  OUT_OF_STOCK: 'Esgotado'
};