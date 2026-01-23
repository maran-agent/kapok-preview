'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import type { BusinessUser } from '@/hooks/use-business-users';
import { ResetBenefitDialog } from './reset-benefit-dialog';
import { DeleteUserDialog } from './delete-user-dialog';
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete01Icon, ArrowReloadHorizontalIcon, MoreHorizontal } from "@hugeicons/core-free-icons";

interface UsersTableProps {
  users: BusinessUser[];
  onUserUpdated?: () => void;
}

const roleLabels: Record<string, string> = {
  cashier: 'Cajero',
};

const roleBadgeVariant: Record<string, 'default' | 'secondary' | 'outline'> = {
  cashier: 'outline',
};

export function UsersTable({ users, onUserUpdated }: UsersTableProps) {
  const [resettingUser, setResettingUser] = useState<BusinessUser | null>(null);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [deletingUser, setDeletingUser] = useState<BusinessUser | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const handleResetBenefit = (user: BusinessUser) => {
    setResettingUser(user);
    setResetDialogOpen(true);
  };

  const handleDelete = (user: BusinessUser) => {
    setDeletingUser(user);
    setDeleteDialogOpen(true);
  };

  const handleSuccess = () => {
    onUserUpdated?.();
  };

  return (
    <>
      <div className='border rounded-md overflow-hidden'>
        <Table>
          <TableHeader className='bg-muted'>
            <TableRow className='hover:bg-transparent'>
              <TableHead>Nombre</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Teléfono</TableHead>
              <TableHead>Rol</TableHead>
              <TableHead className='text-center'>Beneficio</TableHead>
              <TableHead className='w-5' />
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>{user.name}</TableCell>
                <TableCell>
                  {user.email}
                </TableCell>
                <TableCell>{user.phone || '-'}</TableCell>
                <TableCell>
                  <Badge variant={roleBadgeVariant[user.role] || 'outline'}>
                    {roleLabels[user.role] || user.role}
                  </Badge>
                </TableCell>
                <TableCell className='text-center'>
                  {user.benefit ? user.benefit.toFixed(2) : '0.00'}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant='ghost' size='icon-sm'>
                        <HugeiconsIcon icon={MoreHorizontal} className='size-4' strokeWidth={2} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align='end' className='w-34'>
                      <DropdownMenuItem onClick={() => handleResetBenefit(user)}>
                        <HugeiconsIcon icon={ArrowReloadHorizontalIcon} strokeWidth={2} />
                        Reset bonus
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className='text-destructive'
                        onClick={() => handleDelete(user)}
                      >
                        <HugeiconsIcon icon={Delete01Icon} strokeWidth={2} />
                        Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Diálogo de restablecimiento de beneficio */}
      <ResetBenefitDialog
        user={resettingUser}
        open={resetDialogOpen}
        onOpenChange={setResetDialogOpen}
        onSuccess={handleSuccess}
      />

      {/* Diálogo de eliminación */}
      <DeleteUserDialog
        user={deletingUser}
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onSuccess={handleSuccess}
      />
    </>
  );
}

