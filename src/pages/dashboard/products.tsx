import { Link } from 'react-router-dom';
import { CreateProductDialog } from '@/components/dashboard/products/create-product-dialog';
import { ImportProductsDialog } from '@/components/dashboard/products/import-products-dialog';
import { ProductsTable } from '@/components/dashboard/products/products-table';
import { DeleteProductsDialog } from '@/components/dashboard/products/delete-products-dialog';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group';
import { Spinner } from '@/components/ui/spinner';
import { LoadingOverlay } from '@/components/loading-overlay';
import { useProducts, useSelectedBranch } from '@/hooks';
import { HugeiconsIcon } from "@hugeicons/react";
import { SearchIcon, PackageOutOfStockIcon, DeleteIcon } from "@hugeicons/core-free-icons";
import { useState, useCallback, useMemo, useEffect, useRef, useLayoutEffect } from 'react';
import type { ProductWithPresentations } from '@/types';
import { CreateReportDialog } from '@/components/dashboard/products/create-report-dialog';
import { cn } from '@/lib/utils';

export function ProductsPage() {
  const { selectedBranch, isLoading: branchLoading, branches } = useSelectedBranch();
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const cursorPositionRef = useRef<number | null>(null);
  const wasFocusedRef = useRef(false);
  
  // Preservar el estado del input antes de re-renders
  useLayoutEffect(() => {
    const input = searchInputRef.current;
    if (input) {
      wasFocusedRef.current = document.activeElement === input;
      cursorPositionRef.current = input.selectionStart;
    }
  });

  // Restaurar el foco y posición del cursor después de re-renders
  useLayoutEffect(() => {
    const input = searchInputRef.current;
    if (input && wasFocusedRef.current) {
      input.focus();
      if (cursorPositionRef.current !== null) {
        input.setSelectionRange(cursorPositionRef.current, cursorPositionRef.current);
      }
    }
  });
  
  // Debounce search query para evitar demasiadas requests
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300); // Debounce de 300ms
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Manejar cambios en el input preservando el foco
  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    cursorPositionRef.current = input.selectionStart;
    wasFocusedRef.current = document.activeElement === input;
    setSearchQuery(e.target.value);
  }, []);

  // Prevenir navegación del navegador/Tauri cuando se presiona Backspace en el input
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    // Si se presiona Backspace, prevenir la navegación del navegador/Tauri
    if (e.key === 'Backspace') {
      const input = e.currentTarget;
      const hasText = input.value.length > 0;
      const cursorAtStart = input.selectionStart === 0 && input.selectionEnd === 0;
      
      // Si hay texto o el cursor no está al inicio, prevenir la navegación
      if (hasText || !cursorAtStart) {
        e.stopPropagation();
      }
    }
  }, []);

  // Cargar productos filtrados por búsqueda (para mostrar en la tabla)
  const { 
    data: productsData, 
    isLoading: productsLoading,
    isPending: productsPending,
    isFetching: productsFetching,
    isError: productsError,
    error: productsErrorData,
  } = useProducts(selectedBranch?.id, {
    search: debouncedSearch || undefined,
    // No pasar page ni limit - cargar todos los productos filtrados
    // La paginación se hará en el cliente
  });

  // Cargar productos sin búsqueda para saber si hay productos en el inventario
  const { 
    data: allProductsData,
  } = useProducts(selectedBranch?.id, {
    // Sin búsqueda - solo para verificar si hay productos en el inventario
  });

  const products = productsData?.products || [];
  const allProducts = allProductsData?.products || [];
  
  // Determinar si hay productos en el inventario (independientemente de la búsqueda)
  const hasProductsInInventory = allProducts.length > 0;

  const [brandFilter] = useState<string>('all');
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<ProductWithPresentations[]>([]);
  const [deleteProductsDialogOpen, setDeleteProductsDialogOpen] = useState(false);

  // Estado de carga simplificado
  const hasValidBranch = selectedBranch && selectedBranch.id;
  const isLoading = Boolean(branchLoading || (hasValidBranch && (productsPending || productsLoading)));
  const isUpdatingData = productsFetching && !productsPending && !productsLoading;

  // Filtrar por marca en el cliente (la búsqueda ya se hace en el servidor)
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesBrand = brandFilter === 'all' || product.brand === brandFilter;
      return matchesBrand;
    });
  }, [products, brandFilter]);

  // Verificar si todos los productos están seleccionados
  const allProductsSelected = useMemo(() => {
    return filteredProducts.length > 0 && selectedProductIds.length === filteredProducts.length;
  }, [filteredProducts.length, selectedProductIds.length]);

  const handleSelectionChange = useCallback((ids: string[], selectedProducts: ProductWithPresentations[]) => {
    setSelectedProductIds(ids);
    setSelectedProducts(selectedProducts);
  }, []);

  const handleBulkDelete = () => {
    setDeleteProductsDialogOpen(true);
  };

  const handleBulkDeleteSuccess = () => {
    setSelectedProductIds([]);
    setSelectedProducts([]);
  };

  return (
    <>
      <LoadingOverlay isLoading={isLoading} />
      {!isLoading && (
        <div className='h-dvh container mx-auto p-6 flex flex-col space-y-4 overflow-y-scroll'>
          <div className={cn('flex justify-between gap-4', !hasProductsInInventory && 'hidden')}>
            <div className='flex items-center gap-2'>
              <InputGroup className='w-96'>
                <InputGroupInput
                  ref={searchInputRef}
                  placeholder='Buscar productos...'
                  value={searchQuery}
                  onChange={handleSearchChange}
                  onKeyDown={handleKeyDown}
                  disabled={isUpdatingData}
                />
                <InputGroupAddon>
                  <HugeiconsIcon icon={SearchIcon} strokeWidth={2} />
                </InputGroupAddon>
                <CreateReportDialog />
              </InputGroup>
            </div>
            <div className='flex items-center gap-2'>
              {isUpdatingData && (
                <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                  <Spinner className='size-4' />
                  <span>Actualizando...</span>
                </div>
              )}
              {selectedProductIds.length > 0 ? (
                <Button
                  variant='destructive'
                  onClick={handleBulkDelete}
                  disabled={isUpdatingData}
                  size='sm'
                >
                  <HugeiconsIcon icon={DeleteIcon} strokeWidth={2} />
                  {allProductsSelected 
                    ? `Eliminar todos los productos (${selectedProductIds.length})`
                    : `Eliminar ${selectedProductIds.length} producto(s)`}
                </Button>
              ) : (
                <>
                  <Link to="/dashboard/purchases/create">
                    <Button variant='outline' disabled={isUpdatingData} size='sm' title="Funcionalidad no disponible">
                      Realizar pedido
                    </Button>
                  </Link>
                  <CreateProductDialog />
                </>
              )}
            </div>
          </div>
          {productsError ? (
            <div className='flex-1 flex items-center justify-center'>
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant='icon'>
                    <HugeiconsIcon icon={PackageOutOfStockIcon} strokeWidth={2} />
                  </EmptyMedia>
                  <EmptyTitle>Error al cargar productos</EmptyTitle>
                  <EmptyDescription>
                    {productsErrorData instanceof Error 
                      ? productsErrorData.message 
                      : 'Ocurrió un error. Por favor, intenta de nuevo.'}
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            </div>
          ) : !hasValidBranch ? (
            <div className='flex-1 flex items-center justify-center'>
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant='icon'>
                    <HugeiconsIcon icon={PackageOutOfStockIcon} strokeWidth={2} />
                  </EmptyMedia>
                  <EmptyTitle>No hay negocio seleccionado</EmptyTitle>
                  <EmptyDescription>
                    {branches.length > 0 
                      ? 'Espera un momento mientras se cargan los productos.'
                      : 'No tienes un negocio asociado. Contacta al administrador.'}
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className='flex-1 flex items-center justify-center'>
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant='icon'>
                    <HugeiconsIcon icon={PackageOutOfStockIcon} strokeWidth={2} />
                  </EmptyMedia>
                  <EmptyTitle>
                    {searchQuery || brandFilter !== 'all'
                      ? 'No se encontraron productos'
                      : 'No hay productos en esta sucursal'}
                  </EmptyTitle>
                  <EmptyDescription>
                    {searchQuery || brandFilter !== 'all'
                      ? 'Intenta buscar uno diferente o crear uno nuevo'
                      : 'Crea tu primer producto para esta sucursal'}
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <div className='flex items-center gap-2'>
                    {!hasProductsInInventory && <ImportProductsDialog />}
                    <CreateProductDialog />
                  </div>
                </EmptyContent>
              </Empty>
            </div>
          ) : (
            <div className='relative'>
              {isUpdatingData && (
                <div className='absolute inset-0 bg-background/50 backdrop-blur-[1px] z-10 rounded-lg' />
              )}
              <ProductsTable 
                products={filteredProducts}
                onProductUpdated={() => {}}
                onSelectionChange={handleSelectionChange}
                onBulkDelete={handleBulkDelete}
              />
            </div>
          )}
        </div>
      )}
      <DeleteProductsDialog
        productIds={selectedProductIds}
        productNames={selectedProducts.map((p) => p.name)}
        open={deleteProductsDialogOpen}
        onOpenChange={setDeleteProductsDialogOpen}
        onSuccess={handleBulkDeleteSuccess}
      />
    </>
  );
}
