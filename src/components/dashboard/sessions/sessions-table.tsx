'use client';

import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type RowSelectionState,
} from '@tanstack/react-table';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { formatCurrency } from '@/lib/currency';
import { Button } from '@/components/ui/button';
import { HugeiconsIcon } from "@hugeicons/react";
import { MoreHorizontalIcon } from "@hugeicons/core-free-icons";
import { useState, useMemo, useEffect, useRef } from 'react';

export interface UserSession {
  id: string;
  user_id: string;
  branch_id: string;
  started_at: string;
  closed_at: string | null;
  created_at: string;
  cash_amount?: number;
  digital_wallet_amount?: number;
  card_amount?: number;
  transfer_amount?: number;
  total_amount?: number;
  user?: {
    id: string;
    name: string;
    email: string;
    phone: string;
  };
  branch?: {
    id: string;
    name: string;
    location: string;
  };
}

interface SessionsTableProps {
  sessions: UserSession[];
  onSelectionChange?: (selectedIds: string[], selectedSessions: UserSession[]) => void;
}

function formatDate(dateString: string | null): string {
  if (!dateString) return '-';
  try {
    return new Date(dateString).toLocaleString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '-';
  }
}

function formatDuration(startedAt: string, closedAt: string | null): string {
  if (!closedAt) return 'En curso';
  
  try {
    const start = new Date(startedAt);
    const end = new Date(closedAt);
    const diffMs = end.getTime() - start.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const hours = Math.floor(diffMins / 60);
    const mins = diffMins % 60;
    
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  } catch {
    return '-';
  }
}

export function SessionsTable({ sessions, onSelectionChange }: SessionsTableProps) {
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const columns = useMemo<ColumnDef<UserSession>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() 
                ? true 
                : (table.getIsSomePageRowsSelected() ? 'indeterminate' : false)
            }
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label='Seleccionar todos'
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label={`Seleccionar sesión ${row.original.id}`}
          />
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        id: 'user',
        header: 'Usuario',
        cell: ({ row }) => <div>{row.original.user?.name || '-'}</div>,
      },
      {
        id: 'started_at',
        header: 'Inicio',
        cell: ({ row }) => <div>{formatDate(row.original.started_at)}</div>,
      },
      {
        id: 'closed_at',
        header: 'Fin',
        cell: ({ row }) => (
          <div>
            {row.original.closed_at ? formatDate(row.original.closed_at) : '-'}
          </div>
        ),
      },
      {
        id: 'duration',
        header: 'Duración',
        cell: ({ row }) => (
          <div>
            {formatDuration(row.original.started_at, row.original.closed_at)}
          </div>
        ),
      },
      {
        id: 'status',
        header: 'Estado',
        cell: ({ row }) => (
          <Badge variant={row.original.closed_at ? 'secondary' : 'default'}>
            {row.original.closed_at ? 'Finalizada' : 'Activa'}
          </Badge>
        ),
      },
      {
        id: 'cash_amount',
        header: () => <div className='text-center'>Efectivo</div>,
        cell: ({ row }) => (
          <div className='text-center'>
            {formatCurrency(row.original.cash_amount || 0)}
          </div>
        ),
      },
      {
        id: 'digital_wallet_amount',
        header: () => <div className='text-center'>Billetera Digital</div>,
        cell: ({ row }) => (
          <div className='text-center'>
            {formatCurrency(row.original.digital_wallet_amount || 0)}
          </div>
        ),
      },
      {
        id: 'total_amount',
        header: () => <div className='text-center'>Total</div>,
        cell: ({ row }) => (
          <div className='text-center'>
            {formatCurrency(row.original.total_amount || 0)}
          </div>
        ),
      },
      {
        id: 'actions',
        header: '',
        cell: () => (
          <div className='flex justify-end'>
            <Button variant='ghost' size='icon-sm'>
              <HugeiconsIcon icon={MoreHorizontalIcon} strokeWidth={2} />
            </Button>
          </div>
        ),
        enableSorting: false,
        enableHiding: false,
      },
    ],
    []
  );

  const table = useReactTable({
    data: sessions,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onRowSelectionChange: setRowSelection,
    state: {
      rowSelection,
    },
    enableRowSelection: true,
    initialState: {
      pagination: {
        pageSize: 30,
      },
    },
  });

  // Calcular selección basada en los IDs reales de filas
  const selectedSessions = useMemo(() => {
    const selectedRowIds = Object.keys(rowSelection);
    if (selectedRowIds.length === 0) return [] as UserSession[];
    return selectedRowIds
      .map((id) => table.getRowModel().rows.find((r) => r.id === id)?.original)
      .filter((s): s is UserSession => !!s);
  }, [rowSelection, table]);

  const selectedSessionIds = useMemo(() => selectedSessions.map((s) => s.id), [selectedSessions]);

  // Usar ref para evitar llamadas innecesarias y rastrear el callback
  const prevSelectionRef = useRef<string>('');
  const onSelectionChangeRef = useRef(onSelectionChange);

  // Mantener el ref actualizado
  useEffect(() => {
    onSelectionChangeRef.current = onSelectionChange;
  }, [onSelectionChange]);

  // Notificar cambios en la selección solo si realmente cambió
  useEffect(() => {
    if (!onSelectionChangeRef.current) return;

    const currentSelectionString = [...selectedSessionIds].sort().join(',');

    if (prevSelectionRef.current !== currentSelectionString) {
      prevSelectionRef.current = currentSelectionString;
      onSelectionChangeRef.current(selectedSessionIds, selectedSessions);
    }
  }, [selectedSessionIds, selectedSessions]);

  return (
    <div className='border rounded-md overflow-hidden'>
      <Table>
        <TableHeader className='bg-muted'>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id} className='hover:bg-transparent'>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && 'selected'}
                className={row.getIsSelected() ? 'bg-muted/50' : ''}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className='text-center text-muted-foreground py-8'>
                No hay sesiones registradas
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}

